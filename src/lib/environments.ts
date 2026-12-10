import { objectInput, provisioningPath } from './customer-provisioning';
import { parseRefusalEnvelope } from './whoami';

export function environmentRefusal(value: unknown): { code?: string; message?: string } | undefined {
  const detail = parseRefusalEnvelope(value);
  if (!detail) return undefined;
  const bounded = (text: string, limit: number) => text.replace(/\p{Cc}/gu, ' ').slice(0, limit);
  return {
    ...(detail.code === undefined ? {} : { code: bounded(detail.code, 100) }),
    ...(detail.message === undefined ? {} : { message: bounded(detail.message, 400) }),
  };
}

export function environmentSummary(value: unknown): { handle: string; name: string; status: string } {
  const row = objectInput(value);
  if (typeof row.handle !== 'string' || !row.handle || typeof row.name !== 'string' || typeof row.status !== 'string') {
    throw new Error('Malformed environment response: expected handle, name and status.');
  }
  return { handle: row.handle, name: row.name, status: row.status };
}

export function environmentItem(value: unknown): unknown {
  const body = objectInput(value);
  if (!Object.hasOwn(body, 'item')) throw new Error('Malformed environment response: missing item.');
  return body.item;
}

export function priceLinksItem(value: unknown): Record<string, unknown> {
  const item = objectInput(environmentItem(value));
  objectInput(item.price_links);
  return item;
}

export function environmentPriceLinksPath(name: string): string {
  return `${provisioningPath('environments', {}, name)}/price-links`;
}

export function exportPath(playbookVersionId?: string, environment?: string): string {
  return provisioningPath('config/export', { playbookVersionId, environment_id: environment });
}

export function confirmDownloadEnvironment(value: unknown, environment?: string): void {
  if (environment === undefined || environment === 'production') return;
  const config = objectInput(value);
  if (!Object.hasOwn(config, 'environments')) throw new Error('Download did not confirm the requested environment.');
  const settings = objectInput(config.environments);
  const names = Object.getOwnPropertyNames(settings);
  if (names.length !== 1 || names[0] !== environment) throw new Error('Download did not confirm exactly the requested environment.');
  objectInput(settings[environment]);
}

export function validEnvironmentHandle(handle: string): boolean {
  return /^[a-z][a-z0-9-]{1,31}$/.test(handle);
}
