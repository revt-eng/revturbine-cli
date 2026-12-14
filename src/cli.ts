/**
 * revturbine — validate RevTurbine Playbooks and load them into a RevTurbine
 * instance through the playbook-version lifecycle (draft → Release).
 *
 * Configs are canonical RevTurbineConfig JSON files, addressed by path.
 *
 * Verification is MANDATORY and fully offline: configs are validated against a
 * vendored, version-stamped snapshot of RevTurbineConfigSchema (./schema/), so
 * the tool never uploads a config it could not validate and needs no access to
 * any private schema package or source tree.
 *
 * The 0.4.0 surface (plan 131) follows docs/specs/cli/cli.md: explicit version
 * selectors (`<file>` / `--draft` / `--live` / `--release <id>`), the stable
 * exit-code classes in src/lib/output.ts, results on stdout with diagnostics
 * on stderr, and `--json` for machines. Auth uses a token from `login`
 * (RFC 8628 device flow), persisted at ~/.revturbine/credentials.json (0600),
 * or, non-interactively for CI, REVTURBINE_TOKEN (plan 129 TASK-2).
 *
 *   revturbine <command> --help
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { homedir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { spawn, spawnSync } from 'node:child_process';

import { Command, CommanderError } from 'commander';
import { z } from 'zod';

import { SCHEMA_VERSION } from './schema/version';
import { getCredential, normalizeBaseUrl, removeCredential, resolveConfigDir } from './lib/credentials';
import { deviceLogin } from './lib/device-auth';
import { signup } from './lib/signup';
import { trackEvent, shouldTrackCommandExecution } from './lib/track';
import type { FeedbackOptions } from './lib/feedback';
import { diffExportedConfig, formatDiff } from './lib/config-diff';
import { pruneQuery } from './lib/prune';
import { fetchValidation, formatFindings as renderFindings, hasBlockingFindings, type ValidationFinding } from './lib/config-validate';
import {
  assertSupportedFormat,
  describePlaybookHeader,
  readPlaybookHeader,
  UnsupportedFormatError,
} from './lib/playbook-header';
import { resolveActiveDraft } from './lib/drafts';
import { classifyRefusal, classifyToken, formatAuthentication, formatRefusal, parseRefusalEnvelope, type Refusal } from './lib/whoami';
import { evaluateLocal, resolvePlacementComponentType } from './lib/evaluate-local';
import { parseDecisionContext } from './lib/evaluate-context';
import { createIngestKey, listIngestKeys, revokeIngestKey, formatIngestKeyLine } from './lib/ingest-keys';
import {
  MAX_EVENTS_PER_BATCH,
  chunkEvents,
  formatSummary,
  parseEventBatch,
  postBatch,
  summarize,
} from './lib/events-ingest';
import { DELEGATION_ENV, NO_LOCAL_FLAG, planDelegation, skewNotice } from './lib/delegate';
import { CUSTOMER_RESOURCES, CUSTOMER_RESOURCE_TYPES, confirmedCatalogPage, linkInput, listItems, objectInput, positivePage, provisioningPath, type CustomerResource } from './lib/customer-provisioning';
import { confirmDownloadEnvironment, environmentItem, environmentPriceLinksPath, environmentRefusal, environmentSummary, exportPath, priceLinksItem, validEnvironmentHandle } from './lib/environments';
import { declaredSdk, detectPackageManager, detectStack, installArgs, integrationFileReason, newProjectManifest, planInstall, planStarter, STARTER_PLAYBOOK_FILENAME } from './lib/init';
import { detectHarness, finalOutputLines, isAgentId, skillsAddArgs, SKILLS_SOURCE, SUPPORTED_AGENTS, type SkillsOutcome } from './lib/init-skills';
import { generateHandleTypes } from './lib/handles-codegen';
import { classFromStatus, diag, diagRaw, DIFF_EXIT, DRY_RUN_EXIT, diffExitCode, emit, EXIT, fail, isNetworkError, redact, registerSecrets } from './lib/output';
import {
  classifyUploadRefusal,
  conflictCount,
  discardPrompt,
  formatNotes,
  formatPlan,
  formatRefusal409,
  offerBackup,
  readNotes,
  readPlan,
  reportForOfflineFailure,
  reportForRefusal,
  reportForSuccess,
  serializeReport,
  type UploadReport,
} from './lib/upload-report';
import { HEADERS_ENV, parseExtraHeaders, resolveAuth, TOKEN_ENV, withExtraHeaders, type TokenSource } from './lib/env-auth';
import { type FetchLike } from './lib/device-auth';
import { checkPinDrift } from './lib/pin-drift';
import { latestStableSdk, sdkDeclaration, sdkPackageVersion, sdkVersionAdvice } from './lib/sdk-version';
import { describeSelector, orderDiffSelectors, requireSelectors, SelectorError, type VersionSelector } from './lib/selectors';
import { resolveUploadTarget } from './lib/target';
import { describeFetchFailure, proxyVariable } from './lib/proxy';
import { publishedCliVersion, schemaLagMessage, serverSchemaIsNewer } from './lib/version-trail';
import {
  createAnalyticsView,
  getAnalyticsCatalog,
  getAnalyticsView,
  listAnalyticsTemplates,
  listAnalyticsViews,
  previewAnalyticsView,
  queryAnalyticsView,
} from './lib/analytics';

const DOCS_URL = 'https://github.com/revt-eng/revturbine-cli#readme';
// Default RevTurbine instance. Includes the `/app` subfolder basePath (plan 85)
// so API calls resolve to `…/app/api/…`. Uses the bare apex `revturbine.com`,
// which is the canonical host (2026-07-09): `www.revturbine.com` now
// 308-redirects TO the apex, and that cross-origin redirect strips the
// `Authorization` header, which would 401 every authenticated command — so
// target the apex directly and never the `www` host.
const DEFAULT_URL = 'https://revturbine.com/app';
const WHOAMI_REQUEST_TIMEOUT_MS = 3_000;
const SDK_VERSION_TIMEOUT_MS = 3_000;

async function checkSdkVersion(dir: string, manifest: unknown): Promise<string | undefined> {
  let latest: string | undefined;
  try {
    // One signal covers both headers and the entire response body. This check
    // uses public npm directly, without npmrc, login credentials, or redirects.
    const response = await fetch('https://registry.npmjs.org/@revturbine%2fsdk/latest', {
      signal: globalThis.AbortSignal.timeout(SDK_VERSION_TIMEOUT_MS),
      credentials: 'omit', redirect: 'error',
    });
    if (response.ok) latest = latestStableSdk(await response.json());
    else await response.body?.cancel();
  } catch { /* A failed advisory never changes the command result. */ }
  const declaration = sdkDeclaration(manifest);
  const manager = detectPackageManager({
    files: existsSync(dir) ? readdirSync(dir) : [],
    packageManagerField: typeof manifest === 'object' && manifest !== null && 'packageManager' in manifest && typeof manifest.packageManager === 'string' ? manifest.packageManager : undefined,
    userAgent: process.env['npm_config_user_agent'],
  });
  diag(sdkVersionAdvice({ latest, declaration, installed: declaration ? findInstalledSdk(dir) : undefined, manager: manager.name }));
  return latest;
}

/** Resolve only inside the target project/repository, never relative to this CLI. */
function findInstalledSdk(from: string): string | undefined {
  const start = path.resolve(from);
  const stopAt = gitRootOf(start) ?? start;
  for (let dir = start; ; dir = path.dirname(dir)) {
    const manifest = path.join(dir, 'node_modules', '@revturbine', 'sdk', 'package.json');
    if (existsSync(manifest)) {
      try { return sdkPackageVersion(JSON.parse(readFileSync(manifest, 'utf8'))); }
      catch { return undefined; }
    }
    if (dir === stopAt) return undefined;
  }
}

// ── Config loading (by explicit path) ───────────────────────────────────────────

function loadConfig(file: string): unknown {
  const resolved = path.resolve(file);
  if (!existsSync(resolved)) fail(EXIT.USAGE, `Config not found: ${resolved}`);
  try {
    return JSON.parse(readFileSync(resolved, 'utf8'));
  } catch (err) {
    fail(EXIT.VALIDATION, `invalid JSON in ${resolved}: ${(err as Error).message}`);
  }
}

/**
 * Returns the RAW config to POST (unchanged — every field), or null on a
 * blocking structural failure.
 *
 * plan 147 TASK-10 (OQ-1): the offline schema check is a DIAGNOSTIC only. It
 * reports structural problems and warns on unknown / deprecated fields, but it
 * never strips the body (AC-4: a legacy config uploaded via the CLI must reach
 * the server with all fields) and unknown / deprecated fields never block — the
 * server/SDK are the strict-reject tier. The pure decision lives in
 * `checkOfflineConfig`; this wrapper only does the IO (diag/diagRaw).
 */
async function verifyConfig(file: string): Promise<unknown | null> {
  const parsed = loadConfig(file);
  const header = readPlaybookHeader(parsed);

  // plan 118 TASK-23: reject an unknown/too-new Playbook format BEFORE any
  // network mutation (upload/launch both call verifyConfig first). The known
  // legacy shape is allowed; the server normalizes it.
  try {
    assertSupportedFormat(parsed);
  } catch (err) {
    if (err instanceof UnsupportedFormatError) {
      diag(`✗ ${file}: ${err.message}`);
      return null;
    }
    throw err;
  }

  const { checkOfflineConfig } = await import('./lib/offline-config-check');
  const check = checkOfflineConfig(parsed);
  if (!check.ok) {
    diag(`✗ ${file}: schema validation FAILED:`);
    for (const issue of check.problems) {
      diagRaw(`  ${issue.path.join('.') || '<root>'}: ${issue.message}`);
    }
    return null;
  }

  diag(
    check.shape === 'canonical'
      ? `✓ ${file}: ${describePlaybookHeader(header)} — body validated server-side on import`
      : `✓ ${file}: schema validation passed — ${describePlaybookHeader(header)}`,
  );
  // OQ-1: unknown / deprecated fields WARN (they don't block), and the RAW
  // config — not a schema-stripped copy — is what flows to the POST body.
  if (check.advisories.length > 0) diagRaw(formatFindings(check.advisories));
  return check.body;
}

// ── Auth / HTTP ──────────────────────────────────────────────────────────────

interface Connection {
  url: string;
  /** The `x-tenant-id` sent, or null when none is (env token: server-resolved). */
  tenantId: string | null;
  tenantSource: string;
  credentialsDir: string;
  credentialsSource: string;
  hasToken: boolean;
  tokenSource: TokenSource;
  headers: Record<string, string>;
}

let extraHeadersCache: Record<string, string> | undefined;

/**
 * REVTURBINE_HTTP_HEADERS, parsed once. A malformed value is a usage error
 * whose message never contains a header value. Every value (and the env token)
 * is registered so no stderr line can print it.
 */
function extraHeaders(): Record<string, string> {
  if (extraHeadersCache) return extraHeadersCache;
  const parsed = parseExtraHeaders(process.env[HEADERS_ENV]);
  if (!parsed.ok) fail(EXIT.USAGE, parsed.error);
  registerSecrets(Object.values(parsed.headers));
  extraHeadersCache = parsed.headers;
  return parsed.headers;
}

/** Global fetch carrying the extra headers, for login/signup's own requests. */
function instanceFetch(): FetchLike {
  return withExtraHeaders(fetch as unknown as FetchLike, extraHeaders());
}

/** Build the authenticated request context for an instance URL. */
function connect(rawUrl: string, explicitTenantId?: string, diagnostic: (message: string) => void = diag): Connection {
  const url = normalizeBaseUrl(rawUrl);
  const { dir, source } = resolveConfigDir();
  const extra = extraHeaders();
  const envToken = process.env[TOKEN_ENV];
  if (envToken?.trim()) registerSecrets([envToken.trim()]);
  // Token: REVTURBINE_TOKEN > stored credential. Tenant: -t > (env token: no
  // header, the server resolves the token user's own tenant) > stored > default.
  const auth = resolveAuth({ envToken, stored: getCredential(url), explicitTenantId });
  const { tenantId, tenantSource } = auth;
  const extraNote = Object.keys(extra).length
    ? `; extra headers: ${Object.keys(extra).join(', ')} [${HEADERS_ENV}, values redacted]`
    : '';
  // Legibility (plan 86): always show which tenant + which credentials we resolved.
  if (auth.tokenSource === 'env') {
    diagnostic(`Tenant ${tenantId ?? "(the token user's own)"} (${tenantSource}); token: ${TOKEN_ENV}${extraNote}.`);
  } else {
    diagnostic(`Tenant ${tenantId ?? "(the token user's own)"} (${tenantSource}); credentials: ${dir} [${source}]${extraNote}.`);
  }
  if (source === 'global' && auth.tokenSource !== 'env') {
    // No advice to create a project-local credentials folder: it would hold the
    // login token and nothing git-ignores it (BUG-822).
    diagnostic(
      `Using the machine-wide login in ${dir}. ` +
        `If this session is for a specific customer, pass -t <tenant> on server commands so a stale login can't target the wrong tenant.`,
    );
  }
  return {
    url,
    tenantId,
    tenantSource,
    credentialsDir: dir,
    credentialsSource: source,
    hasToken: auth.token !== null,
    tokenSource: auth.tokenSource,
    headers: {
      ...extra,
      'Content-Type': 'application/json',
      ...(tenantId ? { 'x-tenant-id': tenantId } : {}),
      ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    },
  };
}

/**
 * The upload/launch tenant, honoring a Playbook file's embedded origin
 * (plan 131 TASK-10): explicit `-t` wins, an embedded `tenant_id` goes back
 * where it came from, and an embedded tenant contradicting the session with
 * no explicit choice is refused before anything is sent.
 */
function uploadTenantFor(rawUrl: string, config: unknown, explicit?: string): string | undefined {
  const embedded = (config as { tenant_id?: string })?.tenant_id;
  const cred = getCredential(normalizeBaseUrl(rawUrl));
  if (process.env[TOKEN_ENV]?.trim() || !cred?.tenant_id) {
    // Env token or no configured tenant: the session tenant is resolved
    // server-side, so there is nothing to compare against. -t wins; else an
    // embedded origin is sent (the server 403s it unless it is the token
    // user's own); else no header.
    if (!explicit && embedded) diag(`sending to the config's embedded tenant ${embedded} (pass -t to retarget).`);
    return explicit ?? embedded ?? undefined;
  }
  const target = resolveUploadTarget({
    embedded,
    explicit,
    session: cred.tenant_id,
  });
  if (!target.ok) fail(EXIT.VALIDATION, target.error);
  if (target.note) diag(target.note);
  return target.tenantId;
}

function authHint(url: string, status: number, detail?: unknown, mitigated?: string | null): void {
  if (status === 401 || status === 403) {
    const refusal = classifyRefusal(status, detail, mitigated);
    if (refusal?.challenged) {
      // A firewall or bot challenge answered before the credentials were read (BUG-1184).
      diag(`Request to ${url} ${formatRefusal(refusal)}`);
      return;
    }
    diag(
      process.env[TOKEN_ENV]?.trim()
        ? `Authentication failed for ${url} with ${TOKEN_ENV}: check the token and its tenant membership.`
        : `Authentication required for ${url}. Log in with:\n  revturbine login ${url}`,
    );
  }
}

/** Fail with the right class for a non-OK HTTP response; a 401/403 reports its body and tells a challenge from a refused key. */
function httpFail(conn: Connection, what: string, status: number, detail?: unknown, mitigated?: string | null): never {
  authHint(conn.url, status, detail, mitigated);
  fail(classFromStatus(status), `${what} failed (${status})${detail ? `: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}` : ''}`);
}

/** `httpFail` for a bare Response: reads the body of a 401/403 so the failure can report it. */
async function httpFailResponse(conn: Connection, what: string, res: Response): Promise<never> {
  if (res.status === 401 || res.status === 403) {
    const text = (await res.text().catch(() => '')).trim();
    const parsed = parseRefusalEnvelope(text);
    return httpFail(conn, what, res.status, parsed ? text : text.slice(0, 200) || undefined, res.headers.get('x-vercel-mitigated'));
  }
  return httpFail(conn, what, res.status);
}

async function request(conn: Connection, pathname: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${conn.url}${pathname}`, { headers: conn.headers, ...init });
  } catch (err) {
    if (isNetworkError(err)) fail(EXIT.NETWORK, `network failure reaching ${conn.url}: ${describeFetchFailure(err, process.env)}`);
    throw err;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function postJson(conn: Connection, pathname: string, body: unknown): Promise<{ res: Response; json: any }> {
  const res = await request(conn, pathname, { method: 'POST', body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getJson(conn: Connection, pathname: string): Promise<{ res: Response; json: any }> {
  const res = await request(conn, pathname);
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

let schemaLagWarned = false;

/** The latest published CLI version, or undefined when npm cannot be reached. */
async function latestPublishedCli(): Promise<string | undefined> {
  try {
    const registry = (process.env.REVTURBINE_REGISTRY_URL?.trim() || 'https://registry.npmjs.org').replace(/\/+$/, '');
    const response = await fetch(`${registry}/@revturbine%2fcli/latest`, {
      signal: globalThis.AbortSignal.timeout(SDK_VERSION_TIMEOUT_MS),
      credentials: 'omit', redirect: 'error',
    });
    if (!response.ok) { await response.body?.cancel(); return undefined; }
    return publishedCliVersion(await response.json());
  } catch {
    return undefined; // A failed advisory never changes the command result.
  }
}

/** Warn, at most once per run, when the server's schema stamp outruns the bundled snapshot. */
async function warnIfSchemaBehind(config: unknown): Promise<void> {
  const server = serverSchemaIsNewer(config, SCHEMA_VERSION);
  if (!server || schemaLagWarned) return;
  schemaLagWarned = true;
  const message = schemaLagMessage({ server, bundled: SCHEMA_VERSION, installed: pkgVersion, latest: await latestPublishedCli() });
  if (message) diag(message);
}

/** Download a config version's JSON; `playbookVersionId` scopes a draft/Release. */
async function downloadConfig(conn: Connection, playbookVersionId?: string, environment?: string): Promise<unknown> {
  const res = await request(conn, exportPath(playbookVersionId, environment));
  if (!res.ok && environment !== undefined) await environmentFailure(conn, 'download', res);
  if (!res.ok) await httpFailResponse(conn, 'download', res);
  const config = await res.json().catch(() => ({}));
  try { confirmDownloadEnvironment(config, environment); }
  catch { fail(EXIT.SERVER, 'Download did not confirm exactly the requested environment; no artifact was saved.'); }
  await warnIfSchemaBehind(config);
  return config;
}

/** The open draft's id, or a class-4 failure when none is open. */
async function requireOpenDraft(conn: Connection): Promise<string> {
  const { ok, status, draft } = await resolveActiveDraft(conn.url, conn.headers);
  if (!ok) httpFail(conn, 'draft lookup', status);
  if (!draft) fail(EXIT.VALIDATION, 'No open draft for this tenant — stage one with `revturbine upload <file>`.');
  return draft.id;
}

/** Resolve a version selector to its config JSON. */
async function loadVersion(conn: Connection, sel: VersionSelector): Promise<unknown> {
  switch (sel.kind) {
    case 'file':
      return loadConfig(sel.path);
    case 'live':
      return downloadConfig(conn);
    case 'release':
      return downloadConfig(conn, sel.id);
    case 'draft':
      return downloadConfig(conn, await requireOpenDraft(conn));
  }
}

/**
 * The launch gate + go-live: run the full server validation catalog against
 * the draft (blocking on `error_draft` / `error_launch`), then walk
 * submit → approve → deploy. Deploy runs compile-and-activate synchronously
 * in-request (plan 68), so success means the configuration is live.
 */
async function launchDraft(conn: Connection, playbookVersionId: string, force = false): Promise<void> {
  diag(`Launch gate: validating draft ${playbookVersionId} …`);
  const validation = await fetchValidation(conn.url, playbookVersionId, conn.headers);
  if (!validation.ok) httpFail(conn, 'validate', validation.status, validation.error);
  if (validation.findings.length > 0) diagRaw(formatFindings(validation.findings));
  if (hasBlockingFindings(validation.findings, force)) {
    fail(EXIT.VALIDATION, 'blocking findings — this draft cannot launch.');
  }
  // Name what `--force` is overriding so the bypass is never silent. Only the
  // launch-gate tier (`error_launch`) is relaxed; a structural `error_draft`
  // would have blocked above, force or not.
  const overridden = force ? validation.findings.filter((f) => f.severity === 'error_launch') : [];
  if (overridden.length > 0) {
    diag(`--force: overriding ${overridden.length} launch-gate finding(s) (error_launch).`);
  }

  diag(`Launching playbook version ${playbookVersionId} (submit → approve → deploy) …`);
  for (const step of ['submit', 'approve', 'deploy'] as const) {
    // `force` is a deploy-time precondition (409 bypass + launch gate); submit
    // and approve are plain status transitions that carry no force flag.
    const body = step === 'deploy' ? { force } : {};
    const { res, json } = await postJson(conn, `/api/playbook-versions/${playbookVersionId}/${step}`, body);
    if (!res.ok) {
      diag(`✗ ${step} failed (${res.status}). The draft is staged but NOT live.`);
      diagRaw(`  ${JSON.stringify(json)}`);
      diag(`Finish it from the UI (Drafts & Releases): playbook version ${playbookVersionId}`);
      authHint(conn.url, res.status);
      process.exit(classFromStatus(res.status));
    }
    diag(`  ✓ ${step}`);
  }
  diag('✓ Launched — the playbook version is now the live configuration.');
}

/**
 * Gate a destructive operation: proceed immediately when `--yes`, otherwise
 * prompt interactively. With no TTY and no `--yes`, refuse (scripts must opt in).
 */
async function confirmOrExit(promptText: string, yes: boolean): Promise<void> {
  if (yes) return;
  if (!process.stdin.isTTY) {
    fail(EXIT.USAGE, 'Refusing a destructive action without confirmation (no TTY). Pass --yes.');
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const answer = (await rl.question(`${promptText} [y/N] `)).trim().toLowerCase();
  rl.close();
  if (answer !== 'y' && answer !== 'yes') {
    diag('Aborted.');
    process.exit(0);
  }
}

/**
 * `init` in a directory with no package.json: offer to start a project rather
 * than refuse. Proceeds immediately with `--yes`; otherwise prompts, defaulting
 * to yes because creating a manifest in an empty directory is additive. With no
 * TTY and no `--yes` there's nobody to ask, so it refuses and names the flag.
 */
async function confirmNewProject(dir: string, yes: boolean): Promise<void> {
  if (yes) return;
  if (!process.stdin.isTTY) {
    fail(
      EXIT.USAGE,
      `No package.json in ${dir}. Re-run with --yes to start a new project here, or --dir <path> to target an existing one.`,
    );
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const answer = (await rl.question(`No package.json in ${dir}. Start a new project here? [Y/n] `)).trim().toLowerCase();
  rl.close();
  if (answer === 'n' || answer === 'no') {
    diag('Aborted — no project created.');
    process.exit(0);
  }
}

// ── Rendering ─────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = Record<string, any>;

function table(rows: string[][]): string {
  if (rows.length === 0) return '  (none)';
  const widths = rows[0].map((_, col) => Math.max(...rows.map((r) => (r[col] ?? '').length)));
  return rows.map((r) => '  ' + r.map((cell, i) => (cell ?? '').padEnd(widths[i])).join('  ')).join('\n');
}

const SHOW_KINDS = ['plans', 'entitlements', 'segments', 'placements', 'trials'] as const;
type ShowKind = (typeof SHOW_KINDS)[number];

function renderShow(kind: ShowKind, config: AnyRecord): { data: unknown; text: string } {
  const arr = (key: string): AnyRecord[] => (Array.isArray(config[key]) ? config[key] : []);
  const handleOf = (item: AnyRecord): string => item.handle ?? item.unique_handle ?? item.id ?? '';
  switch (kind) {
    case 'plans': {
      const plans = arr('plans');
      const addons = arr('addons');
      const ents = arr('entitlements');
      const data = { plans, addons, entitlements: ents };
      const text = [
        `plans (${plans.length}):`,
        table(plans.map((p) => [handleOf(p), p.name ?? '', `tier ${p.tier_position ?? '-'}`])),
        `addons (${addons.length}):`,
        table(addons.map((a) => [handleOf(a), a.name ?? ''])),
        `entitlements (${ents.length}):`,
        table(ents.map((e) => [handleOf(e), e.name ?? '', e.type ?? ''])),
      ].join('\n');
      return { data, text };
    }
    case 'entitlements': {
      const ents = arr('entitlements');
      return { data: ents, text: table(ents.map((e) => [handleOf(e), e.name ?? '', e.type ?? ''])) };
    }
    case 'segments': {
      const segs = arr('segments');
      return {
        data: segs,
        text: table(segs.map((s) => [handleOf(s), s.name ?? '', `${(s.predicates ?? []).length} predicate(s)`])),
      };
    }
    case 'placements': {
      const pls = arr('placements');
      return {
        data: pls,
        text: table(
          pls.map((p) => [p.name ?? handleOf(p), p.category ?? '', p.trigger?.type ?? '', `${(p.payloads ?? []).length} payload(s)`]),
        ),
      };
    }
    case 'trials': {
      const free = arr('free_trial_rules');
      const reverse = arr('reverse_trial_rules');
      const data = { free_trial_rules: free, reverse_trial_rules: reverse };
      const text = [
        `free_trial_rules (${free.length}):`,
        table(free.map((r) => [handleOf(r), r.name ?? ''])),
        `reverse_trial_rules (${reverse.length}):`,
        table(reverse.map((r) => [handleOf(r), r.name ?? ''])),
      ].join('\n');
      return { data, text };
    }
  }
}

// ── Commands ──────────────────────────────────────────────────────────────────

const pkgVersion =
  (createRequire(import.meta.url)('../package.json') as { version?: string }).version ?? '0.0.0';

// Appended to `revturbine --help`: command groups, copy-pasteable workflows,
// and the auth model. Mirrors the README — keep them in sync.
const HELP_AFTER = `
Command groups:
  Set up        init (alias: create)
  Auth & meta   login, logout, signup, whoami, schema, docs
  Download      download
  Check         validate, diff, show
  Stage/launch  upload, launch, discard, restore
  Inspect       status, history, preview, evaluate
  Codegen       generate types
  Analytics     analytics catalog|templates|views|view|create|preview|query
  Keys          ingest-keys create (alias: mint)|list|revoke
  Environments  environments list|create; environments price-links get|set
  Events        events track
  Customers     customer-accounts, customer-users create|list|get|link|links
  Catalog       plans, plan-variations create|list|get|link|links

Version selectors (no defaults — a command that reads a config requires one):
  <file>            a local Playbook file (positional; only \`show\` also takes --file <path>)
  --draft           the tenant's single open draft (resolved automatically)
  --live            the current live Release
  --release <id>    a specific playbook version / Release

Common workflows:
  # Add RevTurbine to an app (same routine as \`npm create revturbine@latest\`)
  revturbine init
  # Preserve an existing integration; select one skills target explicitly
  revturbine init --agent codex
  # Opt into a missing root starter; existing Playbooks are never overwritten
  revturbine init --scaffold --no-skills

  # Author, validate, and ship against the default instance (revturbine.com/app)
  revturbine login
  revturbine download --live --save ./revturbine.playbook.json
  revturbine validate ./revturbine.playbook.json
  revturbine diff ./revturbine.playbook.json --live
  revturbine launch ./revturbine.playbook.json

  # Manual review flow (stage → inspect → launch)
  revturbine upload ./revturbine.playbook.json          # stage as the open draft
  revturbine preview                       # inspect the open draft
  revturbine validate --draft              # full server catalog
  revturbine launch --draft

  # Inspect and roll back
  revturbine status
  revturbine history
  revturbine restore <playbook-version-id> --launch

  # Mint an origin-restricted browser token (shown once), then revoke it
  revturbine ingest-keys mint --origin https://app.example.com --json

  # Send analytics events with your own login (no ingest key, no browser origin)
  revturbine events track --file ./events.ndjson
  revturbine ingest-keys list
  revturbine ingest-keys revoke <ingest-key-id> --yes

  revturbine environments list
  revturbine environments create sandbox --label Sandbox
  revturbine download --live --environment sandbox --save ./sandbox.playbook.json
  revturbine environments price-links get sandbox
  revturbine environments price-links set sandbox ./price-links.json
  revturbine plans list --environment sandbox --live

Environment price-links set replaces all grouped settings immediately, without a draft
or launch. Use ingest-keys mint --environment to name the key scope. Customer account and user list/get accept --environment <handle> and verify the response scope. Named analytics reads are unavailable.
For plans and plan-variations, list and get require --environment <handle>, including
--environment production, and one Playbook selector: --live, --draft, or --release <id>.

Exit-code classes: 0 ok · 1 unexpected · 2 usage · 3 auth · 4 validation
blocked · 5 conflict/stale · 6 network · 7 server error.

Customer users are users of your application, not RevTurbine administrators.
Clerk links require --environment <handle> and --provider-instance; catalog operations
require an explicit --draft/--live/--release selector (create requires --draft).
Catalog create is never retried automatically: after an uncertain response,
list the selected draft and reconcile its handles before creating again.

Auth:
  Most commands need a token — run \`login\` first. Credentials live at
  ~/.revturbine/credentials.json (0600); the token's tenant is used by default,
  override with -t/--tenant-id. Mutating commands (discard, restore) prompt
  for confirmation unless --yes.

CI / non-interactive:
  REVTURBINE_TOKEN          bearer token; wins over the stored credential. Without
                            -t no x-tenant-id is sent (the server resolves the
                            token user's own tenant).
  REVTURBINE_HTTP_HEADERS   JSON object of extra headers for every request, e.g.
                            {"x-vercel-protection-bypass":"..."}.
  Neither the token nor any header value is ever logged or echoed.
  \`diff ... --exit-code\` exits 0 = no differences, 1 = differences, other = error
  (an unexpected error exits 70 there).
  \`whoami\` leads with absent, accepted, rejected, or unverifiable credentials;
  a configured tenant alone does not prove login. Verification and subsequent
  telemetry each time out after 3 seconds. Status reports exit 0; --json keeps
  token_present boolean and token_valid true/false/null (null = unverified).

SDK updates:
  \`--version\` and \`init\` check public npm's latest stable SDK and recommend
  a concrete version on stderr. Existing dependencies are preserved; the app
  controls saved range syntax. Registry checks time out after 3 seconds total.
  Missing SDK installs request latest. The repo-pinned CLI stays exactly pinned.

Full reference: ${DOCS_URL}
`;

const program = new Command();
const reportedRules = new Set<string>();
const structuralRuleCodes = new Set<string>(Object.values(z.ZodIssueCode));

function formatFindings(findings: ReadonlyArray<ValidationFinding>): string {
  for (const { code } of findings) {
    // A server finding may contain arbitrary text. Keep identifiers only.
    if (reportedRules.size < 64 && (structuralRuleCodes.has(code) || code === 'cli/unknown-field' || /^VAL-[A-Z]{2,12}-[0-9]{1,4}$/.test(code))) {
      reportedRules.add(code);
    }
  }
  return renderFindings(findings);
}

// Keep each run separate so simultaneous CLI processes cannot overwrite one
// another. Only Commander-declared names reach disk, even on a usage error.
const knownCommands = new Set(['unknown']);
function observeRun(command: Command, parents: string[] = []) {
  if (parents.length) knownCommands.add(parents.join(' '));
  command.hook('preSubcommand', (_parent, child) => {
    currentCommand = [...parents, child.name()].join(' ');
  });
  for (const child of command.commands) observeRun(child, [...parents, child.name()]);
}

function runHistoryDirectory(): string {
  return path.join(process.env.REVTURBINE_CONFIG_DIR || path.join(homedir(), '.revturbine'), 'recent-runs');
}

function historyNames(dir: string): string[] {
  return readdirSync(dir).filter(file => /^\d{13}-[0-9a-f-]{36}\.json$/.test(file)).sort();
}

// Treat previously written history as untrusted. Report only known commands and exit codes.
function recentCommands(): { command: string; exit_code: number }[] {
  const dir = runHistoryDirectory();
  if (!existsSync(dir)) return [];
  try {
    return historyNames(dir).slice(-5).flatMap(file => {
      try {
        const row = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
        if (!row || !knownCommands.has(row.command) || !Number.isInteger(row.exit_code) || row.exit_code < 0 || row.exit_code > 255) return [];
        return [{ command: String(row.command), exit_code: Number(row.exit_code) }];
      } catch { return []; }
    });
  } catch { return []; }
}

let currentCommand = 'unknown';
function recordRun(exitCode: number) {
  try {
    const dir = runHistoryDirectory();
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const time = new Date();
    const name = time.getTime() + '-' + randomUUID() + '.json';
    const run = { command: currentCommand, exit_code: exitCode, rule_codes: [...reportedRules], time: time.toISOString() };
    writeFileSync(path.join(dir, name), JSON.stringify(run), { mode: 0o600, flag: 'wx' });
    const files = historyNames(dir);
    for (const stale of files.slice(0, -20)) {
      try { unlinkSync(path.join(dir, stale)); } catch { /* A simultaneous run may have pruned it. */ }
    }
  } catch { /* Optional local history must not change a command's exit status. */ }
}


/** Exit status for an uncaught error; `diff --exit-code` moves it off 1. */
let unexpectedExit: number = EXIT.UNEXPECTED;

// Dogfood each successful ONLINE command as a `cli_command_executed` control-
// plane event (plan 112 TASK-6). Fires only after the action resolves (so a
// failed command that exits non-zero emits nothing); auth commands emit their
// own events, and offline runs (no --url option, or `validate <file>` without
// --draft) are skipped.
program.hook('postAction', async (_thisCommand, actionCommand) => {
  const opts = actionCommand.opts() as { url?: string; tenantId?: string; draft?: boolean };
  if (actionCommand.name() === 'validate' && !opts.draft) return;
  if (!shouldTrackCommandExecution(actionCommand.name(), Boolean(opts.url))) return;
  await trackEvent(opts.url as string, opts.tenantId, 'cli_command_executed', {
    command: actionCommand.name(),
  }, actionCommand.name() === 'whoami' ? globalThis.AbortSignal.timeout(WHOAMI_REQUEST_TIMEOUT_MS) : undefined);
});

program
  .name('revturbine')
  .description('Validate RevTurbine Playbooks and ship them through the playbook-version lifecycle (draft → Release).')
  .version(`${pkgVersion} (schema ${SCHEMA_VERSION})`, '-V, --version', 'Print CLI/schema versions and check a declared SDK against latest stable')
  // Consumed before commander parses (see the delegation block at the bottom);
  // declared here so it appears in --help and isn't rejected as unknown.
  .option(NO_LOCAL_FLAG, "Ignore the repo-pinned CLI and run this installation")
  .showHelpAfterError()
  .addHelpText('after', HELP_AFTER);

program.command('feedback <message>')
  .description('Send RevTurbine a report and get a reference.')
  .option('--reason <reason>', 'worked-around, sources-disagree, had-to-guess, unclear-error or missing-capability')
  .option('--effect <effect>', 'blocked, worked-around or slowed-down')
  .option('--about <subject>', 'Command, skill or documentation page')
  .option('--where <names>', 'File and function names only')
  .option('--sdk-status <status>', 'SDK start-up status')
  .option('--slots <unmounted,untargeted>', 'Two nonnegative counts separated by a comma')
  .option('--goal <goal>', 'What you are building')
  .option('--email <email>', 'Optional reply address')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .action(async (message: string, options: FeedbackOptions & { url: string }) => {
    const connection = connect(options.url, undefined, () => {});
    const stored = getCredential(connection.url);
    if (stored) registerSecrets([stored.token]);
    const context = {
      cli_version: pkgVersion, schema_version: SCHEMA_VERSION, sdk_version: findInstalledSdk(process.cwd()) ?? null,
      os: process.platform, agent: detectHarness(process.env).agentId, recent_commands: recentCommands(),
    };
    const send = connection.hasToken ? (body: string) => fetch(connection.url + '/api/feedback', {
      method: 'POST', headers: connection.headers, body, redirect: 'error', signal: AbortSignal.timeout(10000),
    }) : undefined;
    const { submitFeedback } = await import('./lib/feedback');
    const result = await submitFeedback(message, options, context, send, process.env.REVTURBINE_FEEDBACK === 'off');
    if (result.code === EXIT.OK) process.stdout.write(result.text + '\n');
    else diagRaw(result.text);
    process.exitCode = result.code;
  });

// ── Set up ───────────────────────────────────────────────────────────────────

/** Run a package-manager install to completion, streaming its output through. */
function runInstall(manager: string, args: string[], cwd: string): Promise<number> {
  return new Promise((resolve, reject) => {
    // `shell: true` so Windows resolves the .cmd shims for pnpm/npm/yarn. The
    // argv is built by installArgs() from a closed set of managers and package
    // specs we construct — never interpolated user input.
    const child = spawn(manager, args, { cwd, stdio: 'inherit', shell: true });
    child.on('error', reject);
    child.on('close', (code) => resolve(code ?? 1));
  });
}

function findIntegration(dir: string, root: string = dir): string | undefined {
  if (!existsSync(dir)) return undefined;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['node_modules', 'dist', 'build', 'coverage', 'target'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const reason = findIntegration(file, root);
      if (reason) return reason;
    } else if (entry.isFile() && /\.(?:[cm]?[jt]sx?|json)$/.test(entry.name) && !entry.name.endsWith('lock.json')) {
      const reason = integrationFileReason(path.relative(root, file), readFileSync(file, 'utf8'));
      if (reason) return reason;
    }
  }
  return undefined;
}

program
  .command('init')
  // `revturbine create` is a synonym for `revturbine init`, so someone who
  // reaches for the `npm create revturbine` verb gets the same scaffold from the
  // CLI directly. Same action, same flags.
  .alias('create')
  .description('Set up RevTurbine while preserving existing integrations: check the latest stable SDK, install missing packages, create a starter for a fresh integration, and install skills for one selected agent. Offers to start a new project when no package.json exists.')
  .option('-d, --dir <path>', 'Target directory (defaults to the current directory)')
  .option('-y, --yes', 'Skip prompts — create a new project non-interactively when the directory has none')
  .option('--dry-run', 'Report what would be installed without running the package manager')
  .option('--no-skills', 'Do not install the RevTurbine Agent Skills')
  .option('--scaffold', 'Create a missing root starter Playbook even when an integration exists; never overwrite a file')
  .option('--agent <id>', `Install skills for one agent (${SUPPORTED_AGENTS.join(', ')}); overrides environment detection`)
  .option('--json', 'Emit the scaffold plan as JSON')
  .action(async (opts: { dir?: string; yes?: boolean; dryRun?: boolean; skills?: boolean; scaffold?: boolean; agent?: string; json?: boolean }) => {
    if (opts.agent !== undefined && !isAgentId(opts.agent)) {
      fail(EXIT.USAGE, `unknown skills agent '${opts.agent}' — choose ${SUPPORTED_AGENTS.join(', ')}.`);
    }
    const harness = detectHarness(process.env, opts.agent !== undefined && isAgentId(opts.agent) ? opts.agent : undefined);
    const dir = path.resolve(opts.dir ?? process.cwd());
    const manifestPath = path.join(dir, 'package.json');

    let manifest: {
      name?: string;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
      packageManager?: string;
    };
    let createdProject = false;

    if (existsSync(manifestPath)) {
      try {
        manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
      } catch (err) {
        fail(EXIT.VALIDATION, `invalid JSON in ${manifestPath}: ${(err as Error).message}`);
      }
    } else {
      // No project here yet — offer to start one instead of refusing. Creating a
      // package.json in an empty directory is additive, so the prompt defaults to
      // yes (unlike the destructive-action gate, which defaults to no).
      manifest = newProjectManifest(path.basename(dir));
      createdProject = true;
      if (!opts.dryRun) {
        await confirmNewProject(dir, opts.yes === true);
        mkdirSync(dir, { recursive: true });
        writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
        diag(`✓ Created a new project (package.json — ${manifest.name})`);
      }
    }

    const manager = detectPackageManager({
      files: existsSync(dir) ? readdirSync(dir) : [],
      packageManagerField: manifest.packageManager,
      userAgent: process.env['npm_config_user_agent'],
    });
    const stack = detectStack(manifest);
    const sdkVersion = await checkSdkVersion(dir, manifest);
    const plan = planInstall({
      dependencies: manifest.dependencies,
      devDependencies: manifest.devDependencies,
      cliVersion: pkgVersion,
      sdkVersion,
    });

    diag(`✓ Detected ${manager.name} (${manager.reason})`);
    if (stack !== 'unknown') diag(`✓ Detected ${stack}`);
    for (const note of plan.skipped) diag(`• ${note}`);

    const playbookPath = path.join(dir, STARTER_PLAYBOOK_FILENAME);
    const playbookExists = existsSync(playbookPath);
    const integrationReason = playbookExists || opts.scaffold ? undefined
      : declaredSdk(manifest) ? '@revturbine/sdk already declared' : findIntegration(dir);
    const starter = planStarter({ rootExists: playbookExists, integrationReason, scaffold: opts.scaffold === true });
    if (starter === 'present') diag(`• ${STARTER_PLAYBOOK_FILENAME} already present — left as-is`);
    if (starter === 'skipped') diag(`• Skipping starter Playbook: ${integrationReason}. Use --scaffold to create a missing ${STARTER_PLAYBOOK_FILENAME}.`);

    // Skills are installed by default; --no-skills opts out. commander stores
    // `--no-skills` as `opts.skills === false`.
    const skillsArgs = opts.skills !== false && harness.agentId ? skillsAddArgs(harness.agentId) : null;
    if (opts.skills !== false && !harness.agentId) {
      diag(`• Skipping Agent Skills: no supported agent detected. Choose a target, for example: revturbine init --agent codex (${SUPPORTED_AGENTS.join(', ')}).`);
    }

    if (opts.json) {
      emit(
        {
          dir,
          project: createdProject ? 'created' : 'existing',
          manager: manager.name,
          stack,
          install: plan.install,
          skipped: plan.skipped,
          playbook: starter === 'create' ? STARTER_PLAYBOOK_FILENAME : starter,
          skills: skillsArgs ? SKILLS_SOURCE : 'skipped',
          skills_agent: skillsArgs ? harness.agentId : null,
        },
        true,
      );
    }

    if (opts.dryRun) {
      if (createdProject) diag(`would create: package.json (new project — ${manifest.name})`);
      for (const step of plan.install) {
        diag(`would run: ${manager.name} ${installArgs(manager.name, step).join(' ')}`);
      }
      if (starter === 'create') diag(`would write: ${STARTER_PLAYBOOK_FILENAME}`);
      if (skillsArgs) diag(`would run: npx ${skillsArgs.join(' ')}`);
      if (plan.install.length === 0 && starter !== 'create' && !skillsArgs) diag('✓ No setup changes planned.');
      return;
    }

    for (const step of plan.install) {
      const args = installArgs(manager.name, step);
      diag(`${manager.name} ${args.join(' ')}`);
      let code: number;
      try {
        code = await runInstall(manager.name, args, dir);
      } catch (err) {
        fail(EXIT.UNEXPECTED, `could not run ${manager.name}: ${(err as Error).message}`);
      }
      if (code !== 0) fail(EXIT.UNEXPECTED, `${manager.name} ${args.join(' ')} failed (exit ${code}).`);
    }
    if (plan.install.length > 0) {
      diag(`✓ Installed the RevTurbine SDK and CLI (CLI pinned to ${pkgVersion})`);
    }

    const playbookAdded = starter === 'create';
    if (playbookAdded) {
      // REQ-7: validate in-process, before writing — never leave a config on
      // disk that `revturbine validate` would immediately reject.
      const { STARTER_PLAYBOOK, validatePlaybook } = await import('./lib/starter-playbook');
      const check = validatePlaybook(STARTER_PLAYBOOK);
      if (!check.ok) {
        fail(
          EXIT.VALIDATION,
          `the bundled starter Playbook failed validation against schema ${SCHEMA_VERSION} — this is a CLI bug, please report it.`,
        );
      }
      writeFileSync(playbookPath, `${JSON.stringify(STARTER_PLAYBOOK, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
      diag(`✓ Added a starter playbook (${STARTER_PLAYBOOK_FILENAME} — local mode, no account needed)`);
    }

    // Agent Skills — delegated to `npx skills` (plan 142 REQ-8). A skills
    // failure MUST NOT fail generation (REQ-9): the SDK/CLI/playbook are already
    // in place, so a missing skills install degrades to a printed manual command.
    let skillsOutcome: SkillsOutcome = skillsArgs ? 'installed' : opts.skills === false ? 'skipped' : 'unknown';
    if (skillsArgs) {
      diag('Installing the RevTurbine Agent Skills (npx skills)…');
      const args = skillsArgs;
      let code: number;
      try {
        code = await runInstall('npx', args, dir);
      } catch {
        code = 1;
      }
      if (code === 0) {
        diag('✓ Installed the RevTurbine Agent Skills (some write app code — review before running them)');
      } else {
        skillsOutcome = 'failed';
        diag('⚠ Could not install the Agent Skills automatically. Add them by hand:');
        diag(`    npx ${args.join(' ')}`);
      }
    } else if (opts.skills === false) {
      diag('• Skipping the Agent Skills (--no-skills)');
    }

    // The last words: the harness-native entry point (plan 142 REQ-12, resolves
    // installable-skills §12.1). Suppressed under --json so machine output stays
    // a single object.
    if (!opts.json) {
      const lines = finalOutputLines({
        managerLabel: manager.name,
        installedSdkAndCli: plan.install.length > 0,
        cliVersion: pkgVersion,
        playbookAdded,
        skills: skillsOutcome,
        harness,
        projectDir: dir,
      });
      process.stdout.write(`${lines.join('\n')}\n`);
    }
  });

// ── Auth & meta ──────────────────────────────────────────────────────────────

program
  .command('login')
  .description('Authorize this machine via the browser (device flow) and store a token for the instance (default: the production instance).')
  .argument('[url]', `RevTurbine instance URL (default: ${DEFAULT_URL})`)
  .action(async (url: string | undefined) => {
    try {
      const base = normalizeBaseUrl(url ?? DEFAULT_URL);
      await deviceLogin(base, console.log, instanceFetch());
      await trackEvent(base, undefined, 'cli_signed_in');
    } catch (err) {
      fail(EXIT.AUTH, `Login failed: ${describeFetchFailure(err, process.env)}`);
    }
  });

/** Prompt for one line of input. */
async function promptLine(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

/** Prompt for a secret, masking the echoed characters. */
function promptHidden(question: string): Promise<string> {
  const { stdin, stderr } = process;
  // No TTY (piped/CI) -> fall back to a normal line read; there's no terminal
  // echo to mask anyway, and scripts should prefer the --password flag.
  if (!stdin.isTTY) return promptLine(question);

  return new Promise<string>((resolve) => {
    stderr.write(question);
    const wasRaw = stdin.isRaw;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let input = '';
    const cleanup = () => {
      stdin.removeListener('data', onData);
      stdin.setRawMode(wasRaw);
      stdin.pause();
    };
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        const code = ch.charCodeAt(0);
        if (code === 13 || code === 10 || code === 4) {
          // Enter (CR/LF) or Ctrl-D (EOT) -> submit
          cleanup();
          stderr.write('\n');
          resolve(input.trim());
          return;
        }
        if (code === 3) {
          // Ctrl-C (ETX) -> abort the way the shell would
          cleanup();
          stderr.write('\n');
          process.exit(130);
        }
        if (code === 127 || code === 8) {
          // Backspace / Delete -> erase one masked char
          if (input.length > 0) {
            input = input.slice(0, -1);
            stderr.write('\b \b');
          }
          continue;
        }
        input += ch;
        stderr.write('*');
      }
    };
    stdin.on('data', onData);
  });
}

program
  .command('signup')
  .description('Create a RevTurbine operator login (email + password + emailed verification code).')
  .argument('[url]', `RevTurbine instance URL (default: ${DEFAULT_URL})`)
  .option('--name <name>', 'Full name (prompted if omitted)')
  .option('--email <email>', 'Email address (prompted if omitted)')
  .option('--password <password>', 'Password, min 8 chars (prompted hidden if omitted)')
  .action(async (url: string | undefined, opts: { name?: string; email?: string; password?: string }) => {
    const baseUrl = normalizeBaseUrl(url ?? DEFAULT_URL);
    try {
      const name = opts.name ?? (await promptLine('Name: '));
      const email = opts.email ?? (await promptLine('Email: '));
      const password = opts.password ?? (await promptHidden('Password: '));
      if (!name || !email || password.length < 8) {
        fail(EXIT.USAGE, 'Name, email, and a password of at least 8 characters are required.');
      }
      const result = await signup({
        baseUrl,
        name,
        email,
        password,
        promptOtp: (attempt) =>
          promptLine(attempt > 1 ? 'Verification code (try again): ' : 'Verification code: '),
        fetchImpl: instanceFetch(),
      });
      if (result.status === 'awaiting_invitation') process.exit(0);
      await trackEvent(baseUrl, undefined, 'cli_signed_up');
    } catch (err) {
      fail(EXIT.AUTH, `Signup failed: ${(err as Error).message}`);
    }
  });

program
  .command('logout')
  .description('Remove the stored token for <url>.')
  .argument('[url]', `RevTurbine instance URL (default: ${DEFAULT_URL})`)
  .action((url: string | undefined) => {
    const normalized = normalizeBaseUrl(url ?? DEFAULT_URL);
    const removed = removeCredential(normalized);
    diag(removed ? `Logged out of ${normalized}.` : `No stored credential for ${normalized}.`);
  });

program
  .command('whoami')
  .description('Show authentication state first (absent, accepted, rejected, or unverifiable), then instance, tenant, and credentials source.')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--json', 'Machine-readable output')
  .action(async (opts: { url: string; tenantId?: string; json?: boolean }) => {
    // Keep configuration diagnostics after the authentication result, even when
    // stdout and stderr are displayed together in a terminal.
    const diagnostics: string[] = [];
    const conn = connect(opts.url, opts.tenantId, (message) => diagnostics.push(message));
    let probeStatus: number | null = null;
    let refusal: Refusal | null = null;
    if (conn.hasToken) {
      probeStatus = await fetch(`${conn.url}/api/optimization/drafts`, {
        headers: conn.headers,
        signal: globalThis.AbortSignal.timeout(WHOAMI_REQUEST_TIMEOUT_MS),
        // A redirected login page returning 200 is not proof of authentication.
        redirect: 'manual',
      }).then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          // The body says whether a key was refused or a challenge answered first (BUG-1184).
          const text = await response.text().catch(() => '');
          refusal = classifyRefusal(response.status, text, response.headers.get('x-vercel-mitigated'));
        } else {
          await response.body?.cancel();
        }
        return response.status;
      }).catch(() => null);
    }
    const tokenValid = classifyToken(conn.hasToken, probeStatus, (refusal as Refusal | null)?.challenged === true);
    const data = {
      instance: conn.url,
      tenant: conn.tenantId,
      tenant_source: conn.tenantSource,
      credentials_dir: conn.credentialsDir,
      credentials_source: conn.credentialsSource,
      token_present: conn.hasToken,
      token_valid: tokenValid,
      // Only a 401/403 adds fields, so the accepted and unavailable contracts stay unchanged.
      ...(refusal
        ? { probe_status: (refusal as Refusal).status, probe_challenged: (refusal as Refusal).challenged, probe_body: (refusal as Refusal).detail }
        : {}),
    };
    emit(
      data,
      Boolean(opts.json),
      [
        formatAuthentication(conn.hasToken, tokenValid, refusal),
        `instance:    ${data.instance}`,
        `tenant:      ${data.tenant ?? "(the token user's own)"} (${data.tenant_source})`,
        conn.tokenSource === 'env'
          ? `credentials: ${TOKEN_ENV} (env; stored credentials ignored)`
          : `credentials: ${data.credentials_dir} [${data.credentials_source}]`,
      ].join('\n'),
    );
    for (const message of diagnostics) diag(message);
  });

program
  .command('schema')
  .description('Emit the bundled RevTurbineConfig JSON schema for an agent to author against.')
  .option('--json', 'Accepted for symmetry; output is always JSON')
  .action(async () => {
    try {
      const { RevTurbineConfigSchema } = await import('./schema/exported-config.snapshot.mjs');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const jsonSchema = (z as any).toJSONSchema(RevTurbineConfigSchema, { unrepresentable: 'any' });
      emit({ schema_version: SCHEMA_VERSION, schema: jsonSchema }, true);
    } catch (err) {
      fail(EXIT.UNEXPECTED, `could not render the bundled schema (${SCHEMA_VERSION}): ${(err as Error).message}`);
    }
  });

program
  .command('docs')
  .description('Print the canonical documentation URL (and open it in a browser when interactive).')
  .action(() => {
    process.stdout.write(`${DOCS_URL}\n`);
    if (process.stdout.isTTY) {
      const [cmd, args]: [string, string[]] =
        process.platform === 'win32'
          ? ['cmd', ['/c', 'start', '', DOCS_URL]]
          : process.platform === 'darwin'
            ? ['open', [DOCS_URL]]
            : ['xdg-open', [DOCS_URL]];
      try {
        spawn(cmd, args, { stdio: 'ignore', detached: true }).unref();
      } catch {
        // best-effort only
      }
    }
  });

// ── Download ─────────────────────────────────────────────────────────────────

program
  .command('download')
  .description('Fetch a config version; optionally include named environment price settings. Requires --live, --draft, or --release <id>.')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--draft', "The tenant's open draft (rendered on demand)")
  .option('--live', 'The current live Release')
  .option('--release <id>', 'A specific playbook version / Release')
  .option('--save <file>', 'Write to <file> instead of stdout')
  .option('--environment <name>', 'Include this environment’s price settings; confirm scope before saving')
  .action(
    async (opts: {
      url: string;
      tenantId?: string;
      draft?: boolean;
      live?: boolean;
      release?: string;
      save?: string;
      environment?: string;
    }) => {
      const [sel] = requireSelectors(opts, [], { count: 1, allowed: ['draft', 'live', 'release'], command: 'download' });
      const conn = connect(opts.url, opts.tenantId);
      const playbookVersionId =
        sel.kind === 'release' ? sel.id : sel.kind === 'draft' ? await requireOpenDraft(conn) : undefined;

      const config = await downloadConfig(conn, playbookVersionId, opts.environment);
      diag(`Downloaded: ${describePlaybookHeader(readPlaybookHeader(config))}`);
      const out = `${JSON.stringify(config, null, 2)}\n`;
      if (opts.save) {
        const file = path.resolve(opts.save);
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, out);
        diag(`✓ Wrote ${file}`);
      } else {
        process.stdout.write(out);
      }
    },
  );

// ── Check ────────────────────────────────────────────────────────────────────

program
  .command('validate')
  .description('Validate a Playbook file offline (schema), or the open draft against the full server catalog (--draft).')
  .argument('[file...]', 'Path(s) to a Playbook file (offline mode)')
  .option('--draft', 'Validate the open draft server-side (full catalog)')
  .option('-u, --url <url>', 'RevTurbine instance URL (used with --draft)', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .action(async (files: string[], opts: { draft?: boolean; url: string; tenantId?: string }) => {
    if (opts.draft && files.length > 0) fail(EXIT.USAGE, 'validate takes either <file> or --draft, not both.');
    if (!opts.draft && files.length === 0) {
      throw new SelectorError('STATE_REQUIRED — validate needs a version: <file> (offline) or --draft (server catalog).');
    }

    if (!opts.draft) {
      // Fully offline (plan 131 TASK-8): the structural tier (Zod →
      // error_draft findings) plus the vendored shared semantic engine —
      // the file-computable subset of the same catalog the server runs.
      // `validate --draft` remains the authoritative full-catalog check.
      const { schemaForConfig } = await import('./lib/offline-schema');
      const { evaluate: evaluateOffline } = await import('./schema/validators.snapshot.mjs');
      const { offlineAdvisories } = await import('./lib/offline-config-check');
      let blockedFiles = 0;
      for (const file of files) {
        const raw = loadConfig(file);
        // Shape-aware: a canonical Playbook is not described by the legacy
        // schema, so validating one against it reported "version is required".
        const { schema: fileSchema, shape } = schemaForConfig(raw);
        const parsed = fileSchema.safeParse(raw);
        // Semantic rules require a structurally parsed graph. On parse failure,
        // pass only the original errors through the shared structural adapter;
        // malformed collections or rows must never reach semantic rules.
        const findings = evaluateOffline((parsed.success ? parsed.data : {}) as Record<string, unknown>, {
          structuralErrors: parsed.success ? undefined : parsed.error,
        });
        // plan 147 TASK-10 (OQ-1): also warn — never block — on unknown
        // top-level fields and deprecated fields. These are `warning` findings,
        // so they render alongside the catalog findings but leave the exit code
        // at 0 unless a real structural/semantic rule blocks.
        const allFindings: ValidationFinding[] = [
          ...(findings as unknown as ValidationFinding[]),
          ...offlineAdvisories(raw),
        ];
        diag(`Validation for ${file} (offline, ${shape} shape, schema ${SCHEMA_VERSION}):`);
        process.stdout.write(`${formatFindings(allFindings)}\n`);
        if (hasBlockingFindings(allFindings)) blockedFiles += 1;
      }
      if (files.length > 1) diag(`${files.length - blockedFiles}/${files.length} passed.`);
      if (blockedFiles > 0) {
        fail(EXIT.VALIDATION, `${blockedFiles} file(s) have blocking findings.`);
      }
      process.exit(0);
    }

    const conn = connect(opts.url, opts.tenantId);
    const playbookVersionId = await requireOpenDraft(conn);
    const result = await fetchValidation(conn.url, playbookVersionId, conn.headers);
    if (!result.ok) httpFail(conn, 'validate', result.status, result.error);

    diag(`Validation for the open draft (${playbookVersionId}):`);
    process.stdout.write(`${formatFindings(result.findings)}\n`);

    if (hasBlockingFindings(result.findings)) {
      const blocking = result.findings.filter((f) => f.severity === 'error_draft' || f.severity === 'error_launch');
      fail(EXIT.VALIDATION, `${blocking.length} blocking finding(s) — this draft cannot launch.`);
    }
    diag('✓ No blocking findings.');
  });

program
  .command('diff')
  .description('Compare two config versions (first → second; a file vs --draft/--live/--release previews the launch — the server side is the base). Dry-run, no writes.')
  .argument('[file...]', 'Local Playbook file path(s)')
  .option('--draft', "The tenant's open draft")
  .option('--live', 'The current live Release')
  .option('--release <id>', 'A specific playbook version / Release')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--exit-code', 'Exit 0 when there are no differences, 1 when there are (any other code is an error); for CI no-op detection')
  .action(async (files: string[], opts: { draft?: boolean; live?: boolean; release?: string; url: string; tenantId?: string; exitCode?: boolean }) => {
    // Set before anything can throw, so an unexpected error never exits 1 (= "differences").
    if (opts.exitCode) unexpectedExit = DIFF_EXIT.UNEXPECTED;
    const sels = requireSelectors(opts, files, { count: 2, allowed: ['file', 'draft', 'live', 'release'], command: 'diff' });
    // Launch-preview polarity (plan 171 TASK-11): a file vs a server-side
    // version diffs FROM the server state TO the file, so +/− read as
    // "created/pruned on launch" — see orderDiffSelectors.
    const ordered = orderDiffSelectors(sels);
    const needsServer = ordered.some((s) => s.kind !== 'file');
    const conn = needsServer ? connect(opts.url, opts.tenantId) : (null as unknown as Connection);
    const [a, b] = await Promise.all(ordered.map((s) => loadVersion(conn, s)));
    diag(`Diff (${ordered.map((s) => (s.kind === 'file' ? s.path : s.kind === 'release' ? `--release ${s.id}` : `--${s.kind}`)).join(' → ')}):`);
    const diff = diffExportedConfig(a, b);
    process.stdout.write(`${formatDiff(diff)}\n`);
    // Warn in full (DEC-1182): when the draft is a side of the diff, list what
    // the importer defaulted, dropped or rewrote in it. Best effort, so a
    // failed lookup never changes the diff result or its exit code.
    if (ordered.some((s) => s.kind === 'draft')) {
      try {
        const draftId = await requireOpenDraft(conn);
        const changes = await getJson(conn, `/api/optimization/drafts/${draftId}/changes`);
        const notes = changes.res.ok ? readNotes(changes.json) : [];
        if (notes.length > 0) diagRaw(`Import notes (${notes.length}) — what the importer defaulted, dropped or rewrote in the draft:\n${formatNotes(notes)}`);
      } catch {
        // advisory only
      }
    }
    if (opts.exitCode) process.exitCode = diffExitCode(diff);
  });

program
  .command('show')
  .description(`Render a summary view of a config version. <kind> ∈ ${SHOW_KINDS.join(' | ')}.`)
  .argument('<kind>', `One of: ${SHOW_KINDS.join(', ')}`)
  .option('--file <path>', 'A local Playbook file')
  .option('--draft', "The tenant's open draft")
  .option('--live', 'The current live Release')
  .option('--release <id>', 'A specific playbook version / Release')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--json', 'Machine-readable output')
  .action(
    async (
      kind: string,
      opts: { file?: string; draft?: boolean; live?: boolean; release?: string; url: string; tenantId?: string; json?: boolean },
    ) => {
      if (!SHOW_KINDS.includes(kind as ShowKind)) {
        fail(EXIT.USAGE, `unknown kind '${kind}' — use one of: ${SHOW_KINDS.join(', ')}.`);
      }
      const [sel] = requireSelectors(opts, [], { count: 1, allowed: ['file', 'draft', 'live', 'release'], command: 'show' });
      const needsServer = sel.kind !== 'file';
      const conn = needsServer ? connect(opts.url, opts.tenantId) : (null as unknown as Connection);
      const config = (await loadVersion(conn, sel)) as AnyRecord;
      const { data, text } = renderShow(kind as ShowKind, config);
      emit(data, Boolean(opts.json), text);
    },
  );

// ── Stage & launch ───────────────────────────────────────────────────────────

// Convergent-import controls (plan 155). Import is convergent by default (the
// file is the desired state): entities absent from it are removed, guarded
// against emptying / >50%-deleting a populated type. `--prune` confirms such a
// mass deletion; `--no-prune` keeps the old additive behavior. `opts.prune` is
// `undefined` with neither flag (guarded default), `true` for `--prune`,
// `false` for `--no-prune`. See `pruneQuery` in ./lib/prune.
const PRUNE_OPTION = ['--prune', 'Confirm a convergent delete past the mass-deletion guard (removes entities absent from the file)'] as const;
const NO_PRUNE_OPTION = ['--no-prune', 'Additive import — keep entities that are absent from the file (disables convergent delete)'] as const;

program
  .command('upload')
  .description('Stage a Playbook file as the open draft (POST /api/config/import). A 409 names the edits or the in-flight version; --dry-run prints the plan; --report writes it as JSON.')
  .argument('<config>', 'Path to a Playbook file')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option(...PRUNE_OPTION)
  .option(...NO_PRUNE_OPTION)
  .option('--dry-run', 'Print the plan (create / update / remove / conflict / no change) without writing; exit 0 when it has no conflicts, 1 when it has')
  .option('--report <path>', 'Write the result as JSON ({ outcome, plan, rejected, warnings }) to <path>; the exit code is unchanged')
  .action(async (configFile: string, opts: { url: string; tenantId?: string; prune?: boolean; dryRun?: boolean; report?: string }) => {
    // Set before anything can throw, so an unexpected error never exits 1 (= "conflicts").
    if (opts.dryRun) unexpectedExit = DRY_RUN_EXIT.UNEXPECTED;
    const writeReport = (report: UploadReport): void => {
      if (!opts.report) return;
      const file = path.resolve(opts.report);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, serializeReport(report));
      diag(`✓ Wrote report ${file}`);
    };

    const config = await verifyConfig(configFile);
    if (config === null) {
      writeReport(reportForOfflineFailure());
      fail(EXIT.VALIDATION, `Fix the issues above in ${configFile}, then re-run.`);
    }

    const conn = connect(opts.url, uploadTenantFor(opts.url, config, opts.tenantId));
    diag(`${opts.dryRun ? 'Planning' : 'Staging'} ${configFile} ${opts.dryRun ? '(dry run, nothing is written) ' : 'as the open draft '}(${conn.url}/api/config/import) …`);
    const prune = pruneQuery(opts.prune);
    const query = opts.dryRun ? `${prune}${prune ? '&' : '?'}dryRun=true` : prune;
    const { res, json } = await postJson(conn, `/api/config/import${query}`, config);
    if (!res.ok) {
      writeReport(reportForRefusal(res.status, json));
      if (res.status === 401 || res.status === 403) {
        httpFail(conn, 'upload', res.status, json, res.headers.get('x-vercel-mitigated'));
      }
      // A 409 is one of two refusals the server explains in full: edits made
      // since the last upload, or an in-flight version beyond draft.
      const refusal = res.status === 409 ? classifyUploadRefusal(json) : ({ kind: 'other' } as const);
      if (refusal.kind !== 'other') {
        diagRaw(formatRefusal409(refusal));
        if (!opts.dryRun) {
          // Nothing is lost by a dry run, so only a real refusal offers the backup.
          const rl = process.stdin.isTTY ? createInterface({ input: process.stdin, output: process.stderr }) : undefined;
          try {
            await offerBackup(
              {
                interactive: rl !== undefined,
                ask: (question) => (rl ? rl.question(question) : Promise.resolve('')),
                fetchDraft: async (versionId) => downloadConfig(conn, versionId ?? (await requireOpenDraft(conn))),
                write: (file, content) => {
                  const target = path.resolve(file);
                  mkdirSync(path.dirname(target), { recursive: true });
                  writeFileSync(target, content);
                  return target;
                },
                log: diag,
              },
              refusal,
            );
          } finally {
            rl?.close();
          }
        }
        if (opts.dryRun && refusal.kind === 'conflicts') fail(DRY_RUN_EXIT.CONFLICTS, 'dry run found conflicts — nothing was written.');
        fail(EXIT.CONFLICT, 'upload refused (409) — nothing was written.');
      }
      if (json && typeof json === 'object' && json.stage) {
        diagRaw(`  stage:  ${json.stage}`);
        diagRaw(`  detail: ${JSON.stringify(json.detail)}`);
      } else {
        diagRaw(`  ${JSON.stringify(json)}`);
      }
      if (Array.isArray(json?.findings) && json.findings.length > 0) diagRaw(formatFindings(json.findings));
      httpFail(conn, 'upload', res.status);
    }

    if (opts.dryRun && json && typeof json === 'object' && json.ok === false) {
      // A dry-run schema failure answers 200 {ok:false, dryRun:true, issues}: a refusal, not a plan.
      writeReport(reportForRefusal(res.status, json));
      diag('✗ Dry run found problems — nothing was written.');
      const issues = Array.isArray(json.issues) ? json.issues : [];
      for (const issue of issues) {
        const msg = issue && typeof issue === 'object' && typeof (issue as AnyRecord).message === 'string'
          ? `${Array.isArray((issue as AnyRecord).path) ? `${((issue as AnyRecord).path as unknown[]).join('.')}: ` : ''}${(issue as AnyRecord).message}`
          : JSON.stringify(issue);
        diagRaw(`  ${msg}`);
      }
      if (issues.length === 0) diagRaw(`  ${JSON.stringify(json)}`);
      fail(EXIT.VALIDATION, 'dry run was rejected by the server — nothing was written.');
    }

    writeReport(reportForSuccess(json, Boolean(opts.dryRun)));
    const plan = readPlan(json);
    const notes = readNotes(json);
    const findings = (Array.isArray(json?.findings) ? json.findings : []) as ValidationFinding[];
    if (opts.dryRun) {
      diag('✓ Dry run — nothing was written.');
      // The plan is the command's result, so it goes to stdout.
      process.stdout.write(`${plan ? formatPlan(plan) : 'The server returned no plan.'}\n`);
      if (findings.length > 0) diagRaw(formatFindings(findings));
      if (notes.length > 0) diagRaw(formatNotes(notes));
      if (conflictCount(plan) > 0) fail(DRY_RUN_EXIT.CONFLICTS, `dry run found ${conflictCount(plan)} conflict(s) — nothing was written.`);
      return;
    }

    const playbookVersionId = json?.playbook_version_id as string | undefined;
    diag(`✓ Staged ${configFile} as the open draft (${res.status})`);
    diagRaw(`  imported: ${JSON.stringify(json.imported ?? {})}`);
    if (playbookVersionId) diagRaw(`  playbook_version_id: ${playbookVersionId}`);
    if (plan) diagRaw(formatPlan(plan));
    if (findings.length > 0) diagRaw(formatFindings(findings));
    if (notes.length > 0) diagRaw(formatNotes(notes));
    diag('Launch it with `revturbine launch --draft`, or from the UI (Drafts & Releases).');
  });

program
  .command('launch')
  .description('Take a config live as a new Release: validate (launch gate), then submit → approve → deploy. Synchronous.')
  .argument('[file]', 'Playbook file to upload and launch directly')
  .option('--draft', 'Launch the already-open draft')
  .option('--force', 'Launch past incomplete-but-valid findings (error_launch); structural errors (error_draft) still block')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option(...PRUNE_OPTION)
  .option(...NO_PRUNE_OPTION)
  .option('--yes', 'Accepted for parity with discard/restore; launch has no confirmation prompt')
  .action(async (file: string | undefined, opts: { draft?: boolean; force?: boolean; url: string; tenantId?: string; yes?: boolean; prune?: boolean }) => {
    const [sel] = requireSelectors(opts, file ? [file] : [], { count: 1, allowed: ['file', 'draft'], command: 'launch' });

    let conn: Connection;
    let playbookVersionId: string;
    if (sel.kind === 'file') {
      const config = await verifyConfig(sel.path);
      if (config === null) fail(EXIT.VALIDATION, `Fix the issues above in ${sel.path}, then re-run.`);
      conn = connect(opts.url, uploadTenantFor(opts.url, config, opts.tenantId));
      diag(`Staging ${sel.path} as the open draft …`);
      const { res, json } = await postJson(conn, `/api/config/import${pruneQuery(opts.prune)}`, config);
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          httpFail(conn, 'upload', res.status, json, res.headers.get('x-vercel-mitigated'));
        }
        diagRaw(`  ${JSON.stringify(json)}`);
        httpFail(conn, 'upload', res.status);
      }
      playbookVersionId = json?.playbook_version_id as string;
      if (!playbookVersionId) fail(EXIT.SERVER, 'No playbook_version_id returned by the import — cannot launch.');
      diag(`✓ Staged (${playbookVersionId})`);
    } else {
      conn = connect(opts.url, opts.tenantId);
      playbookVersionId = await requireOpenDraft(conn);
    }
    await launchDraft(conn, playbookVersionId, !!opts.force);
  });

program
  .command('discard')
  .description('Discard (archive) the open draft so a fresh one can start.')
  .argument('[playbook-version-id]', 'A specific draft id (default: the open draft)')
  .option('--draft', 'The open draft (explicit form of the default)')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--yes', 'Skip the confirmation prompt')
  .action(async (id: string | undefined, opts: { draft?: boolean; url: string; tenantId?: string; yes?: boolean }) => {
    const conn = connect(opts.url, opts.tenantId);
    // The open draft's status is on the same lookup the default id comes from; an
    // explicit id for another version has no status here, so the prompt omits it.
    const active = await resolveActiveDraft(conn.url, conn.headers);
    if (!active.ok) httpFail(conn, 'draft lookup', active.status);
    const playbookVersionId = id ?? active.draft?.id ?? (await requireOpenDraft(conn));
    const status = active.draft?.id === playbookVersionId ? active.draft.status : undefined;
    await confirmOrExit(discardPrompt({ id: playbookVersionId, url: conn.url, status }), !!opts.yes);
    const { res, json } = await postJson(conn, `/api/playbook-versions/${playbookVersionId}/archive`, {});
    if (!res.ok) httpFail(conn, 'discard', res.status, json);
    diag(`✓ Discarded draft ${playbookVersionId}.`);
  });

program
  .command('restore')
  .description('Stage a draft that restores a past release (from its frozen snapshot); `--launch` takes it live. Halts if a draft is already open.')
  .argument('<playbook-version-id>', 'The deployed playbook version to restore (see `history`)')
  .option('--launch', 'Launch the restoring draft immediately (gate + submit → approve → deploy)')
  .option('--force', 'With --launch, launch past incomplete-but-valid findings (error_launch); error_draft still blocks')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--yes', 'Skip the confirmation prompt')
  .action(async (playbookVersionId: string, opts: { launch?: boolean; force?: boolean; url: string; tenantId?: string; yes?: boolean }) => {
    const conn = connect(opts.url, opts.tenantId);
    await confirmOrExit(
      `Restore playbook version ${playbookVersionId} on ${conn.url}?${opts.launch ? ' --launch will take it LIVE.' : ' (stages a draft; launch separately)'}`,
      !!opts.yes,
    );
    const { res, json } = await postJson(conn, `/api/playbook-versions/${playbookVersionId}/rollback`, {});
    if (!res.ok) httpFail(conn, 'restore', res.status, json);
    const reverting = (json?.item?.id ?? json?.playbook_version_id) as string | undefined;
    diag(`✓ Staged a restoring draft from ${playbookVersionId}${reverting ? ` (${reverting})` : ''}.`);
    if (!opts.launch) {
      diag('Launch it with `revturbine launch --draft`, or discard it with `revturbine discard --yes`.');
      return;
    }
    if (!reverting) fail(EXIT.SERVER, 'No reverting draft id returned — cannot launch.');
    await launchDraft(conn, reverting, !!opts.force);
  });

// ── Inspect ──────────────────────────────────────────────────────────────────

program
  .command('status')
  .description('The current live Release and the open draft, side by side.')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--json', 'Machine-readable output')
  .action(async (opts: { url: string; tenantId?: string; json?: boolean }) => {
    const conn = connect(opts.url, opts.tenantId);
    const drafts = await getJson(conn, '/api/optimization/drafts');
    if (!drafts.res.ok) httpFail(conn, 'draft lookup', drafts.res.status);
    const releases = await getJson(conn, '/api/optimization/releases');
    const items: AnyRecord[] = releases.res.ok && Array.isArray(releases.json?.items) ? releases.json.items : [];
    const live = items.find((r) => r.status === 'live') ?? items[0] ?? null;
    const draft: AnyRecord | null = drafts.json?.active ?? null;
    const parked: AnyRecord[] = Array.isArray(drafts.json?.parked) ? drafts.json.parked : [];

    const data = { live, draft, parked };
    const liveLine = live
      ? `v${live.version ?? '?'} "${live.playbook_version_name ?? live.name ?? ''}" (${live.playbook_version_id ?? live.id}) released ${live.released_at ?? '?'}`
      : '(none)';
    const draftLine = draft ? `"${draft.name ?? ''}" (${draft.id}) status ${draft.status ?? 'draft'}` : '(none)';
    emit(
      data,
      Boolean(opts.json),
      [
        `Live release: ${liveLine}`,
        `Open draft:   ${draftLine}`,
        `Parked:       ${parked.length === 0 ? '(none)' : `${parked.length} draft(s)`}`,
      ].join('\n'),
    );
  });

program
  .command('history')
  .description('The Release Version Log: recent Releases, newest first.')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--json', 'Machine-readable output')
  .action(async (opts: { url: string; tenantId?: string; json?: boolean }) => {
    const conn = connect(opts.url, opts.tenantId);
    const { res, json } = await getJson(conn, '/api/optimization/releases');
    if (!res.ok) await httpFailResponse(conn, 'history', res);
    const items: AnyRecord[] = Array.isArray(json?.items) ? json.items : [];
    emit(
      items,
      Boolean(opts.json),
      table(
        items.map((r) => [
          `v${r.version ?? '?'}`,
          r.status ?? '',
          (r.released_at ?? '').slice(0, 19),
          r.playbook_version_name ?? r.name ?? '',
          r.playbook_version_id ?? r.id ?? '',
        ]),
      ),
    );
  });

program
  .command('preview')
  .description("The open draft's Runtime Impact summary (objects affected, billing impact) + field-level changes + import notes.")
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--json', 'Machine-readable output')
  .action(async (opts: { url: string; tenantId?: string; json?: boolean }) => {
    const conn = connect(opts.url, opts.tenantId);
    const playbookVersionId = await requireOpenDraft(conn);
    const { res, json } = await getJson(conn, `/api/optimization/drafts/${playbookVersionId}/changes`);
    if (!res.ok) httpFail(conn, 'preview', res.status, json);
    const impact = (json?.impact ?? {}) as { byCategory?: Array<{ label: string; count: number }>; billing?: { objects?: string[] } };
    const changes = (Array.isArray(json?.changes) ? json.changes : []) as Array<AnyRecord>;
    const notes = readNotes(json);
    const data = { playbook_version_id: playbookVersionId, impact, changes, import_notes: notes };
    const billingObjects = impact.billing?.objects ?? [];
    const text = [
      `Runtime impact (draft ${playbookVersionId}):`,
      table((impact.byCategory ?? []).map((c) => [c.label, `${c.count}`])),
      `Billing impact: ${billingObjects.length === 0 ? '(none)' : billingObjects.join(', ')}`,
      `Changes (${changes.length}):`,
      table(changes.map((c) => [String(c.action ?? ''), String(c.objectType ?? ''), String(c.objectName ?? ''), String(c.summary ?? '')])),
      ...(notes.length > 0 ? [`Import notes (${notes.length}) — what the importer defaulted, dropped or rewrote:`, formatNotes(notes)] : []),
    ].join('\n');
    emit(data, Boolean(opts.json), text);
  });

program
  .command('evaluate')
  .description(
    'Run placement/entitlement decisions for a user context against a config version — evaluated LOCALLY: the CLI fetches the version\'s Playbook and runs the SDK engine in-process (plan 192; clean-room, no suppression/cap history). The ctx file carries the full decision context — plan, traits, usage, trial state and a clock pin — so usage-threshold and trial placements decide here as they do in an app. Requires --live, --draft, or --release <id>.',
  )
  .option('--live', 'Evaluate the live (deployed) configuration')
  .option('--draft', "Evaluate the tenant's open draft")
  .option('--release <id>', 'Evaluate a past release (from its frozen snapshot)')
  .option('--entitlement <handle>', 'Check one entitlement (the checkEntitlement result)')
  .option('--slot <id>', 'Evaluate one surface slot (the getPlacement decision for that slot)')
  .option('--component-type <type>', 'Disambiguate a slot that can render more than one component, or resolve by component type alone')
  .option('--surface-type <type>', 'Deprecated alias for --component-type')
  .option('--plan-handle <handle>', 'Evaluate as if the user were on this plan (overrides the ctx file)')
  .option('--usage <json>', 'Usage entries keyed by entitlement handle, e.g. \'{"api_calls":{"amount":95}}\' (overrides the ctx file) — required to decide usage/credit-threshold placements')
  .option('--trial-status <json>', 'Trial status, e.g. \'{"in_trial":true,"trial_limit_type":"time","days_remaining":3}\' (overrides the ctx file) — required to decide trial placements')
  .option('--now <iso>', 'Pin the clock (ISO-8601) for trial derivation from the ctx file\'s trial_instances (overrides ctx now_iso)')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .requiredOption('--user <file>', 'JSON file: { user_id, plan_handle?, traits?, usage?, trial?, trial_instances?, now_iso? }')
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .action(
    async (opts: {
      live?: boolean;
      draft?: boolean;
      release?: string;
      entitlement?: string;
      slot?: string;
      componentType?: string;
      surfaceType?: string;
      planHandle?: string;
      usage?: string;
      trialStatus?: string;
      now?: string;
      url: string;
      user: string;
      tenantId?: string;
    }) => {
      const [sel] = requireSelectors(opts, [], { count: 1, allowed: ['draft', 'live', 'release'], command: 'evaluate' });
      const conn = connect(opts.url, opts.tenantId);
      if (!existsSync(opts.user)) fail(EXIT.USAGE, `user file not found: ${opts.user}`);
      let ctx: Record<string, unknown>;
      try {
        ctx = JSON.parse(readFileSync(opts.user, 'utf8')) as Record<string, unknown>;
      } catch (err) {
        fail(EXIT.VALIDATION, `invalid JSON in ${opts.user}: ${(err as Error).message}`);
      }

      // Plan 192: no hosted decision endpoint — evaluation is a pure function
      // of (UserContext, Playbook). Fetch the selected version's Playbook via
      // config export (web acting as playbook host) and evaluate LOCALLY
      // through the public SDK's headless engine. Clean-room for every
      // selector: in-memory state, no suppression/cap history.
      //
      // --entitlement / --slot narrow the ask; the ctx file's own lists apply
      // when neither is given (bulk evaluation). `--slot` (with optional
      // `--component-type`, or deprecated `--surface-type`) resolves the
      // slot-keyed getPlacement decision
      // (plan 147 TASK-17) from the fetched Playbook's `placement_slots`.
      const componentType = resolvePlacementComponentType(opts);
      const wantsSlot = Boolean(opts.slot || componentType);
      if (opts.entitlement && wantsSlot) {
        fail(EXIT.USAGE, 'pass exactly one of --entitlement or --slot/--component-type (or neither for the ctx file lists).');
      }
      const userId = typeof ctx.user_id === 'string' && ctx.user_id.length > 0 ? ctx.user_id : undefined;
      if (!userId) fail(EXIT.VALIDATION, `user file must carry a non-empty string "user_id" (${opts.user})`);
      // BL-0123: usage, trial state and the clock are part of the decision
      // context, not decoration. They are forwarded under the SDK's own input
      // names so the CLI drives the same engine a customer app does.
      const parsed = parseDecisionContext({
        ctx,
        usage: opts.usage,
        trialStatus: opts.trialStatus,
        now: opts.now,
      });
      if (!parsed.ok) fail(EXIT.VALIDATION, `invalid decision context in ${opts.user}: ${parsed.errors.join('; ')}`);
      const decisionContext = parsed.context;
      if (decisionContext.nowIso && !decisionContext.trialInstances) {
        diag(
          'NOTE: the pinned clock only moves trial derivation from trial_instances; an explicit "trial" status is already fixed in time.',
        );
      }
      if (typeof ctx.customer_id === 'string') {
        diag(
          'WARNING: customer_id is ignored — supply plan_handle in the ctx file (or --plan-handle). The server-side customer→plan lookup was retired with the decision endpoint (plan 192).',
        );
      }

      let playbookVersionId: string | undefined;
      if (sel.kind === 'release') playbookVersionId = sel.id;
      if (sel.kind === 'draft') playbookVersionId = await requireOpenDraft(conn);
      const config = await downloadConfig(conn, playbookVersionId);

      const planHandle = opts.planHandle ?? (typeof ctx.plan_handle === 'string' ? ctx.plan_handle : undefined);
      const bulk = !opts.entitlement && !wantsSlot;
      const asStringArray = (v: unknown): string[] =>
        Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
      const traits =
        typeof ctx.traits === 'object' && ctx.traits !== null && !Array.isArray(ctx.traits)
          ? (ctx.traits as Record<string, string | number | boolean>)
          : undefined;

      const result = await evaluateLocal(config, {
        userId,
        planHandle,
        traits,
        ...decisionContext,
        entitlementHandles: opts.entitlement ? [opts.entitlement] : bulk ? asStringArray(ctx.entitlement_handles) : [],
        placementIds: bulk ? asStringArray(ctx.placement_ids) : [],
        slot: wantsSlot ? { slotId: opts.slot, componentType } : undefined,
      });

      emit(
        {
          tenant_id: conn.tenantId,
          user_id: userId,
          ...(playbookVersionId ? { playbook_version_id: playbookVersionId } : {}),
          // The pinned clock when one was given, so the stamp matches the
          // instant the decisions were made against.
          evaluated_at: decisionContext.nowIso ?? new Date().toISOString(),
          // Provenance: decided in-process by the SDK engine, not by a server.
          evaluation: 'local',
          decisions: result.decisions,
          // Which authored payload the resolver chose, per requested placement.
          payload_ids: result.payloadIds,
          entitlements: result.entitlements,
          placement: result.placement,
          personalization_tokens: result.personalizationTokens,
          ...(result.trialStatus !== undefined ? { trial_status: result.trialStatus } : {}),
        },
        true,
      );
    },
  );

// ── Code generation ───────────────────────────────────────────────────────────
// `generate types` derives a typed entitlement-handle module from a config
// version so `can()` / `gate()` / `checkEntitlement()` call sites are
// compile-checked against the Playbook instead of passing free strings. Pure
// logic lives in lib/handles-codegen.ts; this action only resolves the version
// and writes the output.

const generateCmd = program
  .command('generate')
  .description('Code generation from a config version (see: generate types).');

generateCmd
  .command('types')
  .description(
    'Generate a TypeScript module of Playbook handles — entitlements (namespaced by type), plans, segments, surface-template ids, ui-path action types and moment names — for type-safe call sites.',
  )
  .argument('[file...]', 'Path to a Playbook file')
  .option('--draft', "The tenant's open draft")
  .option('--live', 'The current live Release')
  .option('--release <id>', 'A specific playbook version / Release')
  .option('-o, --out <path>', 'Write the generated module to this path (parent dirs created); default stdout')
  .option('--json', 'Emit the handle map as JSON instead of TypeScript')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .action(
    async (
      files: string[],
      opts: {
        draft?: boolean;
        live?: boolean;
        release?: string;
        out?: string;
        json?: boolean;
        url: string;
        tenantId?: string;
      },
    ) => {
      const [sel] = requireSelectors(opts, files, {
        count: 1,
        allowed: ['file', 'draft', 'live', 'release'],
        command: 'generate types',
      });
      const conn = sel.kind !== 'file' ? connect(opts.url, opts.tenantId) : (null as unknown as Connection);
      const config = await loadVersion(conn, sel);

      // The regenerate command embedded in the generated header reconstructs
      // THIS invocation (selector + --out), so the file documents its own
      // refresh path. Deterministic — no timestamps.
      const selectorArg = sel.kind === 'file' ? sel.path : sel.kind === 'release' ? `--release ${sel.id}` : `--${sel.kind}`;
      const regenerate = ['revturbine generate types', selectorArg, ...(opts.out ? ['--out', opts.out] : [])].join(' ');
      const result = generateHandleTypes(config, { source: describeSelector(sel), regenerate });

      if (result.handles.length === 0) diag('No entitlement handles found in this config version.');
      const content = opts.json
        ? `${JSON.stringify({ source: describeSelector(sel), entitlements: result.byType }, null, 2)}\n`
        : result.ts;
      if (opts.out) {
        const resolved = path.resolve(opts.out);
        mkdirSync(path.dirname(resolved), { recursive: true });
        writeFileSync(resolved, content);
        diag(
          `✓ Wrote ${result.handles.length} handle(s) across ${Object.keys(result.byType).length} type(s) to ${opts.out}`,
        );
      } else {
        process.stdout.write(content);
      }
    },
  );

// ── Analytics ─────────────────────────────────────────────────────────────────

type AnalyticsOptions = { url: string; tenantId?: string; json?: boolean };

function parseFilterState(raw?: string): unknown[] | undefined {
  if (!raw) return undefined;
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) throw new Error('expected a JSON array');
    return value;
  } catch (error) {
    fail(EXIT.USAGE, `--filter-state must be a JSON array: ${(error as Error).message}`);
  }
}

function analyticsConnectionOptions(command: Command): Command {
  return command
    .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
    .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
    .option('--json', 'Machine-readable output');
}

function emitAnalyticsResult(conn: Connection, what: string, result: { ok: boolean; status: number; data: unknown }, json?: boolean): void {
  if (!result.ok) httpFail(conn, what, result.status, result.data);
  emit(result.data, Boolean(json));
}

async function runAnalyticsRequest<T>(conn: Connection, operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (isNetworkError(error)) fail(EXIT.NETWORK, `network failure reaching ${conn.url}: ${(error as Error).message}`);
    throw error;
  }
}

const analytics = program
  .command('analytics')
  .description('Inspect, save, preview, and query canonical analytics views through the hosted view contract.');

analyticsConnectionOptions(analytics.command('catalog').description('Get the Semantic Catalog.'))
  .action(async (opts: AnalyticsOptions) => {
    const conn = connect(opts.url, opts.tenantId);
    emitAnalyticsResult(conn, 'analytics catalog', await runAnalyticsRequest(conn, () => getAnalyticsCatalog(conn.url, conn.headers)), opts.json);
  });

analyticsConnectionOptions(analytics.command('templates').description('List shipped analytics view templates.'))
  .action(async (opts: AnalyticsOptions) => {
    const conn = connect(opts.url, opts.tenantId);
    emitAnalyticsResult(conn, 'analytics templates', await runAnalyticsRequest(conn, () => listAnalyticsTemplates(conn.url, conn.headers)), opts.json);
  });

analyticsConnectionOptions(analytics.command('views').description('List saved analytics views explicitly granted to this principal.'))
  .action(async (opts: AnalyticsOptions) => {
    const conn = connect(opts.url, opts.tenantId);
    emitAnalyticsResult(conn, 'analytics views', await runAnalyticsRequest(conn, () => listAnalyticsViews(conn.url, conn.headers)), opts.json);
  });

analyticsConnectionOptions(analytics.command('view').description('Get a system or accessible saved view.').argument('<id>', 'View id'))
  .action(async (id: string, opts: AnalyticsOptions) => {
    const conn = connect(opts.url, opts.tenantId);
    emitAnalyticsResult(conn, 'analytics view', await runAnalyticsRequest(conn, () => getAnalyticsView(conn.url, conn.headers, id)), opts.json);
  });

analyticsConnectionOptions(
  analytics.command('create')
    .description('Save a canonical analytics view document. The server is the sole schema validator.')
    .argument('<file>', 'Canonical analytics view JSON')
    .option('--name <name>', 'Saved-view display name')
    .option('--visibility <visibility>', 'private, team, or tenant', 'private')
    .option('--idempotency-key <key>', 'Stable retry key (defaults to cli:<document id>)')
    .option('--base-template <id>', 'Source template id, when this is an explicit fork')
    .option('--base-template-version <number>', 'Source template revision', (value) => Number(value)),
).action(async (file: string, opts: AnalyticsOptions & {
  name?: string; visibility: string; idempotencyKey?: string; baseTemplate?: string; baseTemplateVersion?: number;
}) => {
  if (!['private', 'team', 'tenant'].includes(opts.visibility)) fail(EXIT.USAGE, '--visibility must be private, team, or tenant.');
  const document = loadConfig(file) as { id?: unknown };
  if (typeof document.id !== 'string' || !document.id) fail(EXIT.USAGE, 'The canonical view document must contain an id.');
  const conn = connect(opts.url, opts.tenantId);
  const result = await runAnalyticsRequest(conn, () => createAnalyticsView(conn.url, conn.headers, {
    document,
    name: opts.name,
    visibility: opts.visibility as 'private' | 'team' | 'tenant',
    idempotency_key: opts.idempotencyKey ?? `cli:${document.id}`,
    base_template_id: opts.baseTemplate,
    base_template_version: opts.baseTemplateVersion,
  }));
  emitAnalyticsResult(conn, 'analytics create', result, opts.json);
});

analyticsConnectionOptions(
  analytics.command('preview')
    .description('Validate and execute a canonical view under the hosted preview limits.')
    .argument('<file>', 'Canonical analytics view JSON')
    .option('--block <id...>', 'Execute only these block ids')
    .option('--filter-state <json>', 'Transient filter-state JSON array'),
).action(async (file: string, opts: AnalyticsOptions & { block?: string[]; filterState?: string }) => {
  const conn = connect(opts.url, opts.tenantId);
  const result = await runAnalyticsRequest(conn, () => previewAnalyticsView(conn.url, conn.headers, {
    document: loadConfig(file),
    block_ids: opts.block,
    filter_state: parseFilterState(opts.filterState),
  }));
  emitAnalyticsResult(conn, 'analytics preview', result, opts.json);
});

analyticsConnectionOptions(
  analytics.command('query')
    .description('Execute an accessible saved or system view by id.')
    .argument('<id>', 'View id')
    .option('--revision <number>', 'Expected revision', (value) => Number(value))
    .option('--block <id...>', 'Execute only these block ids')
    .option('--filter-state <json>', 'Transient filter-state JSON array'),
).action(async (id: string, opts: AnalyticsOptions & { revision?: number; block?: string[]; filterState?: string }) => {
  const conn = connect(opts.url, opts.tenantId);
  const result = await runAnalyticsRequest(conn, () => queryAnalyticsView(conn.url, conn.headers, {
    view_id: id,
    revision: opts.revision,
    block_ids: opts.block,
    filter_state: parseFilterState(opts.filterState),
  }));
  emitAnalyticsResult(conn, 'analytics query', result, opts.json);
});

// ── Ingest keys ───────────────────────────────────────────────────────────────
interface ProvisioningOptions {
  url: string; tenantId?: string; json?: boolean; environment?: string;
  providerInstance?: string; draft?: boolean; live?: boolean; release?: string;
  page?: string; perPage?: string; all?: boolean;
}

function provisioningOptions(command: Command): Command {
  return command.option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
    .option('-t, --tenant-id <id>', 'Tenant selected by your operator credential')
    .option('--json', 'Machine-readable output');
}

function provisioningSelector(command: Command): Command {
  return command.option('--draft', 'The open draft').option('--live', 'The live Release')
    .option('--release <id>', 'A specific Release');
}

function selectedLinkState(resource: CustomerResource, opts: ProvisioningOptions): Record<string, string> {
  if (resource === 'customer-accounts' || resource === 'customer-users') return {};
  const [selected] = requireSelectors(opts, [], { count: 1, allowed: ['draft', 'live', 'release'], command: `${resource} link` });
  return selected.kind === 'release' ? { state: 'release', release_id: selected.id } : { state: selected.kind };
}

function provisioningInput<T>(parse: () => T): T {
  try { return parse(); } catch (error) { fail(EXIT.USAGE, (error as Error).message); }
}

async function provisioningRequest(conn: Connection, pathname: string, body?: unknown,
  { catalogCreate = false, namedEnvironment, identityEnvironment }: { catalogCreate?: boolean; namedEnvironment?: string; identityEnvironment?: string } = {},
): Promise<unknown> {
  const requestedEnvironment = identityEnvironment ?? namedEnvironment;
  const operation = identityEnvironment ? `Customer read for environment ${identityEnvironment}` : namedEnvironment ? `Catalog read for environment ${namedEnvironment}` : 'customer provisioning';
  let response: Response;
  let result: unknown;
  const recovery = catalogCreate ? ' Creation outcome may be unknown. List the selected draft and reconcile its handles before another create; no automatic retry was made.' : '';
  try {
    response = await fetch(`${conn.url}${pathname}`, { headers: conn.headers, method: body === undefined ? 'GET' : 'POST', ...(body === undefined ? {} : { body: JSON.stringify(body) }), redirect: 'error', signal: AbortSignal.timeout(30_000) });
  } catch {
    fail(EXIT.NETWORK, `Customer provisioning request or response failed.${recovery}`);
  }
  if (response.status >= 500 && catalogCreate) diag(recovery.trim());
  try { result = await response.json(); } catch {
    if (!response.ok) httpFail(conn, operation, response.status);
    fail(EXIT.SERVER, `Malformed customer provisioning response.${recovery}`);
  }
  if (!response.ok) {
    const detail = requestedEnvironment ? environmentRefusal(result) : result;
    httpFail(conn, operation, response.status, detail, requestedEnvironment ? response.headers.get('x-vercel-mitigated') : undefined);
  }
  if (identityEnvironment && response.headers.get('x-rt-environment-id') !== identityEnvironment) {
    fail(EXIT.SERVER, `Server did not confirm customer records for environment ${identityEnvironment}.`);
  }
  return result;
}

async function environmentFailure(conn: Connection, what: string, response: Response): Promise<never> {
  const detail = environmentRefusal(await response.json().catch(() => undefined));
  return httpFail(conn, what, response.status, detail, response.headers.get('x-vercel-mitigated'));
}

async function environmentRequest(conn: Connection, pathname: string, method = 'GET', body?: unknown): Promise<unknown> {
  const response = await request(conn, pathname, { method, redirect: 'error', signal: AbortSignal.timeout(30_000), ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  if (!response.ok) await environmentFailure(conn, 'environments', response);
  try { return await response.json(); }
  catch { fail(EXIT.SERVER, 'Malformed environment response.'); }
}

function environmentResponse<T>(parse: () => T): T {
  try { return parse(); }
  catch { fail(EXIT.SERVER, 'Malformed environment response.'); }
}

const environments = program.command('environments').description('List and create named environments; manage immediate price-link settings.');
provisioningOptions(environments.command('list').description('List environment names, labels and status; follows all pages.'))
  .action(async (opts: ProvisioningOptions) => {
    const conn = connect(opts.url, opts.tenantId);
    const items: ReturnType<typeof environmentSummary>[] = [];
    for (let page = 1; ; page++) {
      const response = await environmentRequest(conn, provisioningPath('environments', { page, per_page: 100 }));
      const batch = environmentResponse(() => listItems(response).map(environmentSummary));
      items.push(...batch);
      if (batch.length < 100) break;
    }
    emit({ items }, Boolean(opts.json), items.map(item => `${item.handle}  ${item.name}  ${item.status}`).join('\n'));
  });
provisioningOptions(environments.command('create').description('Create an environment by name, with an optional display label.').argument('<name>'))
  .option('--label <label>', 'Display label (defaults to the supplied name)')
  .action(async (name: string, opts: ProvisioningOptions & { label?: string }) => {
    const conn = connect(opts.url, opts.tenantId);
    const response = await environmentRequest(conn, '/api/environments', 'POST', { handle: name, name: opts.label ?? name });
    const item = environmentResponse(() => environmentSummary(environmentItem(response)));
    emit(item, Boolean(opts.json), `${item.handle}  ${item.name}  ${item.status}`);
  });
const priceLinks = environments.command('price-links').description('Read or replace an environment’s immediate grouped price settings.');
provisioningOptions(priceLinks.command('get').description('Read grouped price-link settings.').argument('<name>'))
  .action(async (name: string, opts: ProvisioningOptions) => {
    const pathname = provisioningInput(() => environmentPriceLinksPath(name));
    const response = await environmentRequest(connect(opts.url, opts.tenantId), pathname);
    emit(environmentResponse(() => priceLinksItem(response)), Boolean(opts.json));
  });
provisioningOptions(priceLinks.command('set').description('Replace ALL grouped price-link settings immediately; no draft or launch.').argument('<name>').argument('<file>', 'JSON settings object, including price_links'))
  .action(async (name: string, file: string, opts: ProvisioningOptions) => {
    const pathname = provisioningInput(() => environmentPriceLinksPath(name));
    const body = provisioningInput(() => objectInput(loadConfig(file)));
    const response = await environmentRequest(connect(opts.url, opts.tenantId), pathname, 'PUT', body);
    emit(environmentResponse(() => priceLinksItem(response)), Boolean(opts.json));
  });

for (const resource of CUSTOMER_RESOURCES) {
  const catalog = resource === 'plans' || resource === 'plan-variations';
  const group = program.command(resource).description(catalog ? `Author and inspect ${resource} in an explicit Playbook version; link Clerk Billing IDs.` : `Provision ${resource} in your application; never creates RevTurbine operators.`);
  const create = provisioningOptions(group.command('create').description(catalog ? 'Create in the draft; never auto-retry an uncertain response. Reconcile with list first.' : 'Create a customer application record, or return an identical existing record.').argument('<file>', 'JSON request object'));
  if (catalog) provisioningSelector(create).requiredOption('--environment <handle>', 'RevTurbine environment handle (for example production)');
  create.action(async (file: string, opts: ProvisioningOptions) => {
    const body = provisioningInput(() => objectInput(loadConfig(file)));
    const conn = connect(opts.url, opts.tenantId);
    let query: Record<string, string> = {};
    if (catalog) {
      requireSelectors(opts, [], { count: 1, allowed: ['draft'], command: `${resource} create` });
      query = { environment_id: opts.environment! };
    }
    emit(await provisioningRequest(conn, provisioningPath(resource, query), body, { catalogCreate: catalog }), Boolean(opts.json));
  });
  const list = provisioningOptions(group.command('list').description('List records; --all follows bounded pages.'))
    .option('--page <number>', 'Page number', '1').option('--per-page <number>', 'Page size, maximum 100', '25').option('--all', 'Read all pages');
  const get = provisioningOptions(group.command('get').description('Get by application ID or stable catalog handle.').argument('<key>', 'Application ID or catalog handle'));
  if (catalog) {
    provisioningSelector(list).requiredOption('--environment <handle>', 'RevTurbine environment handle (for example production)');
    provisioningSelector(get).requiredOption('--environment <handle>', 'RevTurbine environment handle (for example production)');
  } else {
    for (const command of [list, get]) command.option('--environment <handle>', 'Read records in this environment and verify the server confirms its handle');
  }
  const read = async (opts: ProvisioningOptions, key?: string) => {
    const identityEnvironment = catalog ? undefined : opts.environment;
    if (identityEnvironment !== undefined && !validEnvironmentHandle(identityEnvironment)) fail(EXIT.USAGE, 'Invalid environment handle.');
    const named = catalog && opts.environment !== 'production' ? opts.environment : undefined;
    if (catalog && opts.environment !== 'production' && (!named?.trim() || named.length > 255 || /\p{Cc}/u.test(named))) {
      fail(EXIT.USAGE, 'Expected a nonempty environment handle of at most 255 characters.');
    }
    const conn = connect(opts.url, opts.tenantId);
    const selector = catalog ? selectedLinkState(resource, opts) : {};
    if (key !== undefined && !catalog) {
      const pathname = provisioningInput(() => provisioningPath(resource, { environment_id: identityEnvironment }, key));
      emit(await provisioningRequest(conn, pathname, undefined, { identityEnvironment }), Boolean(opts.json));
      return;
    }
    let page = provisioningInput(() => positivePage(opts.page ?? '1'));
    const perPage = provisioningInput(() => positivePage(opts.perPage ?? '25', 100));
    const items: unknown[] = [];
    const seen = new Set<string>();
    let selection: string | undefined;
    const startPage = page;
    do {
      const pathname = provisioningPath(catalog ? `customer-catalog/${resource}` : resource, { page, per_page: perPage, ...(catalog ? { environment_id: opts.environment, ...selector, handle: key } : { environment_id: identityEnvironment }) });
      const result = await provisioningRequest(conn, pathname, undefined, { namedEnvironment: named, identityEnvironment });
      let batch: unknown[];
      try {
        if (named) {
          const confirmed = confirmedCatalogPage(result, resource, named, selector, perPage, seen, selection, key);
          selection = confirmed.selection;
          batch = confirmed.items;
        } else batch = listItems(result);
      } catch (error) {
        fail(EXIT.SERVER, named && error instanceof Error ? error.message : 'Malformed customer list response.');
      }
      items.push(...batch);
      if (!opts.all || batch.length < perPage) break;
      if ((named || identityEnvironment) && (page - startPage >= 999 || page === Number.MAX_SAFE_INTEGER)) {
        fail(EXIT.SERVER, identityEnvironment ? 'Customer read exceeded the page limit. Read individual pages instead.' : 'Catalog read exceeded the page limit. Read individual pages instead.');
      }
      page++;
    } while (opts.all);
    if (key !== undefined) {
      if (items.length === 0) fail(EXIT.VALIDATION, `No ${resource} record for handle ${key} in the selected config.`);
      emit(items[0], Boolean(opts.json));
    } else emit({ items }, Boolean(opts.json));
  };
  list.action(async (opts: ProvisioningOptions) => read(opts));
  get.action(async (key: string, opts: ProvisioningOptions) => read(opts, key));
  for (const action of ['link', 'links'] as const) {
    const command = provisioningOptions(group.command(action).description(action === 'link' ? 'Attach an unverified Clerk reference; never grants access or changes a subscription.' : 'Read scoped Clerk references, revalidating the selected catalog target.').argument('<key>', 'Application ID or catalog handle'))
      .requiredOption('--environment <handle>', 'RevTurbine environment handle (for example production)').requiredOption('--provider-instance <id>', 'Clerk instance ID');
    if (action === 'link') command.argument('<file>', 'JSON with external_entity_type/external_id; variations also billing_period/currency');
    if (catalog) provisioningSelector(command);
    const run = async (key: string, file: string | undefined, opts: ProvisioningOptions) => {
      const selector = selectedLinkState(resource, opts);
      const scope = { environment: opts.environment!, providerInstance: opts.providerInstance! };
      const conn = connect(opts.url, opts.tenantId);
      const result = file === undefined
        ? await provisioningRequest(conn, provisioningPath('customer-entity-links', { environment_id: scope.environment, provider: 'clerk', provider_instance_id: scope.providerInstance, resource_type: CUSTOMER_RESOURCE_TYPES[resource], resource_key: key, ...selector }))
        : await provisioningRequest(conn, '/api/customer-entity-links', provisioningInput(() => linkInput(resource, key, loadConfig(file), scope, selector)));
      emit(result, Boolean(opts.json));
    };
    if (action === 'link') command.action(async (key: string, file: string, opts: ProvisioningOptions) => run(key, file, opts));
    else command.action(async (key: string, opts: ProvisioningOptions) => run(key, undefined, opts));
  }
}

// Public ingest keys are the embeddable SDK telemetry credentials a tenant hands
// to browser code. Minting/managing them was web-UI-only; plan 152 authorizes the
// CLI's `client` token on the endpoints so the CLI can do it too.

const ingestKeys = program
  .command('ingest-keys')
  .description('Manage public ingest keys (embeddable SDK telemetry credentials) for the tenant.');

ingestKeys
  .command('create')
  .alias('mint')
  .description('Mint a public ingest key. The full token is printed ONCE and cannot be retrieved again.')
  .requiredOption('--origin <url...>', 'Allowed browser origin(s), e.g. https://app.example.com (repeatable; at least one required)')
  .option('--ip <cidr...>', 'Optional IP / CIDR allowlist (empty = no IP restriction)')
  .option('--environment <name>', 'Bind the public key to this environment (requires a server that supports named keys)')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--json', 'Machine-readable output (token on stdout for scripted capture)')
  .addHelpText(
    'after',
    [
      '',
      'Examples:',
      '  revturbine ingest-keys mint --origin https://app.example.com',
      '  revturbine ingest-keys create --origin https://app.example.com --ip 203.0.113.0/24 --json',
      '',
      'The full token is returned only by this command. Store it securely or',
      'capture --json output, and revoke it by id when the integration or test ends.',
    ].join('\n'),
  )
  .action(async (opts: { origin: string[]; ip?: string[]; url: string; tenantId?: string; json?: boolean; environment?: string }) => {
    const conn = connect(opts.url, opts.tenantId);
    const result = await createIngestKey(conn.url, conn.headers, { originAllowlist: opts.origin, ipAllowlist: opts.ip, environmentId: opts.environment });
    if (!result.ok || !result.key) {
      if (result.status === 0) fail(EXIT.USAGE, 'Invalid environment handle.');
      if (result.status >= 200 && result.status < 300) fail(EXIT.SERVER, String(result.error.error));
      httpFail(conn, 'ingest-keys create', result.status, result.error);
    }
    const key = result.key;
    if (opts.json) {
      emit(key, true);
      return;
    }
    // The token is the only copy — notice on stderr, token on stdout so a
    // `--json`-less run can still be read without the diagnostics interleaving.
    diag('✓ Minted a public ingest key. STORE THE TOKEN NOW — it is shown once and cannot be retrieved again.');
    emit(
      key,
      false,
      [
        `  id:      ${key.id}`,
        `  token:   ${key.token}`,
        ...(key.environmentId ? [`  environment: ${key.environmentId}`] : []),
        `  origins: ${key.originAllowlist.join(', ')}`,
        key.ipAllowlist.length ? `  ips:     ${key.ipAllowlist.join(', ')}` : undefined,
      ]
        .filter((line): line is string => Boolean(line))
        .join('\n'),
    );
  });

ingestKeys
  .command('list')
  .description('List the active public ingest keys for the tenant (previews only — never the full token).')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--json', 'Machine-readable output')
  .action(async (opts: { url: string; tenantId?: string; json?: boolean }) => {
    const conn = connect(opts.url, opts.tenantId);
    const result = await listIngestKeys(conn.url, conn.headers);
    if (!result.ok) httpFail(conn, 'ingest-keys list', result.status);
    emit(
      result.keys,
      Boolean(opts.json),
      result.keys.length ? result.keys.map(formatIngestKeyLine).join('\n') : '(no active ingest keys)',
    );
  });

ingestKeys
  .command('revoke')
  .description('Revoke a public ingest key by id. The key stops working immediately.')
  .argument('<id>', 'The ingest key id (see `revturbine ingest-keys list`)')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (defaults to the stored token tenant)')
  .option('--yes', 'Skip the confirmation prompt')
  .action(async (id: string, opts: { url: string; tenantId?: string; yes?: boolean }) => {
    const conn = connect(opts.url, opts.tenantId);
    await confirmOrExit(`Revoke ingest key ${id} on ${conn.url}? The key stops working immediately.`, !!opts.yes);
    const result = await revokeIngestKey(conn.url, conn.headers, id);
    if (!result.ok) httpFail(conn, 'ingest-keys revoke', result.status);
    diag(`✓ Revoked ingest key ${id}.`);
  });

const events = program
  .command('events')
  .description('Send analytics events to the RevTurbine ingest pipeline.');

events
  .command('track')
  .description('Ingest a batch of analytics events from a file or inline JSON.')
  .option('-f, --file <path>', 'Batch file: JSON array, { "events": [...] } envelope, or NDJSON')
  .option('-e, --event <json>', 'A single event as inline JSON')
  .option('-u, --url <url>', 'RevTurbine instance URL', DEFAULT_URL)
  .option('-t, --tenant-id <id>', 'x-tenant-id (selects among your tenants; defaults to the stored token tenant)')
  .option('--json', 'Machine-readable per-batch results')
  .addHelpText(
    'after',
    [
      '',
      'Examples:',
      '  revturbine events track --file ./events.ndjson',
      '  revturbine events track --file ./batch.json --json',
      `  revturbine events track --event '{"environment_id":"production","user_id":"u1","account_id":"a1","event_name":"product_used","event_ts":"2026-09-10T00:00:00.000Z"}'`,
      '',
      `Every event needs environment_id, user_id, account_id, event_name and`,
      `event_ts. Batches larger than ${MAX_EVENTS_PER_BATCH} are chunked automatically.`,
      '',
      'This authenticates with your device-auth token, so it needs no ingest key',
      'and no browser origin. Quarantined and rejected counts are always reported',
      'separately from accepted — a load is not "clean" because it returned 202.',
    ].join('\n'),
  )
  .action(async (opts: { file?: string; event?: string; url: string; tenantId?: string; json?: boolean }) => {
    if (!opts.file && !opts.event) fail(EXIT.USAGE, 'events track needs --file <path> or --event <json>');
    if (opts.file && opts.event) fail(EXIT.USAGE, 'events track takes --file or --event, not both');

    let text: string;
    if (opts.file) {
      try {
        text = readFileSync(path.resolve(opts.file), 'utf8');
      } catch (err) {
        fail(EXIT.USAGE, `cannot read ${opts.file}: ${(err as Error).message}`);
      }
    } else {
      text = opts.event as string;
    }

    const parsed = parseEventBatch(text);
    if (parsed.errors.length > 0) {
      // Every malformed line at once — fixing a batch one rejected line per
      // run is a bad loop.
      for (const e of parsed.errors) diagRaw(`  ${e}`);
      fail(EXIT.VALIDATION, `${parsed.errors.length} event(s) failed local validation; nothing was sent`);
    }
    if (parsed.events.length === 0) fail(EXIT.VALIDATION, 'no events to send');

    const conn = connect(opts.url, opts.tenantId);
    const chunks = chunkEvents(parsed.events);
    const results = [];
    for (const [i, chunk] of chunks.entries()) {
      if (chunks.length > 1 && !opts.json) {
        diag(`sending batch ${i + 1}/${chunks.length} (${chunk.length} event(s))…`);
      }
      let posted;
      try {
        posted = await postBatch(conn.url, conn.headers, chunk);
      } catch (err) {
        if (isNetworkError(err)) {
          fail(EXIT.NETWORK, `network failure reaching ${conn.url}: ${(err as Error).message}`);
        }
        throw err;
      }
      // Stop on the first failed batch rather than pressing on: a partial load
      // whose failure scrolled past is worse than one that stopped where it
      // broke, and the batches already accepted are reported by the failure.
      if (!posted.ok || !posted.result) {
        if (results.length > 0) {
          diag(`${summarize(results, parsed.events.length).accepted} event(s) were accepted before this failure.`);
        }
        httpFail(conn, `events track (batch ${i + 1}/${chunks.length})`, posted.status, posted.error);
      }
      results.push(posted.result);
    }

    const summary = summarize(results, parsed.events.length);
    emit(summary, !!opts.json, formatSummary(summary));
  });

// Per-command examples surfaced in `revturbine <command> --help`.
const COMMAND_EXAMPLES: Record<string, string> = {
  download: [
    '',
    'Examples:',
    '  revturbine download --live --save ./revturbine.playbook.json     The live config → file',
    '  revturbine download --draft                         The open draft (rendered on demand) → stdout',
    '  revturbine download --release cs_1a2b3c --save ./release.playbook.json',
  ].join('\n'),
  validate: [
    '',
    'Examples:',
    '  revturbine validate ./revturbine.playbook.json      Offline schema validation (no network)',
    '  revturbine validate --draft            Full server catalog against the open draft',
  ].join('\n'),
  diff: [
    '',
    'Examples:',
    '  revturbine diff ./revturbine.playbook.json --live   Local edits vs the live config',
    '  revturbine diff --live --draft         What the open draft would change',
  ].join('\n'),
  show: ['', 'Examples:', '  revturbine show plans --live', '  revturbine show segments --file ./revturbine.playbook.json'].join('\n'),
  generate: [
    '',
    'Examples:',
    '  revturbine generate types revturbine.playbook.json --out src/revturbine-handles.ts',
    '  revturbine generate types --live --out src/lib/revturbine-handles.gen.ts',
    '  revturbine generate types --draft --json',
    '',
    'The generated module exports `Entitlements` (handles namespaced by',
    'entitlement type) and the `EntitlementHandle` union for can()/gate()',
    'call sites. Use Moments and MomentName for moment() calls.',
    'Its header records the exact command to regenerate it.',
  ].join('\n'),
  upload: [
    '',
    'Examples:',
    '  revturbine upload ./revturbine.playbook.json                 Stage as the open draft',
    '  revturbine upload ./revturbine.playbook.json --dry-run       Print the plan; exit 1 on conflicts',
    '  revturbine upload ./revturbine.playbook.json --report out.json   Also write { outcome, plan, rejected, warnings }',
    '',
    'A 409 (edits since the last upload, or a version beyond draft) writes nothing and',
    'names what to do; save a copy first with `revturbine download --draft --save <file>`.',
  ].join('\n'),
  launch: [
    '',
    'Examples:',
    '  revturbine launch ./revturbine.playbook.json        Upload, gate, and go live',
    '  revturbine launch --draft              Launch the already-open draft',
  ].join('\n'),
  evaluate: [
    '',
    'Examples:',
    '  revturbine evaluate --live --user ./ctx.json --entitlement seats',
    '  revturbine evaluate --draft --user ./ctx.json --slot upgrade_banner --component-type banner --plan-handle pro',
    '  revturbine evaluate --live --user ./ctx.json --usage \'{"api_calls":{"amount":95}}\'',
    '  revturbine evaluate --live --user ./ctx.json --trial-status \'{"in_trial":true,"trial_limit_type":"time","days_remaining":3}\'',
    '  revturbine evaluate --live --user ./ctx.json --now 2026-09-21T00:00:00Z',
    '',
    'ctx.json — the whole decision context:',
    '    { "user_id": "u1", "plan_handle": "pro", "traits": { "tier": "smb" },',
    '      "usage": { "api_calls": { "amount": 95, "limit": 100 } },',
    '      "trial": { "in_trial": true, "trial_limit_type": "time", "days_remaining": 3 },',
    '      "trial_instances": [ ... ], "now_iso": "2026-09-21T00:00:00Z",',
    '      "entitlement_handles": ["seats"], "placement_ids": ["pl_usage_warn"] }',
    '',
    '  usage — omit "limit" and it is taken from the Playbook\'s entitlement rule.',
    '  trial — an explicit status; trial_instances + now_iso derive one at that clock.',
    '  Output carries payload_ids: which authored payload won, per placement.',
  ].join('\n'),
};
for (const [name, text] of Object.entries(COMMAND_EXAMPLES)) {
  program.commands.find((c) => c.name() === name)?.addHelpText('after', text);
}

/**
 * Locate the CLI pinned by THIS PROJECT, walking up from cwd but stopping at
 * the project boundary.
 *
 * The bound is the point. An unbounded walk resolves the way Node does — all
 * the way to the filesystem root — and a stray `~/node_modules/@revturbine/cli`
 * then hijacks every invocation anywhere under the home directory. That is not
 * hypothetical: this machine had `C:/Users/kentg/node_modules/@revturbine/cli`
 * at 0.2.1 (schema 0.1.84), and an unbounded search silently delegated to it
 * from an unrelated temp directory. Delegating to a CLI the project never
 * asked for is worse than not delegating at all.
 *
 * Boundary = the git repository root, which is also the monorepo root, so a
 * hoisted install in a workspace still resolves. Outside a git repo, only cwd
 * itself is considered.
 */
function findRepoPinnedCli(from: string): { entry: string; version: string } | null {
  const start = path.resolve(from);
  const stopAt = gitRootOf(start) ?? start;

  let dir = start;
  for (;;) {
    const pkgDir = path.join(dir, 'node_modules', '@revturbine', 'cli');
    const pkgJson = path.join(pkgDir, 'package.json');
    if (existsSync(pkgJson)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgJson, 'utf8')) as { version?: string; bin?: unknown };
        const rel = typeof pkg.bin === 'string' ? pkg.bin : (pkg.bin as Record<string, string>)?.revturbine;
        if (rel) {
          const entry = path.resolve(pkgDir, rel);
          if (existsSync(entry)) return { entry, version: pkg.version ?? '0.0.0' };
        }
      } catch {
        // A malformed pinned install must not break the global CLI — fall
        // through and run ourselves.
      }
      return null;
    }
    // Stop AT the project boundary — never above it.
    if (dir === stopAt) return null;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/** Nearest ancestor containing `.git`, or null when not inside a repo. */
function gitRootOf(from: string): string | null {
  let dir = path.resolve(from);
  for (;;) {
    if (existsSync(path.join(dir, '.git'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/** Apply exitOverride to a command and every descendant (BUG-1436). */
function applyExitOverride(cmd: Command): void {
  cmd.exitOverride();
  for (const sub of cmd.commands) applyExitOverride(sub);
}

// Self-delegation (plan 142 REQ-14): hand off to the version this repo pins,
// because the bundled schema snapshot is pinned with it. Everything about the
// decision lives in lib/delegate.ts; this is only the IO.
{
  const ownEntry = fileURLToPath(import.meta.url);
  const decision = planDelegation({
    ownEntry,
    ownVersion: pkgVersion,
    local: findRepoPinnedCli(process.cwd()),
    env: process.env,
    argv: process.argv,
  });
  if (decision.delegate) {
    if (decision.skew) diag(skewNotice(decision.skew));
    const child = spawnSync(process.execPath, [decision.target, ...process.argv.slice(2)], {
      stdio: 'inherit',
      env: { ...process.env, [DELEGATION_ENV]: '1' },
    });
    process.exit(child.status ?? EXIT.UNEXPECTED);
  }
}

// The delegated child records its own invocation. Explicit process.exit paths
// and normal returns both pass through this synchronous exit listener.
observeRun(program);

// Node's fetch ignores HTTP(S)_PROXY; opt in when one is set (BUG-821). Done
// after delegation so a delegated child installs it once, in its own process.
// Loaded lazily so the no-proxy path never pays for (or evaluates) undici.
if (proxyVariable(process.env)) {
  const { EnvHttpProxyAgent, setGlobalDispatcher } = await import('undici');
  setGlobalDispatcher(new EnvHttpProxyAgent());
}

// -V/--version is answered pre-parse (same pattern as the delegation flag) so
// CLI pin drift and latest SDK advice can ride along on stderr —
// commander's built-in .version() would print and exit before any hook.
if (process.argv.includes('-V') || process.argv.includes('--version')) {
  process.stdout.write(`${pkgVersion} (schema ${SCHEMA_VERSION})\n`);
  try {
    const pkgPath = path.resolve('package.json');
    if (existsSync(pkgPath)) {
      const manifest: unknown = JSON.parse(readFileSync(pkgPath, 'utf8'));
      for (const warning of checkPinDrift(manifest)) {
        diag(`⚠ pin drift: ${warning}`);
      }
      if (sdkDeclaration(manifest)) await checkSdkVersion(process.cwd(), manifest);
    }
  } catch {
    // Best-effort — an unreadable package.json never breaks --version.
  }
  // Let HTTPS response/socket cleanup drain. Forcing exit immediately after
  // fetch can crash Node on Windows with UV_HANDLE_CLOSING (plan 254 TASK-12).
  process.exitCode = EXIT.OK;
} else {
  // Commander copies exitOverride to a subcommand only when it is created, so
  // set it on every command now that all of them exist (BUG-1436).
  applyExitOverride(program);
  process.once('exit', recordRun);
  try {
    await program.parseAsync(process.argv);
  } catch (err) {
    if (err instanceof CommanderError) {
      if (err.code === 'commander.helpDisplayed' || err.code === 'commander.version' || err.code === 'commander.help') {
        process.off('exit', recordRun);
        process.exit(0);
      }
      process.exit(EXIT.USAGE);
    }
    if (err instanceof SelectorError) {
      console.error(`[revturbine] ✗ ${err.message}`);
      process.exit(EXIT.USAGE);
    }
    console.error(redact(`[revturbine] ✗ ${(err as Error).message}`));
    process.exit(unexpectedExit);
  }
}
