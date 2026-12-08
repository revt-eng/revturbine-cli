import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { buildSync } from 'esbuild';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareSourceCli, SOURCE_CLI_SETUP_TIMEOUT_MS } from './helpers/source-cli';

const root = mkdtempSync(path.join(tmpdir(), 'revturbine-customer-cli-'));
const cli = process.env.REVTURBINE_TEST_CLI ?? path.join(root, 'package/dist/cli.js');
const token = 'rtk_fake_customer_operator_token';
const seen: { url: string; method: string; body: unknown; auth?: string }[] = [];
let status = 200;
let disconnect = false;
let nonJson = false;
let base = '';
let catalogResponse: ((query: URLSearchParams) => unknown) | undefined;
let redirectCatalog = false;
let identityScope: ((url: URL) => string | string[] | undefined) | undefined;
const server = createServer(async (req, res) => {
  if (req.url === '/app/api/events') { res.writeHead(204).end(); return; }
  let text = '';
  for await (const chunk of req) text += chunk;
  seen.push({ url: req.url!, method: req.method!, body: text ? JSON.parse(text) : undefined, auth: req.headers.authorization });
  if (redirectCatalog && req.url?.includes('customer-catalog')) { res.writeHead(302, { location: '/forbidden-target' }).end(); return; }
  if (disconnect) { req.socket.destroy(); return; }
  if (nonJson) { res.writeHead(status, { 'Content-Type': 'text/html' }).end('upstream unavailable'); return; }
  if (status !== 200) { res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: `refused ${token}`, code: 'TEST_ERROR', request_id: 'test' })); return; }
  const parsed = new URL(req.url!, 'http://local');
  const scope = identityScope?.(parsed);
  if (scope !== undefined) res.setHeader('x-rt-environment-id', scope);
  let result: unknown = { id: 'record', user_id: 'app-user' };
  if (req.method === 'POST') result = { id: 'created', ...(text ? JSON.parse(text) : {}) };
  else if (parsed.pathname.includes('customer-catalog')) result = catalogResponse ? catalogResponse(parsed.searchParams) : { items: [{ handle: 'var_a', price_source: 'clerk' }] };
  else if (parsed.pathname.endsWith('customer-accounts')) result = { items: parsed.searchParams.get('page') === '1' ? [{ account_id: 'one' }] : [] };
  else if (parsed.pathname.endsWith('customer-users')) result = { items: parsed.searchParams.get('page') === '1' ? [{ user_id: 'one' }] : [] };
  else if (parsed.pathname.endsWith('customer-entity-links')) result = { items: [] };
  res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(result));
});
beforeAll(async () => {
  if (!process.env.REVTURBINE_TEST_CLI) {
    mkdirSync(path.dirname(cli), { recursive: true });
    writeFileSync(path.join(root, 'package/package.json'), JSON.stringify({ type: 'module', version: '0.0.0-test' }));
    buildSync({ entryPoints: [fileURLToPath(new URL('../src/cli.ts', import.meta.url))], outfile: cli, bundle: true, platform: 'node', format: 'esm', target: 'node22' });
    prepareSourceCli(cli, root);
  }
  writeFileSync(path.join(root, 'user.json'), JSON.stringify({ user_id: 'app-user', account_id: 'app-account' }));
  writeFileSync(path.join(root, 'variation.json'), JSON.stringify({ plan_id: 'pro', price_source: 'clerk', price_amount: 1200, billing_period: 'monthly', currency: 'usd', pricing_model: 'flat' }));
  writeFileSync(path.join(root, 'link.json'), JSON.stringify({ external_entity_type: 'billing_price', external_id: 'opaque-price', billing_period: 'monthly', currency: 'usd' }));
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No server address');
  base = `http://127.0.0.1:${address.port}/app`;
}, SOURCE_CLI_SETUP_TIMEOUT_MS);
afterAll(async () => { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); rmSync(root, { recursive: true, force: true }); });

function run(args: string[]) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args, '--url', base, '--json'], { cwd: root, env: { ...process.env, REVTURBINE_CONFIG_DIR: root, REVTURBINE_TOKEN: token, REVTURBINE_HTTP_HEADERS: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = ''; let stderr = '';
    const timer = setTimeout(() => { child.kill(); reject(new Error('CLI test deadline exceeded')); }, 15_000);
    child.stdout.on('data', chunk => { stdout += chunk; }); child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', error => { clearTimeout(timer); reject(error); });
    child.on('close', code => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
  });
}
const scope = ['--environment', 'env_a', '--provider-instance', 'ins_a'];
describe('built customer CLI HTTP boundary', () => {
  it('creates customer users through the customer route with operator credentials', async () => {
    seen.length = 0;
    const result = await run(['customer-users', 'create', 'user.json']);
    expect(result.code, result.stderr).toBe(0);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ url: '/app/api/customer-users', method: 'POST', auth: `Bearer ${token}`, body: { user_id: 'app-user', account_id: 'app-account' } });
    expect(result.stdout).not.toContain(token);
  });
  it('follows bounded pages', async () => {
    seen.length = 0;
    const result = await run(['customer-users', 'list', '--all', '--per-page', '1']);
    expect(result.code, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ items: [{ user_id: 'one' }] });
    expect(seen.map(r => r.url)).toEqual(['/app/api/customer-users?page=1&per_page=1', '/app/api/customer-users?page=2&per_page=1']);
  });
  it('encodes application IDs', async () => {
    const result = await run(['customer-users', 'get', 'user/a?b']);
    expect(result.code, result.stderr).toBe(0);
    expect(seen.at(-1)?.url).toBe('/app/api/customer-users/user%2Fa%3Fb');
  });
  it('requires catalog selectors', async () => {
    const missing = await run(['plans', 'list', '--environment', 'env_a']);
    expect(missing.code).toBe(2);
  });
  it('carries the exact link scope', async () => {
    const linked = await run(['plan-variations', 'link', 'var_a', 'link.json', '--draft', ...scope]);
    expect(linked.code, linked.stderr).toBe(0);
    expect(seen.at(-1)?.body).toMatchObject({ resource_type: 'plan_variation', resource_key: 'var_a', state: 'draft', provider_instance_id: 'ins_a', environment_id: 'env_a' });
  });
  it('carries the exact catalog environment and release', async () => {
    const read = await run(['plan-variations', 'get', 'var_a', '--release', 'rel_a', '--environment', 'production']);
    expect(read.code, read.stderr).toBe(0);
    expect(seen.at(-1)?.url).toContain('state=release&release_id=rel_a&handle=var_a');
  });
  it.each([[401, 3], [422, 4], [409, 5], [500, 7]])('maps HTTP %i and redacts secrets', async (http, exit) => {
    status = http;
    try { const result = await run(['customer-users', 'get', 'x']); expect(result.code).toBe(exit); expect(result.stderr).not.toContain(token); }
    finally { status = 200; }
  });
  it('never retries a catalog POST after a lost response and explains recovery', async () => {
    disconnect = true; seen.length = 0;
    try {
      const result = await run(['plan-variations', 'create', 'variation.json', '--draft', '--environment', 'env_a']);
      expect(result.code).toBe(6); expect(result.stderr).toContain('reconcile');
      expect(seen).toHaveLength(1); expect(seen[0].url).toBe('/app/api/plan-variations?environment_id=env_a');
    } finally { disconnect = false; }
  });
  it('lists draft variations for reconciliation after an uncertain create', async () => {
    seen.length = 0;
    const recovery = await run(['plan-variations', 'list', '--draft', '--environment', 'production']);
    expect(recovery.code, recovery.stderr).toBe(0);
    expect(JSON.parse(recovery.stdout).items[0].handle).toBe('var_a');
    expect(seen).toHaveLength(1);
    expect(seen[0].method).toBe('GET');
  });
  it.each([false, true])('explains uncertain catalog creation after a 502 (HTML: %s)', async (html) => {
    nonJson = html; status = 502; seen.length = 0;
    try {
      const result = await run(['plan-variations', 'create', 'variation.json', '--draft', '--environment', 'env_a']);
      expect(result.code).toBe(7);
      expect(result.stderr).toContain('reconcile');
      expect(result.stderr).not.toContain(token);
      expect(seen).toHaveLength(1);
    } finally { nonJson = false; status = 200; }
  });
  it('preserves the HTTP error class when a proxy returns a non-JSON body', async () => {
    nonJson = true; status = 401;
    try { const result = await run(['customer-users', 'get', 'x']); expect(result.code).toBe(3); }
    finally { nonJson = false; status = 200; }
  });
});

describe('confirmed named catalog reads', () => {
  const environment = 'testing';
  function proof(state: string, version = 'version-1', release = 'release-1') {
    return { environment_id: environment, source: { state, playbook_version_id: version, ...(state === 'draft' ? {} : { release_id: release }) } };
  }

  afterEach(() => { catalogResponse = undefined; redirectCatalog = false; status = 200; disconnect = false; });

  it.each(['plans', 'plan-variations'])('reads %s from the selected source using the normal authenticated command', async resource => {
    const field = resource === 'plans' ? 'unique_handle' : 'handle';
    for (const state of ['draft', 'live', 'release']) {
      const row = { [field]: 'test/a&b' };
      catalogResponse = () => ({ items: [row], selection: proof(state) });
      const select = state === 'release' ? ['--release', 'release-1'] : ['--' + state];
      for (const action of [['get', 'test/a&b'], ['list']]) {
        seen.length = 0;
        const result = await run([resource, ...action, '--environment', environment, ...select]);
        expect(result.code, result.stderr).toBe(0);
        expect(JSON.parse(result.stdout)).toEqual(action[0] === 'get' ? row : { items: [row] });
        expect(seen).toHaveLength(1);
        const url = new URL(seen[0].url, 'http://local');
        expect(url.pathname).toBe('/app/api/customer-catalog/' + resource);
        expect(url.searchParams.get('environment_id')).toBe(environment);
        expect(url.searchParams.get('state')).toBe(state);
        expect(url.searchParams.get('handle')).toBe(action[1] ?? null);
        expect(url.searchParams.get('release_id')).toBe(state === 'release' ? 'release-1' : null);
        expect(seen[0]).toMatchObject({ method: 'GET', auth: 'Bearer ' + token });
      }
    }
  }, 30_000);

  it('verifies the terminating empty page and refuses any changed selection without partial output', async () => {
    const args = ['plans', 'list', '--all', '--page', '2', '--per-page', '1', '--environment', environment, '--live'];
    for (const drift of [false, true]) {
      seen.length = 0;
      catalogResponse = query => query.get('page') === '2'
        ? { items: [{ unique_handle: 'secret-first-row' }], selection: proof('live') }
        : { items: [], selection: proof('live', drift ? 'new-version' : 'version-1') };
      const result = await run(args);
      expect(result.code).toBe(drift ? 7 : 0);
      if (drift) expect(result.stdout).toBe('');
      else expect(JSON.parse(result.stdout)).toEqual({ items: [{ unique_handle: 'secret-first-row' }] });
      expect(seen.map(request => new URL(request.url, 'http://local').searchParams.get('page'))).toEqual(['2', '3']);
    }
  });

  it('refuses to truncate a full thousand pages or increment an unsafe page number', async () => {
    const args = ['plans', 'list', '--environment', environment, '--live', '--per-page', '1', '--all'];
    catalogResponse = query => ({ items: [{ unique_handle: 'row-' + query.get('page') }], selection: proof('live') });
    for (const [start, count] of [['2', 1000], [String(Number.MAX_SAFE_INTEGER), 1]] as const) {
      seen.length = 0;
      const result = await run([...args, '--page', start]);
      expect(result.code).toBe(7);
      expect(result.stdout).toBe('');
      expect(result.stderr).toContain('page limit');
      expect(seen).toHaveLength(count);
    }
  }, 30_000);

  it('refuses legacy success, wrong source, duplicate pages and ambiguous get', async () => {
    const row = { unique_handle: 'one' };
    for (const [payload, action] of [
      [{ items: [] }, ['list']],
      [{ items: [row], selection: proof('draft') }, ['get', 'one']],
      [{ items: [row, row], selection: proof('live') }, ['get', 'one']],
      [{ items: [row], selection: proof('live') }, ['list', '--all', '--per-page', '1']],
    ] as const) {
      catalogResponse = () => payload;
      const result = await run(['plans', ...action, '--live', '--environment', environment]);
      expect(result.code).toBe(7);
      expect(result.stdout).toBe('');
    }
    catalogResponse = () => ({ items: [], selection: proof('live') });
    expect((await run(['plans', 'get', 'absent', '--live', '--environment', environment])).code).toBe(4);
  }, 30_000);

  it('preserves HTTP refusal classes and safe environment context, and never follows a redirect', async () => {
    const args = ['plans', 'list', '--environment', environment, '--draft'];
    for (const [http, exit] of [[401, 3], [403, 3], [404, 4], [409, 5]]) {
      status = http;
      seen.length = 0;
      const result = await run(args);
      expect(result.code, result.stderr).toBe(exit);
      expect(result.stdout).toBe('');
      expect(result.stderr).toContain(environment);
      expect(result.stderr).toContain('refused');
      expect(result.stderr).not.toContain(token);
      expect(seen).toHaveLength(1);
    }
    status = 200;
    redirectCatalog = true;
    seen.length = 0;
    const redirected = await run(args);
    expect(redirected.code).toBe(6);
    expect(redirected.stdout).toBe('');
    expect(seen).toHaveLength(1);
    redirectCatalog = false;
    disconnect = true;
    seen.length = 0;
    const unavailable = await run(args);
    expect(unavailable.code).toBe(6);
    expect(unavailable.stdout).toBe('');
    expect(seen).toHaveLength(1);
  }, 30_000);
});

describe('confirmed customer identity reads', () => {
  afterEach(() => { identityScope = undefined; status = 200; });

  it.each(['customer-accounts', 'customer-users'])('confirms each %s page and individual ID in the selected environment', async resource => {
    identityScope = url => url.searchParams.get('environment_id') ?? undefined;
    seen.length = 0;
    const list = await run([resource, 'list', '--environment', 'sandbox', '--all', '--per-page', '1']);
    expect(list.code, list.stderr).toBe(0);
    expect(JSON.parse(list.stdout).items).toHaveLength(1);
    expect(seen.map(request => request.url)).toEqual([1, 2].map(page =>
      `/app/api/${resource}?page=${page}&per_page=1&environment_id=sandbox`));
    const detail = await run([resource, 'get', 'id/one', '--environment', 'production']);
    expect(detail.code, detail.stderr).toBe(0);
    expect(seen.at(-1)?.url).toBe(`/app/api/${resource}/id%2Fone?environment_id=production`);
  });

  it.each([{ header: undefined }, { header: 'production' }, { header: ['sandbox', 'sandbox'] }, { header: ['sandbox', 'production'] }])(
    'withholds all pages when a later page has missing or ambiguous confirmation (%j)', async ({ header }) => {
      identityScope = url => url.searchParams.get('page') === '1' ? 'sandbox' : header;
      const result = await run(['customer-users', 'list', '--all', '--per-page', '1', '--environment', 'sandbox']);
      expect(result.code).toBe(7);
      expect(result.stdout).toBe('');
      expect(result.stderr).toContain('sandbox');
    },
  );

  it('refuses legacy single and empty successful reads with an explicit environment', async () => {
    for (const args of [['get', 'id'], ['list', '--page', '2']]) {
      const result = await run(['customer-accounts', ...args, '--environment', 'production']);
      expect(result.code).toBe(7);
      expect(result.stdout).toBe('');
      expect(result.stderr).toContain('production');
    }
  });

  it('preserves the server refusal when scope resolution fails', async () => {
    for (const code of [404, 410]) {
      status = code;
      const result = await run(['customer-users', 'get', 'same', '--environment', 'archived']);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain(String(code));
      expect(result.stderr).toContain('archived');
      expect(result.stderr).not.toContain('did not confirm');
      expect(result.stdout).toBe('');
    }
  });
});
