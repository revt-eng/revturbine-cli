import { expect, it, vi } from 'vitest';
import { submitFeedback } from './feedback';
import { registerSecrets } from './output';

const context = { cli_version: '1', schema_version: '2', sdk_version: null, agent: null,
  os: 'linux', recent_commands: [{ command: 'validate', exit_code: 4 }] };

it('sends one redacted report and returns its reference', async () => {
  registerSecrets(['fixture-private-token']);
  const send = vi.fn<(body: string) => Promise<Response>>().mockResolvedValue(Response.json({ reference: 'FB-123' }));
  const result = await submitFeedback('Got fixture-private-token', { slots: '2,0' }, { ...context, sdk_version: '1.0.0+fixture-private-token' }, send, false);
  expect(result).toEqual({ code: 0, text: 'Thanks for your feedback. Reference FB-123' });
  expect(send).toHaveBeenCalledTimes(1);
  const body = JSON.parse(send.mock.calls[0][0]);
  expect(body.message).toBe('Got <redacted>');
  expect(body.slots).toEqual([2, 0]);
  expect(body.sdk_version).toBe('1.0.0+<redacted>');
  expect(body.recent_commands).toEqual(context.recent_commands);
});

it('refuses code and named slots before transmission', async () => {
  const send = vi.fn();
  expect((await submitFeedback('~~~js\nfoo\n~~~', {}, context, send, false)).code).toBe(2);
  expect((await submitFeedback('Review', { slots: 'private,1' }, context, send, false)).code).toBe(2);
  expect(send).not.toHaveBeenCalled();
});

it('returns the redacted report and contact for offline, unsigned, unavailable and refused cases', async () => {
  const send = vi.fn(async () => Response.json({}, { status: 429 }));
  const cases = [
    await submitFeedback('Review', {}, context, send, true),
    await submitFeedback('Review', {}, context, undefined, false),
    await submitFeedback('Review', {}, context, async () => { throw new Error(); }, false),
    await submitFeedback('Review', {}, context, send, false),
  ];
  expect(cases.map(result => result.code)).toEqual([0, 3, 6, 7]);
  for (const result of cases) expect(result.text).toContain('https://revturbine.com/contact');
  expect(send).toHaveBeenCalledTimes(1);
});
