import { describe, expect, it } from 'vitest';
import { confirmDownloadEnvironment, environmentRefusal, environmentSummary, exportPath, priceLinksItem } from '../src/lib/environments';

describe('environment response boundaries', () => {
  it('keeps only bounded structured refusal fields', () => {
    expect(environmentRefusal({ error: { code: 'UNKNOWN', message: 'Unknown\nenvironment', token: 'hidden' }, credentials: 'hidden' })).toEqual({ code: 'UNKNOWN', message: 'Unknown environment' });
    expect(environmentRefusal('<html>private proxy body</html>')).toBeUndefined();
    expect(environmentRefusal({ token: 'hidden', details: { secret: 'hidden' } })).toBeUndefined();
    expect(environmentRefusal({ error: 'x'.repeat(1000) })?.message).toHaveLength(400);
  });
  it.each([
    {}, { environments: null }, { environments: [] }, { environments: {} },
    { environments: { other: {} } }, { environments: { sandbox: {}, other: {} } },
    { environments: { sandbox: [] } }, { environments: { sandbox: null } },
    Object.create({ environments: { sandbox: {} } }),
    { environments: Object.create({ sandbox: {} }) },
  ])('refuses unconfirmed named scope', value => {
    expect(() => confirmDownloadEnvironment(value, 'sandbox')).toThrow();
  });
  it('accepts exactly the own empty settings object', () => {
    expect(() => confirmDownloadEnvironment({ environments: { sandbox: {} }, opaque: true }, 'sandbox')).not.toThrow();
    expect(() => confirmDownloadEnvironment({}, 'production')).not.toThrow();
    expect(() => confirmDownloadEnvironment({})).not.toThrow();
  });
  it('combines encoded version and environment selectors', () => {
    expect(exportPath('release/a', 'sand box')).toBe('/api/config/export?playbookVersionId=release%2Fa&environment_id=sand+box');
  });
  it('validates consumed envelopes and fields', () => {
    expect(environmentSummary({ handle: 'sandbox', name: 'Sandbox', status: 'active', opaque: true })).toEqual({ handle: 'sandbox', name: 'Sandbox', status: 'active' });
    expect(() => environmentSummary({ handle: 'sandbox' })).toThrow();
    expect(() => priceLinksItem({ price_links: {} })).toThrow();
    expect(() => priceLinksItem({ item: { price_links: [] } })).toThrow();
    expect(priceLinksItem({ item: { price_links: {} } })).toEqual({ price_links: {} });
  });
});
