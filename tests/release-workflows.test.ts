/**
 * A raised version reaches main and is published with no human step. The CLI's
 * version is raised on integration before certify (revturbine-deployment
 * version.yml, which replaced snapshot-patch-release.yml's bump pushed to main);
 * promote fast-forwards main and dispatches publish-on-main. The behaviour runs
 * in GitHub Actions; this pins the wiring so a refactor cannot silently cut it.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const workflow = (name: string) =>
  readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8');

describe('publish-on-main publishes a raised version', () => {
  const publish = workflow('publish-on-main.yml');

  it('starts when package.json changes on main, or by hand (promote dispatches it)', () => {
    expect(publish).toMatch(/^ {2}push:\r?\n {4}branches: \[main\]\r?\n {4}paths:\r?\n {6}- 'package\.json'/m);
    expect(publish).toMatch(/^ {2}workflow_dispatch:/m);
  });

  it('keeps publishing idempotent against the registry', () => {
    expect(publish).toContain('PUBLISHED=$(node scripts/npm-published.mjs @revturbine/cli "$VERSION")');
    expect(publish).not.toMatch(/^ *if npm view/m);
  });
});

describe('publish-on-main reuses the PR gate on the same commit', () => {
  const publish = workflow('publish-on-main.yml');
  const gate = workflow('pr-gate.yml');
  const job = (text: string, id: string) => {
    const start = text.indexOf(`\n  ${id}:\n`);
    expect(start, `job ${id}`).toBeGreaterThan(-1);
    const rest = text.slice(start + 1);
    const next = rest.slice(1).search(/\n {2}[a-z][\w-]*:\n/);
    return next === -1 ? rest : rest.slice(0, next + 2);
  };

  it('waits for the gate push run on exactly this commit and requires all of it', () => {
    const wait = job(publish, 'gate');
    expect(wait).toContain('node scripts/gate-result.mjs --workflow pr-gate.yml --sha "$GITHUB_SHA"');
    expect(wait).toContain("--require 'verify / l1' --require-prefix 'Packed CLI smoke ('");
    expect(wait).toContain('--whole-run --wait-minutes 40 --absent-after-minutes 5 --github-output');
    expect(wait).toMatch(/^ {6}actions: read/m);
    // The wait is skipped only when there is nothing to publish.
    expect(wait).toContain("if: steps.state.outputs.published == 'false'");
    // The waiting job holds no publish credential.
    expect(wait).not.toMatch(/secrets\.|id-token|contents: write/);
  });

  it('fails the gate job when the gate failed or never finished, and only then', () => {
    const wait = job(publish, 'gate');
    expect(wait).toMatch(/^ {6}result: \$\{\{ steps\.wait\.outputs\.result \}\}$/m);
    // The script reports the result and exits 0; this step decides. A real failure is never retried here.
    expect(wait).not.toContain('--expect');
    expect(wait).toMatch(/^ {12}success\) /m);
    expect(wait).toMatch(/^ {12}cancelled\|absent\|unknown\) echo "::warning::/m);
    expect(wait).toMatch(/^ {12}\*\) echo "::error::.*; exit 1 ;;$/m);
  });

  it('runs the gate\'s own checks itself when the gate was cancelled, is absent or could not be read', () => {
    // A third push to main cancels the second push's queued gate jobs (one pending run per concurrency
    // group): that must not strand the second push's release.
    const condition = "if: ${{ needs.gate.outputs.published == 'false' && contains(fromJSON('[\"cancelled\", \"absent\", \"unknown\"]'), needs.gate.outputs.result) }}";
    // What a job runs: from `uses:` on, without comments. Identical text means identical checks.
    const runs = (text: string) => text.slice(text.indexOf('    uses: ')).split('\n').filter(line => line.trim() && !/^\s*#/.test(line)).join('\n');
    const strategy = (text: string) => /\n {4}strategy:\n(?: {6,}.*\n)+/.exec(text)?.[0];
    for (const [fallback, original] of [['fallback-verify', 'verify'], ['fallback-smoke', 'package-smoke']]) {
      const mine = job(publish, fallback);
      expect(mine).toMatch(/^ {4}needs: gate$/m);
      expect(mine).toContain(condition);
      expect(runs(mine)).toContain('uses: ./.github/workflows/ci-level.yml');
      expect(runs(mine), `${fallback} must run exactly what pr-gate.yml's ${original} runs`).toBe(runs(job(gate, original)));
      expect(strategy(mine)).toBe(strategy(job(gate, original)));
      expect(mine).not.toMatch(/secrets|id-token|contents: write/);
    }
    expect(strategy(job(publish, 'fallback-smoke'))).toContain("node: ['22.13.0', '24']");
    // The commands themselves live in one script, for the gate and the fallback alike.
    expect(job(gate, 'verify')).not.toMatch(/^ {6}command:/m);
    expect(job(gate, 'package-smoke')).toMatch(/^ {6}command: npm run ci:l1:smoke$/m);
  });

  it('publishes on the gate\'s success or on both fallback jobs, never on a failed gate', () => {
    const ship = job(publish, 'publish');
    expect(ship).toMatch(/^ {4}needs: \[gate, fallback-verify, fallback-smoke\]$/m);
    expect(ship).toContain("!cancelled() && needs.gate.result == 'success' &&");
    expect(ship).toContain("(needs.gate.outputs.published == 'true' ||");
    expect(ship).toContain("needs.gate.outputs.result == 'success' ||");
    expect(ship).toContain("(needs.fallback-verify.result == 'success' && needs.fallback-smoke.result == 'success'))");
    expect(ship).not.toMatch(/always\(\)|continue-on-error/);
  });

  it('names the gate jobs as pr-gate.yml names them', () => {
    // "verify / l1": the job id, then the shared workflow's job name (the level, when `name` is not passed).
    const verify = job(gate, 'verify');
    expect(verify).toContain('uses: ./.github/workflows/ci-level.yml');
    expect(verify).toMatch(/^ {6}level: l1$/m);
    // Its name is the job id on a pull request or a push; only a dispatched run's carries " (on demand)".
    expect(verify).toMatch(/^ {4}name: \$\{\{ github\.event_name == 'workflow_dispatch' && 'verify \(on demand\)' \|\| 'verify' \}\}$/m);
    expect(verify).not.toMatch(/^ {6}name:/m);
    expect(job(gate, 'package-smoke')).toMatch(/^ {4}name: \$\{\{ github\.event_name == 'workflow_dispatch' && format\('Packed CLI smoke \(Node \{0\}, on demand\)', matrix\.node\) \|\| format\('Packed CLI smoke \(Node \{0\}\)', matrix\.node\) \}\}$/m);
    // A push to main starts both workflows on the same commit.
    expect(gate).toMatch(/^ {2}push:\r?\n {4}branches: \[main\]/m);
    expect(workflow('ci-level.yml')).toContain("name: ${{ inputs.name != '' && inputs.name || inputs.level }}");
  });

  it('publishes only after the gate job, and runs no second verify', () => {
    const ship = job(publish, 'publish');
    expect(publish.split('\n').filter(line => !/^\s*#/.test(line)).join('\n')).not.toContain('npm run verify');
    expect(ship.indexOf('npm run build')).toBeLessThan(ship.indexOf('npm publish --access public --provenance'));
    expect(ship).toContain('test "$(git rev-parse HEAD)" = "$GITHUB_SHA"');
  });

  it('bounds every job', () => {
    expect(job(publish, 'gate')).toMatch(/^ {4}timeout-minutes: 45$/m);
    expect(job(publish, 'publish')).toMatch(/^ {4}timeout-minutes: 15$/m);
  });
});

describe('publish-on-main is the only publisher, by npm trusted publishing', () => {
  const directory = new URL('../.github/workflows/', import.meta.url);
  const code = (text: string) => text.split('\n').filter(line => !/^\s*#/.test(line)).join('\n');

  it('publishes with the run\'s OIDC identity and no npm token', () => {
    const publish = workflow('publish-on-main.yml');
    const start = publish.indexOf('\n  publish:\n');
    expect(start).toBeGreaterThan(-1);
    const ship = publish.slice(start);
    expect(ship).toMatch(/^ {6}id-token: write/m);
    expect(ship).toContain('npm publish --access public --provenance');
    expect(code(publish)).not.toMatch(/secrets\.|NPM_TOKEN|NODE_AUTH_TOKEN/);
  });

  it('is the one workflow that publishes: the trusted publisher on npmjs.com names this file', () => {
    // The tag-triggered release.yml published with a token; it is gone and must not come back.
    expect(existsSync(new URL('release.yml', directory))).toBe(false);
    const publishers = readdirSync(directory)
      .filter(name => /\.ya?ml$/.test(name))
      .filter(name => /\bnpm publish\b/.test(code(workflow(name))));
    expect(publishers).toEqual(['publish-on-main.yml']);
    for (const name of readdirSync(directory)) expect(code(workflow(name)), name).not.toContain('NPM_TOKEN');
  });
});
