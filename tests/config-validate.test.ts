import { describe, expect, it, vi } from 'vitest';

import {
  fetchValidation,
  formatFindings,
  hasBlockingFindings,
  isBlockingFinding,
  type ValidationFinding,
} from '../src/lib/config-validate';

function finding(severity: string, over: Partial<ValidationFinding> = {}): ValidationFinding {
  return {
    code: 'VAL-PLN-01',
    severity,
    message: `finding for ${severity}`,
    ...over,
  };
}

/** Minimal Response stub for the injected fetch. */
function stubFetch(status: number, body: unknown): typeof fetch {
  return vi.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  })) as unknown as typeof fetch;
}

describe('blocking rule (the CLI exit-code contract — AC-8)', () => {
  it('error_draft and error_launch block; warning and ai_check do not', () => {
    expect(isBlockingFinding(finding('error_draft'))).toBe(true);
    expect(isBlockingFinding(finding('error_launch'))).toBe(true);
    expect(isBlockingFinding(finding('warning'))).toBe(false);
    expect(isBlockingFinding(finding('ai_check'))).toBe(false);
  });

  it('hasBlockingFindings is true iff any finding blocks', () => {
    expect(hasBlockingFindings([])).toBe(false);
    expect(hasBlockingFindings([finding('warning'), finding('ai_check')])).toBe(false);
    expect(hasBlockingFindings([finding('warning'), finding('error_launch')])).toBe(true);
    expect(hasBlockingFindings([finding('error_draft')])).toBe(true);
  });
});

describe('--force override (plan 147 TASK-15 — mirrors the server forceLaunchGate)', () => {
  it('force relaxes error_launch but never error_draft', () => {
    expect(isBlockingFinding(finding('error_launch'), true)).toBe(false);
    expect(isBlockingFinding(finding('error_draft'), true)).toBe(true);
  });

  it('force leaves the non-blocking tiers unchanged', () => {
    expect(isBlockingFinding(finding('warning'), true)).toBe(false);
    expect(isBlockingFinding(finding('ai_check'), true)).toBe(false);
  });

  it('an error_launch-only draft launches under force, still blocks without', () => {
    const findings = [finding('warning'), finding('error_launch')];
    expect(hasBlockingFindings(findings)).toBe(true);
    expect(hasBlockingFindings(findings, true)).toBe(false);
  });

  it('force cannot launch a draft with a structural error_draft', () => {
    const findings = [finding('error_launch'), finding('error_draft')];
    expect(hasBlockingFindings(findings, true)).toBe(true);
  });
});

describe('formatFindings', () => {
  it('prints the finding message verbatim and marks blocking vs advisory', () => {
    const out = formatFindings([
      finding('error_draft', { message: 'Plan has no Stripe price linked.' }),
      finding('warning', { code: 'VAL-PLN-05', message: 'Two rules overlap.' }),
    ]);
    expect(out).toContain('Plan has no Stripe price linked.');
    expect(out).toContain('Two rules overlap.');
    expect(out).toContain('✗ [error_draft]');
    expect(out).toContain('• [warning]');
  });

  it('reports a clean bill for no findings', () => {
    expect(formatFindings([])).toBe('No validation findings.');
  });

  /**
   * BL-0124: the dangling-reference rules put the remedy — the declared handles
   * a stale reference could have meant — in `detail` and nowhere else, so
   * dropping it left a CLI user with "no entitlement declares it" and no hint
   * that the fix is to use the handle instead of the config id.
   */
  it('indents a blocking finding\'s detail beneath its message', () => {
    const out = formatFindings([
      finding('error_launch', {
        code: 'VAL-PLC-08',
        message: "Placement 'pl_gate_mp4' triggers on entitlement 'ent_neo1_minutes', which no entitlement declares.",
        detail: "A trigger's entitlement reference must be an entitlement's unique_handle, not its config id. Declared entitlement handles: 'mp4_download', 'neo1_minutes'.",
      }),
    ]);
    expect(out).toContain('✗ [error_launch] VAL-PLC-08:');
    expect(out).toContain("\n    A trigger's entitlement reference must be");
    expect(out).toContain("Declared entitlement handles: 'mp4_download', 'neo1_minutes'.");
  });

  it('omits detail on an advisory finding, and copes with a finding that has none', () => {
    const out = formatFindings([
      finding('warning', { code: 'VAL-PLN-07', message: 'No enforcement set.', detail: 'Set it explicitly.' }),
      finding('error_draft', { message: 'Structurally invalid.' }),
    ]);
    expect(out).not.toContain('Set it explicitly.');
    expect(out).toBe('• [warning] VAL-PLN-07: No enforcement set.\n✗ [error_draft] VAL-PLN-01: Structurally invalid.');
  });
});

describe('fetchValidation against a stubbed /validate (AC-8)', () => {
  const headers = { 'Content-Type': 'application/json', 'x-tenant-id': 't1' };

  it('blocks (non-zero exit) when the response has an error_draft finding', async () => {
    const result = await fetchValidation(
      'http://stub',
      'cs_1',
      headers,
      stubFetch(200, { findings: [finding('error_draft', { message: 'broken' })] }),
    );
    expect(result.ok).toBe(true);
    expect(hasBlockingFindings(result.findings)).toBe(true); // → CLI process.exit(1)
    expect(formatFindings(result.findings)).toContain('broken');
  });

  it('blocks on an error_launch finding', async () => {
    const result = await fetchValidation(
      'http://stub',
      'cs_1',
      headers,
      stubFetch(200, { findings: [finding('error_launch')] }),
    );
    expect(hasBlockingFindings(result.findings)).toBe(true);
  });

  it('does NOT block (zero exit) when only warning/ai_check findings are present', async () => {
    const result = await fetchValidation(
      'http://stub',
      'cs_1',
      headers,
      stubFetch(200, { findings: [finding('warning'), finding('ai_check')] }),
    );
    expect(hasBlockingFindings(result.findings)).toBe(false); // → CLI exits 0
  });

  it('does NOT block when there are no findings', async () => {
    const result = await fetchValidation('http://stub', 'cs_1', headers, stubFetch(200, { findings: [] }));
    expect(result.findings).toEqual([]);
    expect(hasBlockingFindings(result.findings)).toBe(false);
  });
  it('preserves a server unbound-price warning without turning it into a blocker', async () => {
    const warning = finding('warning', { code: 'VAL-ENV-01', message: 'The sandbox price is unbound.' });
    const result = await fetchValidation('http://stub', 'cs_1', headers, stubFetch(200, { findings: [warning] }));
    expect(result.findings).toEqual([warning]);
    expect(hasBlockingFindings(result.findings)).toBe(false);
    expect(formatFindings(result.findings)).toContain('VAL-ENV-01: The sandbox price is unbound.');
  });

  it('surfaces a non-OK response without throwing', async () => {
    const result = await fetchValidation(
      'http://stub',
      'cs_1',
      headers,
      stubFetch(404, { error: 'PlaybookVersion not found' }),
    );
    expect(result.ok).toBe(false);
    expect(result.status).toBe(404);
    expect(result.error).toBe('PlaybookVersion not found');
  });

  it('POSTs { playbookVersionId } to /api/config/validate', async () => {
    const spy = stubFetch(200, { findings: [] });
    await fetchValidation('http://stub', 'cs_42', headers, spy);
    expect(spy).toHaveBeenCalledWith(
      'http://stub/api/config/validate',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ playbookVersionId: 'cs_42' }) }),
    );
  });
});
