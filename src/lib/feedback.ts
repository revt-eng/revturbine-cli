import { FeedbackReceiptSchema, FeedbackReportSchema } from '../schema/exported-config.snapshot.mjs';
import { EXIT, redact } from './output';

const contact = 'https://revturbine.com/contact';

export interface FeedbackOptions {
  reason?: string;
  effect?: string;
  about?: string;
  where?: string;
  sdkStatus?: string;
  slots?: string;
  goal?: string;
  email?: string;
}

interface FeedbackContext {
  cli_version: string;
  schema_version: string;
  sdk_version: string | null;
  os: string;
  agent: string | null;
  recent_commands: { command: string; exit_code: number }[];
}

export async function submitFeedback(
  message: string, options: FeedbackOptions, context: FeedbackContext,
  send: ((body: string) => Promise<Response>) | undefined, disabled: boolean,
): Promise<{ code: number; text: string }> {
  const slots = options.slots?.split(',').map(value => /^\d+$/.test(value.trim()) ? Number(value) : NaN);
  const clean = (value: string | undefined) => value === undefined ? undefined : redact(value);
  const result = FeedbackReportSchema.safeParse({
    ...context, source: 'cli', message: redact(message), reason: options.reason, effect: options.effect,
    about: clean(options.about), where: clean(options.where), sdk_status: clean(options.sdkStatus),
    slots, goal: clean(options.goal), email: clean(options.email),
  });
  if (!result.success) {
    const issue = result.error.issues[0];
    return { code: EXIT.USAGE, text: 'Invalid ' + issue.path.join('.') + '. ' + issue.message };
  }
  // Also scrub automatically discovered version labels and command metadata.
  const body = JSON.stringify(result.data, (_key, value) => typeof value === 'string' ? redact(value) : value);
  const fallback = body + '\n' + contact;
  if (disabled) return { code: EXIT.OK, text: fallback };
  if (!send) return { code: EXIT.AUTH, text: fallback };
  let response: Response;
  try {
    response = await send(body);
  } catch {
    return { code: EXIT.NETWORK, text: fallback };
  }
  if (response.ok) {
    try {
      const receipt = FeedbackReceiptSchema.safeParse(await response.json());
      if (receipt.success && /^[A-Za-z0-9_-]+$/.test(receipt.data.reference)) {
        return { code: EXIT.OK, text: 'Thanks for your feedback. Reference ' + receipt.data.reference };
      }
    } catch { /* The intake returned an unreadable receipt. */ }
  }
  return { code: EXIT.SERVER, text: fallback };
}
