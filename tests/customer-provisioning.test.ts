import { describe, expect, it } from 'vitest';
import { confirmedCatalogPage, linkInput, listItems, positivePage, provisioningPath } from '../src/lib/customer-provisioning';

describe('customer provisioning request construction', () => {
  it('preserves opaque application IDs and encodes query/path components', () => {
    expect(provisioningPath('customer-users', {}, 'user/a?b#c')).toBe('/api/customer-users/user%2Fa%3Fb%23c');
    expect(provisioningPath('customer-entity-links', { resource_key: 'a&b' })).toBe('/api/customer-entity-links?resource_key=a%26b');
    expect(() => provisioningPath('customer-users', {}, '..')).toThrow();
  });
  it('requires object input and protects command-owned scope', () => {
    const scope = { environment: 'env_a', providerInstance: 'ins_a' };
    expect(linkInput('customer-users', 'app-user', { external_entity_type: 'user', external_id: 'opaque' }, scope)).toMatchObject({ resource_type: 'customer_user', resource_key: 'app-user', environment_id: 'env_a' });
    expect(() => linkInput('plans', 'pro', { tenant_id: 'other' }, scope)).toThrow('tenant_id');
    expect(() => linkInput('plans', 'pro', [], scope)).toThrow();
  });
  it('bounds pages and rejects malformed response envelopes', () => {
    for (const value of ['0', '-1', '1.5', 'abc', '101']) expect(() => positivePage(value, 100)).toThrow();
    expect(positivePage('100', 100)).toBe(100);
    expect(() => listItems({ data: [] })).toThrow();
    expect(listItems({ items: [] })).toEqual([]);
  });
});

describe('named catalog response confirmation', () => {
  const environment = 'staging';
  const selector = { state: 'release', release_id: 'r' };
  const source = { state: 'release', release_id: 'r', playbook_version_id: 'v' };
  const read = (selection: unknown, items: unknown = [], handle?: string) =>
    confirmedCatalogPage({ selection, items }, 'plans', environment, selector, 1, new Set(), undefined, handle);

  it.each([
    null, {}, { environment_id: 'Staging', source }, { environment_id: environment, source: { ...source, state: 'live' } },
    { environment_id: environment, source: { ...source, release_id: 'other' } },
    { environment_id: environment, source: { ...source, playbook_version_id: '' } },
    { environment_id: environment, source: { ...source, release_id: 1 } },
    { environment_id: environment, source: { ...source, playbook_version_id: 'x'.repeat(256) } },
    { environment_id: environment, source: { state: 'release', release_id: 'r' } },
    { environment_id: environment, source: { ...source, unexpected: true } },
  ])('rejects missing or mismatched confirmation', selection => expect(() => read(selection)).toThrow());

  it('requires valid resource-specific rows and rejects extra rows and ambiguous draft proof', () => {
    const selected = { environment_id: environment, source };
    for (const items of [undefined, {}, [1], [{ handle: 'a' }], [{ unique_handle: 'wrong' }], [{ unique_handle: 'a' }, { unique_handle: 'b' }]]) {
      expect(() => confirmedCatalogPage({ selection: selected, items }, 'plans', environment, selector, 1, new Set(), undefined, 'a')).toThrow();
    }
    expect(() => confirmedCatalogPage({ items: [], selection: { environment_id: environment, source: { ...source, state: 'draft' } } },
      'plans', environment, { state: 'draft' }, 1, new Set())).toThrow();
  });
});
