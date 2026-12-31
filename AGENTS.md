@../../revturbine-devkit/AGENTS.md

# AGENTS.md — revturbine-cli

**Never create agent-specific instruction files** (e.g. `CLAUDE.md`, `copilot-instructions.md`, `.cursor/rules`). `AGENTS.md` is the single source of truth for all AI tools in this repo.

This repo is the public `@revturbine/cli` package (command: `revturbine`). It is
**public and MIT** — assume everything here ships to customers.

## npm, not pnpm

The rest of the workspace is pnpm. **This repo is npm** (`package-lock.json`,
`packageManager: npm@11.18.0`). Running `pnpm install` here will produce a
second, conflicting lockfile.

```bash
npm run verify    # typecheck && lint && test — run after every change
npm run build     # tsup → dist/cli.js (single bundled ESM binary)
npm test          # vitest run
```

There is no `pnpm verify` in this repo.

## Product specs

Specs live in the `revturbine-devkit` repo at `docs/specs/cli/`:

- [`cli.md`](../../revturbine-devkit/docs/specs/cli/cli.md) — the command surface, the Playbook file → Draft → Release model, design principles.
- [`installable-skills.md`](../../revturbine-devkit/docs/specs/cli/installable-skills.md) — the skills catalog. **§6 is superseded**; skill distribution is `npx skills`, not a `revturbine skills` command group.

Read the relevant spec before implementing. Note affected specs in the PR.

## Key rules

1. **Exit codes come from `src/lib/output.ts`.** Commands never invent their own. Use `fail(EXIT.X, msg)`; the classes are 0 ok · 1 unexpected · 2 usage · 3 auth · 4 validation · 5 conflict · 6 network · 7 server.
2. **Results → stdout, diagnostics → stderr.** `emit()` writes results (and honors `--json`); `diag()`/`diagRaw()` write diagnostics. Never `console.log` a result.
3. **Keep `src/lib/*.ts` pure.** Detection, parsing, and decision logic take their inputs as arguments and are unit-tested without a filesystem or child process. `cli.ts` owns the IO. This is why the suite runs in seconds without spawning the binary.
4. **`src/schema/` is generated — never hand-edit.** `exported-config.snapshot.mjs`, `validators.snapshot.mjs`, `SCHEMA_VERSION`, and `version.ts` come from `npm run generate:schema`. The snapshot is what makes validation fully offline. All four record the scaffold version they came from and `check:schema` fails if they disagree — a mismatch always means a hand-edit or a partial regeneration, so fix it by regenerating, never by editing the stamp.
5. **Commands that read a config require an explicit version selector** — `<file>` / `--draft` / `--live` / `--release <id>`. There are no defaults; ambiguity is a usage error.
6. **Every command is documented in three places** that must stay in sync: its commander `.description()`, the `HELP_AFTER` block in `cli.ts`, and `README.md`.

## Directory map

```
src/cli.ts            ← commander wiring + all IO (the only place that spawns/fetches)
src/lib/              ← pure, unit-tested logic (one concern per file)
  output.ts           ← exit classes, diag/emit/fail — the machine contract
  credentials.ts      ← ~/.revturbine/credentials.json (0600)
  device-auth.ts      ← RFC 8628 device flow
  playbook-header.ts  ← format_version gate (rejects unknown Playbook formats)
  selectors.ts        ← version-selector resolution
src/schema/           ← GENERATED vendored snapshot (DO NOT EDIT)
tests/                ← vitest; no config file, defaults apply
```

## Gotchas

- **`DEFAULT_URL` is the bare apex `https://revturbine.com/app`.** Never `www` — `www` 308-redirects to the apex, and that cross-origin redirect strips the `Authorization` header, which 401s every authenticated command.
- **Schema drift is one-directional.** `warnIfSchemaBehind()` only fires when the *server's* schema is newer than the bundled snapshot; the remedy is updating the CLI. There is no "CLI is newer than the playbook" check.
- **The published bundle has no runtime dependencies.** tsup bundles `commander` and `zod` into `dist/cli.js`. Adding a dependency that must resolve at runtime breaks that guarantee.
- **Node ≥ 22.13**, build target `node22`. CI additionally runs a packed-CLI smoke on both 22.13 and 24.

## CI

`verify` (typecheck + lint + **check:schema** + test) and `Packed CLI smoke` on Node 22.13 and 24. All must pass; never bypass.
Both run check level L1 (EP-1747) through `.github/workflows/ci-level.yml`, a generated copy of the devkit's shared workflow: never edit it here. `npm run ci:l1` and `npm run ci:l1:smoke` (`scripts/ci-l1.mjs`) run exactly what those jobs run.

There is deliberately **no cross-repo drift check here.** This repo is public and scaffold is private, so such a check needed a credential it never had — it skipped every step while reporting green, and the snapshot silently fell 26 versions behind. Keeping the snapshot *current* is now scaffold's job: its release opens a PR here with the regenerated files (plan 143). This side runs only the part that needs no credential — `check:schema`, which proves the four generated artifacts agree with each other.

## Publishing

**Releasing = a raised version reaching `main`.** Nobody bumps by hand: before certify pins `integration`, revturbine-deployment's `version.yml` opens a patch-bump PR into `integration` when anything published (`src/`, `package.json`, the lockfile) changed since the last release, and merges it on green; promote then fast-forwards `main` and dispatches `publish-on-main.yml`. Nothing is pushed to `main` directly, or the next promotion would refuse. `publish-on-main.yml` sees the changed `package.json`, publishes to public npm directly (`npm publish --access public --provenance`, authenticated by npm trusted publishing: the job's OIDC identity, no npm token anywhere in this repo), then pushes the matching `v<version>` tag with the default `GITHUB_TOKEN` as a **record**. Publish-then-tag is deliberate: nothing downstream is tag-triggered anymore, so no cross-workflow PAT is needed — this repo is public, and the org `REVTURBINE_GIT_TOKEN` is withheld from public repos by design (the old tag-first flow "skipped cleanly" on the missing secret and silently stranded 0.15.0–0.16.2 unpublished until hand-tagged, 2026-08-11). The publish step is idempotent against the registry: re-runs and unrelated `package.json` edits publish nothing and only self-heal a missing tag. It runs no checks of its own: its `gate` job waits for the PR gate's push run on the same commit (`scripts/gate-result.mjs`) and the publish happens only when that run succeeded, `verify` and both packed-CLI smoke jobs included. A gate run that failed publishes nothing; fix the gate or re-run its failed jobs, then re-run `publish-on-main.yml`. When the gate never judged the commit (its jobs were cancelled because a later push took their place in the queue, there is no gate run, or the API could not be read), the workflow runs the gate's two checks itself (`fallback-verify`, `fallback-smoke`: the same shared workflow and inputs as `pr-gate.yml`) and publishes on those.

**Never hand-publish, and never add an npm token.** The trusted publisher configured on npmjs.com for `@revturbine/cli` names exactly `publish-on-main.yml` (org `revt-eng`, repo `revturbine-cli`, no environment), so that file is the only thing that can publish: renaming or moving it, or publishing from another workflow, breaks publishing until the publisher is changed on npmjs.com. The tag-triggered `release.yml` was removed (it published with a token, and npm expires publish tokens in January 2027). To publish a version missing from npm, re-run `publish-on-main.yml` on `main` (`workflow_dispatch`); do not hand-push a `v<version>` tag, which now triggers nothing. `tests/release-workflows.test.ts` fails if a token or a second publishing workflow returns.

## Memory

<!-- Claude: update this section with learnings about how to build, test, and run this project. -->

## Event graph source bindings

Bindings are **one-way**: this repository's source is the authority, and devkit
reads it. Nothing is installed or pinned here, no index lives here, and no
command has to be run. Authoring the comment is the whole obligation. See the
[shared binding contract](https://github.com/revt-eng/revturbine-devkit/blob/main/docs/graphs/event-data/source-bindings.md).

Declare what a construct *is*, directly above it, naming the node:

```ts
// @revturbine-graph event:stripe:invoice.paid
export function handleInvoicePaid(event: StripeEvent) {
```

Python uses `#`, Markdown an HTML comment, Mermaid `%%`. One identity per
comment; every other node attaches by graph edge. A construct no comment can
reach — strict JSON, a generated pipe, a migration — goes in the hand-authored
`.revturbine/bindings.json`. **Never write a line number anywhere**: the binding
is the symbol, so reformatting and moving code cannot break it.

Renaming or deleting an annotated symbol *does* change the graph, so say so in
the PR body. It will not fail this repository's gate; devkit's scheduled run
catches it afterwards and names the commit.

## Release delivery

A Backlog Release (`RL-<n>`) groups the stories that ship together. Branch
from `origin/integration` and target `integration` for every story PR.

- The L1 gate (`verify` and `Packed CLI smoke`) checks types, lint, schema
  consistency, tests, the build and the packed consumer. Merge on the required
  green PR checks. See [Delivery](https://github.com/revt-eng/revturbine-devkit-skills/blob/main/.agents/skills/delivery/SKILL.md) for merge authority.
- The PR gate also starts by hand (`workflow_dispatch` on a branch): `verify`
  and `Packed CLI smoke` on that branch's head, with no pull request. Their
  check names end in `(on demand)`, `Release exhaustive` does not run, and the
  result is never a push run's, so the publish gate does not read it.
- [revturbine-deployment](https://github.com/revt-eng/revturbine-deployment#promote) pins CLI source for certification and promotes the certified
  version to `main`. That promotion triggers CLI publication.

The push-only `Release exhaustive` job (named `Iteration exhaustive` until
2026-11-16) runs on the exact merge SHA on `main`. It is not the Release's
gate: a Release is certified by revturbine-deployment's `certify.yml`
(commit status `revturbine-deployment/certify`). Backlog still
matches on that name across repositories. Coordinate a rename with Backlog.
Grouped release QA follows certification.
