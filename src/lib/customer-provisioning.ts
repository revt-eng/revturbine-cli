export const CUSTOMER_RESOURCES = ['customer-accounts', 'customer-users', 'plans', 'plan-variations'] as const;
export type CustomerResource = typeof CUSTOMER_RESOURCES[number];
export const CUSTOMER_RESOURCE_TYPES = {
  'customer-accounts': 'customer_account', 'customer-users': 'customer_user', plans: 'plan', 'plan-variations': 'plan_variation',
} as const;

export function objectInput(value: unknown, message = 'Expected a JSON object.'): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error(message);
  return value as Record<string, unknown>;
}

export function linkInput(resource: CustomerResource, key: string, value: unknown, scope: { environment: string; providerInstance: string }, selector: Record<string, string> = {}): Record<string, unknown> {
  const body = objectInput(value);
  for (const field of ['tenant_id', 'resource_type', 'resource_key', 'provider', 'provider_instance_id', 'environment_id', 'state', 'release_id', 'verification_status']) {
    if (Object.hasOwn(body, field)) throw new Error(`Link JSON must not set ${field}; use the command scope and selector options.`);
  }
  return { ...body, provider: 'clerk', environment_id: scope.environment, provider_instance_id: scope.providerInstance, resource_type: CUSTOMER_RESOURCE_TYPES[resource], resource_key: key, ...selector };
}

export function positivePage(value: string, max = Number.MAX_SAFE_INTEGER): number {
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1 || Number(value) > max) throw new Error(`Expected an integer between 1 and ${max}.`);
  return Number(value);
}

export function provisioningPath(resource: string, query: Record<string, string | number | undefined> = {}, key?: string): string {
  if (key === '.' || key === '..' || key === '') throw new Error('The application ID must be a nonempty URL path segment other than . or ...');
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) if (value !== undefined) params.set(name, String(value));
  return `/api/${resource}${key === undefined ? '' : `/${encodeURIComponent(key)}`}${params.size ? `?${params}` : ''}`;
}

export function listItems(value: unknown): unknown[] {
  const body = objectInput(value);
  if (!Array.isArray(body.items)) throw new Error('Server response must contain an items array.');
  return body.items;
}

/** Confirm the named server selection on every page before returning any rows. */
export function confirmedCatalogPage(
  value: unknown, resource: CustomerResource, environment: string, selector: Record<string, string>,
  perPage: number, seen: Set<string>, priorSelection?: string, handle?: string,
): { items: unknown[]; selection: string } {
  const envelope = objectInput(value);
  const unconfirmed = 'The server did not confirm the requested environment and Playbook source.';
  const proof = objectInput(envelope.selection, unconfirmed);
  const source = objectInput(proof.source, unconfirmed);
  const validId = (id: unknown) => typeof id === 'string' && id.length > 0 && id.length <= 255;
  const draft = selector.state === 'draft';
  const fields = draft ? ['state', 'playbook_version_id'] : ['state', 'playbook_version_id', 'release_id'];
  if (proof.environment_id !== environment || Object.keys(proof).length !== 2 ||
      source.state !== selector.state || !validId(source.playbook_version_id) ||
      (!draft && !validId(source.release_id)) || (selector.state === 'release' && source.release_id !== selector.release_id) ||
      Object.keys(source).some(key => !fields.includes(key))) {
    throw new Error(unconfirmed);
  }

  const selection = JSON.stringify([environment, source.state, source.playbook_version_id, source.release_id]);
  if (priorSelection !== undefined && priorSelection !== selection) {
    throw new Error('The selected Playbook changed while reading catalog pages. Run the command again.');
  }
  const items = listItems(envelope);
  if (items.length > perPage || (handle !== undefined && items.length > 1)) {
    throw new Error('The server returned more catalog records than requested.');
  }
  const field = resource === 'plans' ? 'unique_handle' : 'handle';
  for (const item of items) {
    const key = objectInput(item)[field];
    if (typeof key !== 'string' || !key || (handle !== undefined && key !== handle) || seen.has(key)) {
      throw new Error('The server returned a missing, unexpected or duplicate catalog handle.');
    }
    seen.add(key);
  }
  return { items, selection };
}
