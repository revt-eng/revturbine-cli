/**
 * Ingest-key management (plan 152). The `revturbine ingest-keys` commands call
 * the web `/api/developer/ingest-keys` endpoints, which now authorize the CLI's
 * user-scoped `client` token (not just a browser session) — so a public ingest
 * key (the embeddable SDK telemetry credential) can be minted from the CLI.
 *
 * Pure request/response shaping with an injectable `fetchImpl`, so the suite
 * exercises every branch without a network (mirrors `drafts.ts`). `cli.ts` owns
 * the connection, tenant resolution, and output.
 */

import { validEnvironmentHandle } from './environments';
import { iso } from 'zod';

const creationTimestamp = iso.datetime();

export interface IngestKeySummary {
  id: string;
  tokenPreview: string;
  environmentId?: string;
  originAllowlist: string[];
  ipAllowlist: string[];
  createdAt?: string;
  lastUsedAt?: string | null;
}

/** A freshly minted key — carries the full `token`, returned ONCE and never again. */
export interface MintedIngestKey extends IngestKeySummary {
  token: string;
}

export interface CreateIngestKeyInput {
  environmentId?: string;
  originAllowlist: string[];
  ipAllowlist?: string[];
}

type JsonBag = Record<string, unknown>;

async function readJson(res: Response): Promise<JsonBag> {
  return (await res.json().catch(() => ({}))) as JsonBag;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

function matchesRestrictions(actual: unknown, expected: string[]): boolean {
  if (!Array.isArray(actual) || !actual.every((entry): entry is string => typeof entry === 'string')) return false;
  const values = new Set(actual);
  return values.size === new Set(expected).size && expected.every(entry => values.has(entry));
}

function confirmsNamedMint(body: JsonBag, response: Response, input: CreateIngestKeyInput): boolean {
  if (!body || response.status !== 201 || body.environmentId !== input.environmentId
      || typeof body.request_id !== 'string' || !body.request_id || response.headers.get('x-request-id') !== body.request_id
      || typeof body.id !== 'string' || !body.id || typeof body.token !== 'string' || !body.token
      || typeof body.tokenPreview !== 'string' || !body.tokenPreview
      || !creationTimestamp.safeParse(body.createdAt).success) return false;
  // The service canonicalizes browser origins and trims IP entries before storing them.
  const origins: string[] = [];
  for (const value of input.originAllowlist) {
    if (!URL.canParse(value) || value.includes('*')) return false;
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return false;
    origins.push(url.origin);
  }
  return origins.length > 0 && matchesRestrictions(body.originAllowlist, origins)
    && matchesRestrictions(body.ipAllowlist, (input.ipAllowlist ?? []).map(ip => ip.trim()));
}

/** POST a new public ingest key. On success `key` carries the once-only token. */
export async function createIngestKey(
  baseUrl: string,
  headers: Record<string, string>,
  input: CreateIngestKeyInput,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; status: number; key: MintedIngestKey | null; error: JsonBag }> {
  const environment = input.environmentId;
  if (environment !== undefined && !validEnvironmentHandle(environment)) {
    return { ok: false, status: 0, key: null, error: { error: 'Invalid environment handle.' } };
  }
  const collection = `${baseUrl}/api/developer/ingest-keys`;
  const endpoint = environment === undefined ? collection : `${collection}/environments/${encodeURIComponent(environment)}`;
  const res = await fetchImpl(endpoint, {
    method: 'POST',
    ...(environment === undefined ? {} : { redirect: 'manual' as const }),
    headers,
    body: JSON.stringify({
      origin_allowlist: input.originAllowlist,
      ip_allowlist: input.ipAllowlist ?? [],
    }),
  });
  const json = await readJson(res);
  if (environment !== undefined) {
    if (!res.ok) return { ok: false, status: res.status, key: null, error: { error: 'The named environment key request was refused.' } };
    if (!confirmsNamedMint(json, res, input)) {
      return { ok: false, status: res.status, key: null, error: { error: 'The server did not confirm the requested key scope and restrictions. Check your key list before retrying.' } };
    }
  } else if (!res.ok) return { ok: false, status: res.status, key: null, error: json };
  return {
    ok: true,
    status: res.status,
    key: {
      id: typeof json.id === 'string' ? json.id : '',
      token: typeof json.token === 'string' ? json.token : '',
      ...(environment === undefined ? {} : { environmentId: environment }),
      tokenPreview: typeof json.tokenPreview === 'string' ? json.tokenPreview : '',
      originAllowlist: asStringArray(json.originAllowlist),
      ipAllowlist: asStringArray(json.ipAllowlist),
      createdAt: typeof json.createdAt === 'string' ? json.createdAt : undefined,
    },
    error: {},
  };
}

/** GET the caller's active public ingest keys (previews only — never full tokens). */
export async function listIngestKeys(
  baseUrl: string,
  headers: Record<string, string>,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; status: number; keys: IngestKeySummary[] }> {
  const res = await fetchImpl(`${baseUrl}/api/developer/ingest-keys`, { headers });
  const json = await readJson(res);
  const rawKeys = Array.isArray(json.keys) ? json.keys : [];
  const keys: IngestKeySummary[] = rawKeys.map((k) => {
    const row = (k ?? {}) as JsonBag;
    return {
      id: typeof row.id === 'string' ? row.id : '',
      tokenPreview: typeof row.tokenPreview === 'string' ? row.tokenPreview : '',
      ...(typeof row.environmentId === 'string' ? { environmentId: row.environmentId } : {}),
      originAllowlist: asStringArray(row.originAllowlist),
      ipAllowlist: asStringArray(row.ipAllowlist),
      createdAt: typeof row.createdAt === 'string' ? row.createdAt : undefined,
      lastUsedAt: typeof row.lastUsedAt === 'string' ? row.lastUsedAt : null,
    };
  });
  return { ok: res.ok, status: res.status, keys: res.ok ? keys : [] };
}

/** DELETE (revoke) a public ingest key by id (owner-only, server-enforced). */
export async function revokeIngestKey(
  baseUrl: string,
  headers: Record<string, string>,
  id: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; status: number }> {
  const res = await fetchImpl(`${baseUrl}/api/developer/ingest-keys/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers,
  });
  return { ok: res.ok, status: res.status };
}

/** One-line human summary of a listed key (never includes a full token). */
export function formatIngestKeyLine(key: IngestKeySummary): string {
  const origins = key.originAllowlist.length ? key.originAllowlist.join(', ') : '(none)';
  const ips = key.ipAllowlist.length ? `  ips: ${key.ipAllowlist.join(', ')}` : '';
  const last = key.lastUsedAt ? `  last used ${key.lastUsedAt}` : '';
  const scope = key.environmentId === undefined ? '' : `  environment: ${key.environmentId}`;
  return `${key.id}  ${key.tokenPreview}  origins: ${origins}${ips}${last}${scope}`;
}
