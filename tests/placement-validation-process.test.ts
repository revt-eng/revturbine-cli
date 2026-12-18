import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildSync } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SCHEMA_VERSION } from '../src/schema/version';
import { prepareSourceCli, SOURCE_CLI_SETUP_TIMEOUT_MS } from './helpers/source-cli';

const repo = fileURLToPath(new URL('../', import.meta.url));
const root = mkdtempSync(path.join(tmpdir(), 'revturbine-placement-validation-'));
const networkGuard = path.join(root, 'offline.mjs');
const networkAttempt = path.join(root, 'network-attempt');
let cli = process.env.REVTURBINE_TEST_CLI;

beforeAll(() => {
  if (!cli) {
    cli = path.join(root, 'package', 'dist', 'cli.js');
    mkdirSync(path.dirname(cli), { recursive: true });
    writeFileSync(path.join(root, 'package', 'package.json'), JSON.stringify({ type: 'module', version: '0.0.0-test' }));
    buildSync({ entryPoints: [path.join(repo, 'src/cli.ts')], outfile: cli, bundle: true, platform: 'node', format: 'esm', target: 'node22' });
    prepareSourceCli(cli, root);
  }
  writeFileSync(networkGuard, `import { writeFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';
function blocked() {
  writeFileSync(process.env.VALIDATION_NETWORK_ATTEMPT, 'network attempted');
  throw new Error('Offline validation attempted network access');
}
globalThis.fetch = blocked;
http.request = http.get = https.request = https.get = blocked;
net.connect = net.createConnection = tls.connect = blocked;
`);
}, SOURCE_CLI_SETUP_TIMEOUT_MS);

afterAll(() => rmSync(root, { recursive: true, force: true }));

const base = {
  artifact_type: 'playbook', format_version: '1.0.0',
  plans: [{ unique_handle: 'free', name: 'Free', tier_position: 0, sort_order: 0 }],
  entitlements: [], entitlement_rules: [], segments: [], content_ui_paths: [], surface_templates: [],
};
const catchAllGate = {
  id: 'catch-all', name: 'Catch-all', category: 'gated', order: 1,
  trigger: { type: 'entitlement_gate', entitlement_handle: 'all' }, payloads: [],
};
const activeSettings = { caps: { max_per_period: { count: 1, period: 'day' }, cooldown_days: 7 }, remind_later_minutes: 60 };

function playbook(category: string, planIds: string[], settings: Record<string, unknown> = {}) {
  return { ...base, placements: [{
    id: 'placement', name: 'Placement', category, order: 0,
    trigger: { type: 'surface_render', slot_id: 'test-slot' },
    payloads: [{ id: 'payload', target: { plan_ids: planIds, segment_chips: [] }, surfaces: [], ...settings }],
  }, catchAllGate] };
}

const standalone = {
  ...playbook('fixed', []),
  placement_payloads: [{
    payload_id: 'standalone', placement_id: 'placement',
    target: { plan_ids: ['missing'], segment_chips: [] }, source_mode: 'inline',
    created_at: '2026-01-01T00:00:00.000Z', surfaces: [], ...activeSettings,
  }],
};

const fixedIgnored = ['caps.max_per_period'];
const gatedIgnored = [...fixedIgnored, 'caps.cooldown_days', 'remind_later_minutes'];

const cases = [
  { name: 'fixed caps and unknown plan', config: playbook('fixed', ['missing'], activeSettings), ignored: fixedIgnored, unmatched: 1 },
  { name: 'access gate caps and reachable plan', config: playbook('gated', ['free'], activeSettings), ignored: gatedIgnored, unmatched: 0 },
  { name: 'standalone portable payload', config: standalone, ignored: fixedIgnored, unmatched: 1 },
  { name: 'nonempty filter with empty catalog', config: { ...playbook('retention', ['missing']), plans: [] }, ignored: [], unmatched: 1 },
  { name: 'ordinary category settings and reachable plan', config: playbook('retention', ['free'], activeSettings), ignored: [], unmatched: 0 },
  { name: 'fixed zero windows and wildcard plans', config: playbook('fixed', [], { caps: { cooldown_days: 0 }, remind_later_minutes: 0 }), ignored: [], unmatched: 0 },
  { name: 'inherited settings and reachable plan', config: playbook('gated', ['free'], { caps: {}, remind_later_minutes: null }), ignored: [], unmatched: 0 },
  { name: 'absent settings and wildcard plans', config: playbook('fixed', []), ignored: [], unmatched: 0 },
  { name: 'partially reachable filter', config: playbook('retention', ['missing', 'free']), ignored: [], unmatched: 0 },
];

function run(args: string[]) {
  return spawnSync(process.execPath, ['--import', pathToFileURL(networkGuard).href, cli!, ...args], {
    cwd: root, encoding: 'utf8', timeout: 10_000,
    env: { ...process.env, REVTURBINE_CONFIG_DIR: path.join(root, 'credentials'), VALIDATION_NETWORK_ATTEMPT: networkAttempt },
  });
}

describe('shared placement warnings in the offline CLI (also installed npm tarball)', () => {
  it.each(cases)('$name stays nonblocking with the expected shared warnings', ({ name, config, ignored, unmatched }) => {
    const file = path.join(root, `${name.replaceAll(' ', '-')}.json`);
    writeFileSync(file, JSON.stringify(config));
    const hash = () => createHash('sha256').update(readFileSync(file)).digest('hex');
    const before = hash();
    const result = run(['validate', file]);
    expect(result.status, result.stdout + result.stderr).toBe(0);
    const ignoredFindings = result.stdout.split('\n').filter(line => line.includes('[warning] VAL-PLC-06:'));
    expect(ignoredFindings).toHaveLength(ignored.length);
    expect(result.stdout.match(/\[warning\] VAL-PLC-07:/g) ?? []).toHaveLength(unmatched);
    for (const field of ignored) {
      expect(ignoredFindings.some(line => line.includes(`sets ${field}, which is ignored`))).toBe(true);
    }
    if (ignored.length) expect(result.stdout).toMatch(/ignored.*Remove the setting/);
    if (unmatched) expect(result.stdout).toContain("Use an existing plan's unique_handle or clear the plan filter");
    if (!ignored.length && !unmatched) expect(result.stdout.trim()).toBe('No validation findings.');
    expect(result.stderr).toContain(`offline, canonical shape, schema ${SCHEMA_VERSION}`);
    expect(result.stderr).not.toMatch(/VAL-PLC-0[67]/);
    expect(existsSync(networkAttempt)).toBe(false);
    expect(hash()).toBe(before);
  });

  it('reports the coherent source version without private runtime packages', () => {
    const result = run(['--version']);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain(`(schema ${SCHEMA_VERSION})`);
    const manifest = JSON.parse(readFileSync(path.resolve(path.dirname(cli!), '..', 'package.json'), 'utf8'));
    expect(Object.keys(manifest.dependencies ?? {}).some((name) => name.startsWith('@revt-eng/'))).toBe(false);
    expect(existsSync(networkAttempt)).toBe(false);
  });
});

describe('malformed offline input stays a validation error in the installed CLI', () => {
  it('rejects the existing invalid-config CI fixture with exit 4', () => {
    const result = run(['validate', path.join(repo, 'tests/fixtures/invalid.export-config.json')]);
    expect(result.status, result.stdout + result.stderr).toBe(4);
    expect(result.stdout).toContain('[error_draft] invalid_type: plans');
    expect(result.stderr).not.toMatch(/is not a function|TypeError/);
    expect(existsSync(networkAttempt)).toBe(false);
  });

  it.each(['plans', 'entitlement_rules', 'placements', 'placement_payloads', 'segments', 'experiments', 'plan_variations', 'free_trial_rules'])(
    'reports a malformed %s collection instead of running semantic rules on it', (field) => {
      const file = path.join(root, `malformed-${field}.json`);
      writeFileSync(file, JSON.stringify({ ...playbook('fixed', ['missing'], activeSettings), [field]: 'not-an-array' }));
      const result = run(['validate', file]);
      expect(result.status, result.stdout + result.stderr).toBe(4);
      expect(result.stdout).toContain(`[error_draft] invalid_type: ${field}`);
      expect(result.stdout).not.toMatch(/VAL-PLC-0[67]/);
      expect(result.stderr).not.toMatch(/is not a function|TypeError/);
      expect(existsSync(networkAttempt)).toBe(false);
    },
  );

  it.each(['plans', 'entitlement_rules', 'placements', 'placement_payloads'])(
    'rejects null rows in %s with the shared structural finding', (field) => {
      const file = path.join(root, `null-row-${field}.json`);
      writeFileSync(file, JSON.stringify({ ...base, [field]: [null] }));
      const result = run(['validate', file]);
      expect(result.status, result.stdout + result.stderr).toBe(4);
      expect(result.stdout).toContain('[error_draft] invalid_type:');
      expect(result.stderr).not.toMatch(/Cannot read|TypeError/);
      expect(existsSync(networkAttempt)).toBe(false);
    },
  );

  it('preserves all structural findings for malformed nested collections', () => {
    const file = path.join(root, 'malformed-nested.json');
    const config = playbook('fixed', []);
    writeFileSync(file, JSON.stringify({ ...config, placements: [{ ...config.placements[0], payloads: false }], segments: {} }));
    const result = run(['validate', file]);
    expect(result.status, result.stdout + result.stderr).toBe(4);
    expect(result.stdout).toContain('[error_draft] invalid_type: payloads');
    expect(result.stdout).toContain('[error_draft] invalid_type: segments');
    expect(existsSync(networkAttempt)).toBe(false);
  });

  it('continues a multi-file validation after malformed input', () => {
    const result = run(['validate', path.join(repo, 'tests/fixtures/invalid.export-config.json'), path.join(repo, 'tests/fixtures/valid.export-config.json')]);
    expect(result.status, result.stdout + result.stderr).toBe(4);
    expect(result.stdout).toContain('[error_draft] invalid_type: plans');
    expect(result.stdout).toContain('No validation findings.');
    expect(result.stderr).toContain('1/2 passed.');
    expect(existsSync(networkAttempt)).toBe(false);
  });
});
