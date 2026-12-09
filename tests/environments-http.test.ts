import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildSync } from 'esbuild';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareSourceCli, SOURCE_CLI_SETUP_TIMEOUT_MS } from './helpers/source-cli';

const root = mkdtempSync(path.join(tmpdir(), 'revturbine-environments-'));
const cli = process.env.REVTURBINE_TEST_CLI ?? path.join(root, 'package/dist/cli.js');
const token = 'rtk_fake_environment_operator_token';
const seen: { url: string; method: string; body: unknown; auth?: string }[] = [];
let status = 200;
let reply: unknown;
let disconnect = false;
let responseFor: ((url: string) => unknown) | undefined;
let base = '';
const server = createServer(async (req, res) => {
  if (req.url === '/app/api/events') { res.writeHead(204).end(); return; }
  let text = '';
  for await (const chunk of req) text += chunk;
  seen.push({ url: req.url!, method: req.method!, body: text ? JSON.parse(text) : undefined, auth: req.headers.authorization });
  if (disconnect) { req.socket.destroy(); return; }
  if (req.url === '/app/api/optimization/drafts') {
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ active: { id: 'draft_a', status: 'draft' } })); return;
  }
  res.writeHead(status, { 'Content-Type': 'application/json', 'x-request-id': 'request-fixture', ...(status === 307 ? { Location: base + '/api/developer/ingest-keys' } : {}) }).end(JSON.stringify(responseFor ? responseFor(req.url!) : reply));
});
beforeAll(async () => {
  if (!process.env.REVTURBINE_TEST_CLI) {
    mkdirSync(path.dirname(cli), { recursive: true });
    writeFileSync(path.join(root, 'package/package.json'), JSON.stringify({ type: 'module', version: '0.0.0-test' }));
    buildSync({ entryPoints: [fileURLToPath(new URL('../src/cli.ts', import.meta.url))], outfile: cli, bundle: true, platform: 'node', format: 'esm', target: 'node22' });
    prepareSourceCli(cli, root);
  }
  writeFileSync(path.join(root, 'links.json'), JSON.stringify({ price_links: { plan_variations: [{ handle: 'pro_monthly', stripe_price_id: 'price_test', note: 'test' }] } }));
  writeFileSync(path.join(root, 'invalid.json'), '[]');
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No server address');
  base = `http://127.0.0.1:${address.port}/app`;
}, SOURCE_CLI_SETUP_TIMEOUT_MS);
beforeEach(() => { seen.length = 0; status = 200; reply = {}; disconnect = false; responseFor = undefined; });
afterAll(async () => { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); rmSync(root, { recursive: true, force: true }); });

function run(args: string[], json = true) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args, '--url', base, ...(json ? ['--json'] : [])], { cwd: root, env: { ...process.env, REVTURBINE_CONFIG_DIR: root, REVTURBINE_TOKEN: token, REVTURBINE_HTTP_HEADERS: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = ''; let stderr = '';
    const timer = setTimeout(() => { child.kill(); reject(new Error('CLI test deadline exceeded')); }, 15_000);
    child.stdout.on('data', chunk => { stdout += chunk; }); child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', error => { clearTimeout(timer); reject(error); });
    child.on('close', code => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
  });
}

describe('built environment command transport', () => {
  it('documents the supported commands and holds in built help', async () => {
    const rootHelp = await run(['--help']);
    expect(rootHelp.code).toBe(0);
    expect(rootHelp.stdout).toContain('environments price-links get|set');
    expect(rootHelp.stdout).toContain('ingest-keys mint --environment');
    expect(rootHelp.stdout).toContain('plans list --environment sandbox --live');
    expect(rootHelp.stdout).toContain('list and get require --environment <handle>');
    expect(rootHelp.stdout).toContain('--environment production, and one Playbook selector: --live, --draft, or --release <id>');
    const setHelp = await run(['environments', 'price-links', 'set', '--help']);
    expect(setHelp.code).toBe(0);
    expect(setHelp.stdout).toContain('Replace ALL grouped price-link settings immediately');
  });
  it('lists name, label and status, including archived entries', async () => {
    reply = { items: [{ handle: 'sandbox', name: 'Sandbox', status: 'archived' }] };
    const out = await run(['environments', 'list'], false);
    expect(out.code, out.stderr).toBe(0);
    expect(out.stdout).toContain('sandbox  Sandbox  archived');
    expect(seen).toEqual([{ url: '/app/api/environments?page=1&per_page=100', method: 'GET', body: undefined, auth: `Bearer ${token}` }]);
  });
  it.each([undefined, 'QA label'])('creates with the supplied label %s', async label => {
    reply = { item: { handle: 'sandbox', name: label ?? 'sandbox', status: 'active' }, 'x-request-id': 'test' };
    const out = await run(['environments', 'create', 'sandbox', ...(label ? ['--label', label] : [])]);
    expect(out.code, out.stderr).toBe(0);
    expect(seen[0]).toMatchObject({ url: '/app/api/environments', method: 'POST', body: { handle: 'sandbox', name: label ?? 'sandbox' } });
    expect(JSON.parse(out.stdout)).toEqual({ handle: 'sandbox', name: label ?? 'sandbox', status: 'active' });
  });
  it('follows the next page instead of silently dropping later environments', async () => {
    responseFor = url => ({ items: url.includes('page=1&') ? Array.from({ length: 100 }, (_, i) => ({ handle: `env_${i}`, name: `Environment ${i}`, status: 'active' })) : [{ handle: 'last', name: 'Archived last', status: 'archived' }] });
    const out = await run(['environments', 'list']);
    expect(out.code, out.stderr).toBe(0);
    expect(JSON.parse(out.stdout).items).toHaveLength(101);
    expect(seen.map(row => row.url)).toEqual(['/app/api/environments?page=1&per_page=100', '/app/api/environments?page=2&per_page=100']);
  });
  it.each([{}, { item: {} }, { items: 'bad' }])('rejects malformed successful envelopes', async body => {
    reply = body;
    expect((await run(['environments', 'create', 'sandbox'])).code).toBe(7);
    expect((await run(['environments', 'list'])).code).toBe(7);
  });
  it('reads and replaces exactly the grouped object without draft actions', async () => {
    reply = { item: { price_links: {} } };
    expect((await run(['environments', 'price-links', 'get', 'sand/box'])).code).toBe(0);
    expect((await run(['environments', 'price-links', 'set', 'sand/box', 'links.json'])).code).toBe(0);
    expect(seen.map(r => [r.url, r.method])).toEqual([['/app/api/environments/sand%2Fbox/price-links', 'GET'], ['/app/api/environments/sand%2Fbox/price-links', 'PUT']]);
    expect(seen[1].body).toEqual(JSON.parse(readFileSync(path.join(root, 'links.json'), 'utf8')));
  });
  it('refuses invalid input before a settings write and never retries a lost write', async () => {
    expect((await run(['environments', 'price-links', 'set', 'sandbox', 'invalid.json'])).code).toBe(2);
    expect(seen).toHaveLength(0);
    disconnect = true;
    expect((await run(['environments', 'price-links', 'set', 'sandbox', 'links.json'])).code).toBe(6);
    expect(seen).toHaveLength(1);
  });
  it.each([[403, 3, 'role refused'], [404, 4, 'unknown environment'], [422, 4, 'archived or production environment refused'], [503, 7, 'feature disabled']])('preserves server refusal %s', async (http, code, message) => {
    status = Number(http); reply = { error: message };
    const out = await run(['environments', 'price-links', 'set', 'sandbox', 'links.json']);
    expect(out.code).toBe(code); expect(out.stderr).toContain(message); expect(seen).toHaveLength(1);
  });
  it('omits arbitrary error properties and redacts the credential from structured messages', async () => {
    status = 422; reply = { error: { code: 'REFUSED', message: `refused ${token}`, token: 'unknown_secret' }, credentials: 'unknown_secret', details: { secret: 'unknown_secret' } };
    const out = await run(['environments', 'price-links', 'get', 'sandbox']);
    expect(out.code).toBe(4); expect(out.stderr).toContain('REFUSED');
    expect(out.stdout).toBe(''); expect(out.stderr).not.toContain(token); expect(out.stderr).not.toContain('unknown_secret');
  });
  it('retains legacy plain-download refusal behavior', async () => {
    status = 404; reply = { error: 'legacy body stays omitted' };
    const out = await run(['download', '--live'], false);
    expect(out.code).toBe(4); expect(out.stderr).not.toContain('legacy body stays omitted');
  });
  const keyReply = {
    id: 'key-fixture', token: 'example-once-only-value', tokenPreview: 'example…value',
    originAllowlist: ['https://app.example.com'], ipAllowlist: [], createdAt: '2026-01-01T00:00:00.000Z',
    request_id: 'request-fixture',
  };

  it.each(['sandbox', 'production'])('confirms the exact environment for a named mint: %s', async environment => {
    status = 201;
    reply = { ...keyReply, environmentId: environment };
    const args = ['ingest-keys', 'mint', '--origin', 'https://APP.example.com/', '--environment', environment];
    const json = environment === 'sandbox';
    const out = await run(args, json);
    expect(out.code, out.stderr).toBe(0);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ url: `/app/api/developer/ingest-keys/environments/${environment}`,
      method: 'POST', body: { origin_allowlist: ['https://APP.example.com/'], ip_allowlist: [] } });
    if (json) expect(JSON.parse(out.stdout)).toMatchObject({ token: keyReply.token, environmentId: environment });
    else { expect(out.stdout).toContain(keyReply.token); expect(out.stdout).toContain(`environment: ${environment}`); }
    expect(out.stderr).not.toContain(keyReply.token);
  });

  it.each([
    [404, {}], [403, {}], [410, {}], [307, {}], [200, {}], [201, { environmentId: undefined }],
    [201, { environmentId: 'production' }], [201, { request_id: 'different' }], [201, { createdAt: 'January 1, 2026' }],
    [201, { originAllowlist: [] }], [201, { ipAllowlist: ['192.0.2.0/24'] }], [201, { id: '' }],
  ] as const)('refuses an unconfirmed named key, HTTP %s', async (code, change) => {
    status = code;
    reply = { ...keyReply, environmentId: 'sandbox', ...change };
    const out = await run(['ingest-keys', 'create', '--origin', 'https://app.example.com', '--environment', 'sandbox']);
    expect(out.code).not.toBe(0);
    expect(out.stdout).toBe('');
    expect(out.stderr).not.toContain(keyReply.token);
    expect(seen.map(request => request.url)).toEqual(['/app/api/developer/ingest-keys/environments/sandbox']);
  });

  it.each(['', '..', 'a/b', '%2e%2e'])('refuses an unsafe environment segment before issuing a key: %s', async environment => {
    const out = await run(['ingest-keys', 'mint', '--origin', 'https://app.example.com', '--environment', environment]);
    expect(out.code).not.toBe(0); expect(out.stdout).toBe(''); expect(seen).toHaveLength(0);
  });
  it.each([
    ['customer-users', 'list', '--environment', 'sandbox'],
    ['customer-accounts', 'get', 'one', '--environment', 'sandbox'],
    ['plans', 'list', '--live', '--environment', 'sandbox'],
    ['plan-variations', 'get', 'pro', '--live', '--environment', 'sandbox'],
  ])('refuses customer data from servers without selection confirmation: %j', async (...args) => {
    reply = { items: [] };
    const result = await run(args);
    expect(result.code).toBe(7);
    expect(result.stdout).toBe('');
    expect(seen).toHaveLength(1);
  });
  it.each([
    ['analytics', 'query', 'one', '--environment', 'sandbox'],
    ['analytics', 'preview', 'links.json', '--environment', 'sandbox'],
    ['upload', 'links.json', '--environment', 'sandbox'],
    ['validate', 'links.json', '--environment', 'sandbox'],
    ['diff', 'links.json', '--live', '--environment', 'sandbox'],
    ['launch', 'links.json', '--environment', 'sandbox'],
  ])('refuses unsupported reads before requests: %j', async (...args) => {
    expect((await run(args)).code).toBe(2); expect(seen).toHaveLength(0);
  });
  it.each([{}, { environments: {} }, { environments: { other: {} } }, { environments: { sandbox: {}, other: {} } }, { environments: { sandbox: null } }, { environments: { sandbox: [] } }])('keeps the destination untouched on unconfirmed scope %j', async body => {
    reply = body;
    writeFileSync(path.join(root, 'saved.json'), 'sentinel');
    const out = await run(['download', '--live', '--environment', 'sandbox', '--save', 'saved.json'], false);
    expect(out.code).toBe(7); expect(out.stdout).toBe(''); expect(out.stderr).not.toContain('Downloaded:');
    expect(readFileSync(path.join(root, 'saved.json'), 'utf8')).toBe('sentinel');
    const absent = await run(['download', '--live', '--environment', 'sandbox', '--save', 'absent/new.json'], false);
    expect(absent.code).toBe(7); expect(existsSync(path.join(root, 'absent'))).toBe(false);
  });
  it.each([['--live'], ['--release', 'release/a'], ['--draft']])('preserves opaque confirmed downloads and composes selectors %j', async (...selector) => {
    reply = { environments: { sandbox: {} }, opaque: { future: ['unchanged'] } };
    const out = await run(['download', ...selector, '--environment', 'sandbox', '--save', 'saved.json'], false);
    expect(out.code, out.stderr).toBe(0);
    expect(JSON.parse(readFileSync(path.join(root, 'saved.json'), 'utf8'))).toEqual(reply);
    const request = new URL(seen.at(-1)!.url, 'http://local');
    expect(request.searchParams.get('environment_id')).toBe('sandbox');
    expect(request.searchParams.get('playbookVersionId')).toBe(selector[0] === '--live' ? null : selector[0] === '--draft' ? 'draft_a' : 'release/a');
  });
  it.each([[], ['--environment', 'production']])('keeps plain production download behavior %j', async (...environment) => {
    reply = { opaque: true };
    const out = await run(['download', '--live', ...environment], false);
    expect(out.code, out.stderr).toBe(0); expect(JSON.parse(out.stdout)).toEqual(reply);
  });
  it('preserves a named export refusal without changing the destination', async () => {
    status = 404; reply = { error: 'unknown environment' };
    writeFileSync(path.join(root, 'saved.json'), 'sentinel');
    const out = await run(['download', '--live', '--environment', 'missing', '--save', 'saved.json'], false);
    expect(out.code).toBe(4); expect(out.stderr).toContain('unknown environment');
    expect(out.stdout).toBe(''); expect(readFileSync(path.join(root, 'saved.json'), 'utf8')).toBe('sentinel');
    expect(seen).toHaveLength(1);
  });
});
