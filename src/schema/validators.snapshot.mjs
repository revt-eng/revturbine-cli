// GENERATED — do not edit by hand.
// Vendored validation engine bundled from @revt-eng/schema@0.1.568
// (revturbine-scaffold/src/core/validation/index.ts). Regenerate with:
//   node scripts/generate-schema-snapshot.mjs


// scaffold/src/core/validation/types.ts
import { z as z2 } from "zod";

// scaffold/src/core/classification.ts
import { z } from "zod";

// scaffold/src/core/handle-pattern.ts
var HANDLE_PATTERN = /^[a-z0-9._]{1,100}$/;

// scaffold/src/core/classification.ts
var SchemaPersistence = {
  Persisted: "persisted",
  Transient: "transient"
};
var SchemaExposure = {
  Internal: "internal",
  External: "external"
};
var DataClassification = {
  Pii: { "x-revturbine-data-classification": "pii" },
  Financial: { "x-revturbine-data-classification": "financial" },
  Unrestricted: { "x-revturbine-data-classification": "unrestricted" },
  /**
   * Machine-generated evaluation exhaust — supersession records, entitlement
   * grants, placement decision traces. Carries no personal or financial data
   * itself, but describes what the engine decided about a user, so it is not
   * `Unrestricted` either. Applied at the MODEL level (plan 182 REQ-7); it was
   * already in use as a raw string literal on four schemas before being
   * declared here, which left `DataClassificationValue` unable to represent it.
   */
  Operational: { "x-revturbine-data-classification": "operational" }
};
var SCHEMA_EXPOSURE_META_KEY = "x-revturbine-schema-exposure";
var READ_ONLY_META_KEY = "readOnly";
var DECISION_ONLY_META_KEY = "x-revturbine-decision-only";
var DecisionOnly = { [DECISION_ONLY_META_KEY]: true };
var ClientSafe = { [SCHEMA_EXPOSURE_META_KEY]: SchemaExposure.External };
var ServerOnly = { [SCHEMA_EXPOSURE_META_KEY]: SchemaExposure.Internal };
function toWritableSchema(schema) {
  const writableShape = {};
  for (const [fieldName, fieldSchema] of Object.entries(schema.shape)) {
    if (typeof fieldSchema !== "object" || fieldSchema === null) {
      continue;
    }
    const isReadOnly = fieldSchema.meta()?.[READ_ONLY_META_KEY] === true;
    if (!isReadOnly) {
      writableShape[fieldName] = fieldSchema;
    }
  }
  return z.object(writableShape);
}
var OWN_HANDLE_PATTERN_META_KEY = "x-revturbine-own-handle-pattern";
function toCreateSchema(schema) {
  const writable = toWritableSchema(schema);
  const handleField = writable.shape["handle"];
  if (handleField?.meta()?.[OWN_HANDLE_PATTERN_META_KEY] === true) return writable;
  if (handleField && typeof handleField.regex === "function") {
    return writable.extend({ handle: handleField.regex(HANDLE_PATTERN) });
  }
  if (handleField instanceof z.ZodOptional) {
    const inner = handleField.unwrap();
    if (typeof inner.regex === "function") {
      return writable.extend({ handle: inner.regex(HANDLE_PATTERN).optional() });
    }
  }
  return writable;
}

// scaffold/src/core/validation/types.ts
var SeveritySchema = z2.enum([
  "error_draft",
  "error_launch",
  "warning",
  "ai_check"
]);
var CallSiteSchema = z2.enum([
  "studio",
  // inline studio editing / modal commit
  "publish",
  // the launch gate (literal kept as 'publish' — see NOTE above)
  "ingestion",
  // external ingestion — CLI / MCP / agents
  "compile"
  // compile / activate backstop
]);
var TargetRefSchema = z2.object({
  object_type: z2.string().optional(),
  object_id: z2.string().optional(),
  field: z2.string().optional(),
  /** Studio key the UI resolves a deep-link against. */
  studio: z2.string().optional(),
  /** A free-form deep-link target the UI can resolve into a URL. */
  href: z2.string().optional(),
  /** Zod issue path, for structural-tier findings. */
  path: z2.array(z2.union([z2.string(), z2.number()])).optional()
}).meta({
  id: "TargetRef",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.External
});
var ValidationFindingSchema = z2.object({
  /** Stable rule ID (e.g. `VAL-PLN-01`); for schema findings, the Zod issue code. */
  code: z2.string(),
  severity: SeveritySchema,
  targetRef: TargetRefSchema,
  /** Single user-facing message — same string at the gate, modal, and CLI. */
  message: z2.string(),
  /** Pointer to the originating spec rule. Beta inspection aid — remove post-beta. */
  specRef: z2.string().optional(),
  /** Optional extended context (preserved from the old `ValidationIssue.detail`). */
  detail: z2.string().optional(),
  /**
   * Set by `evaluate` when a `focus` is supplied and this finding touches the
   * focused object — surfaces use it to spotlight inline. Never narrows what is
   * checked (spec §3.1).
   */
  spotlight: z2.boolean().optional()
}).meta({
  id: "ValidationFinding",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.External
});

// scaffold/src/core/validation/catalog.ts
var CATALOG = {
  // Per-environment price overrides (ST-11543). The unbound price is a warning
  // everywhere: a missing sandbox price never blocks a production launch.
  "VAL-ENV-01": {
    id: "VAL-ENV-01",
    severity: "warning",
    message: "This price has no Stripe price for a non-production environment, so it cannot be bought there.",
    specRef: "environments.md \xA76.3"
  },
  "VAL-ENV-02": {
    id: "VAL-ENV-02",
    severity: "error_draft",
    message: "The environments section names production, a reserved name or an invalid name.",
    specRef: "environments.md \xA76.3"
  },
  "VAL-ENV-03": {
    id: "VAL-ENV-03",
    severity: "error_launch",
    message: "An environment price names a variation that does not exist.",
    specRef: "environments.md \xA76.3"
  },
  "VAL-ENV-04": {
    id: "VAL-ENV-04",
    severity: "error_draft",
    message: "An environment lists a variation twice, or one Stripe price for two variations.",
    specRef: "environments.md \xA76.3"
  },
  "VAL-ENV-05": {
    id: "VAL-ENV-05",
    severity: "error_draft",
    message: "An environment price is the variation's own production price.",
    specRef: "environments.md \xA76.3"
  },
  "VAL-ENV-06": {
    id: "VAL-ENV-06",
    severity: "error_draft",
    message: "An environment sets a Stripe price for a variation not billed through Stripe.",
    specRef: "environments.md \xA76.3"
  },
  "VAL-UIP-01": {
    id: "VAL-UIP-01",
    severity: "error_launch",
    message: "A content UI path plan reference names an add-on instead of a plan.",
    specRef: "BL-0426 point 5; ST-1125 REQ-6"
  },
  // entitlement-rule overlap. Origin: the `rule.overlap` check (plan 40);
  // scoped to same-entitlement pairs per §5.8 (plan 179 / devkit #597).
  "VAL-PLN-05": {
    id: "VAL-PLN-05",
    severity: "warning",
    message: "These rules for the same entitlement target the same plan and segment \u2014 only one will apply.",
    specRef: "config-validation.md \xA75.3 (provisional \u2014 plan 73 Q-1)"
  },
  // limit rule with unset enforcement. Promoted from §5.8 (plan 179 Q-6,
  // Kent 2026-08-12): unset enforcement silently means "hard-block at the
  // cap" (evaluator default since plan 34) — an author who wanted degrade or
  // allow_overage gets a hard stop without being told. Explicitness warn on
  // the corrected premise (the old "never blocks" mechanism was the SDK
  // ignoring allowed:false, fixed in sdk 0.2.75).
  "VAL-PLN-07": {
    id: "VAL-PLN-07",
    severity: "warning",
    message: "This limit rule sets no enforcement \u2014 at the cap it blocks by default. Set enforcement explicitly (hard_block, block_with_upsell, degrade, allow_overage) if that isn't the intent.",
    specRef: "config-validation.md \xA75.8 (promoted \u2014 plan 179 Q-6)"
  },
  // handle uniqueness (BL-0325; spec §5.1 VAL-UNI-01). A handle duplicates
  // another object's handle within the same handle-bearing collection — the
  // structural counterpart to the DB's partial unique indexes (migration
  // 0050) and Compile+Activate's own handle collapse. `error_draft`: per §2
  // this is a malformed/structurally-invalid value ("a duplicate handle"),
  // so it must never enter the draft at all, on any surface — including an
  // external config at ingestion.
  "VAL-UNI-01": {
    id: "VAL-UNI-01",
    severity: "error_draft",
    message: "This handle is already in use.",
    specRef: "config-validation.md \xA75.1 (VAL-UNI-01)"
  },
  // segment → experiment reference (plan 183). Handle, not id.
  "VAL-SEG-01": {
    id: "VAL-SEG-01",
    severity: "warning",
    message: "This segment enrols users into an experiment that does not exist.",
    specRef: "config-validation.md \xA75.3 (plan 183)"
  },
  // reserved built-in segment handle prefix (plan 279 TASK-2). Built-in
  // `rt.<dimension>.<value>` definitions are generated at export; an authored
  // one collides with or impersonates a built-in.
  "VAL-SEG-02": {
    id: "VAL-SEG-02",
    severity: "error_launch",
    message: "This segment's handle starts with 'rt.', which is reserved for built-in segments.",
    specRef: "config-validation.md \xA75.4; targeting-studio-ui.md \xA74.1 (plan 279)"
  },
  // experiment metric → Semantic Catalog reference (plan 199). The identifier
  // is structurally valid, but the active catalog does not declare it.
  "VAL-EXP-01": {
    id: "VAL-EXP-01",
    severity: "warning",
    message: "This experiment references a metric the active Semantic Catalog does not declare.",
    specRef: "target_analytics_experimentation_architecture.md \xA76.8 (plan 199)"
  },
  // multiple public variations. Origin: `*_variation.multiple_public`.
  "VAL-PLN-06": {
    id: "VAL-PLN-06",
    severity: "error_draft",
    message: "Only one public variation is allowed per billing period and segment. Add-on variations that grant different amounts (pack sizes) are exempt.",
    specRef: "config-validation.md \xA75.3 (provisional \u2014 plan 73 Q-1); plans-and-entitlements.md \xA72.2.1 Pack sizes (DEC-1420)"
  },
  // more-than-two CTAs on a payload surface. Promoted from §5.8 (plan 174
  // TASK-7 / devkit #584): the decision output carries ONE cta_path (from
  // ctas[0]); ctas[1] contributes secondary_cta_label only; ctas[2..] are
  // dropped at resolution with no finding.
  "VAL-PLC-05": {
    id: "VAL-PLC-05",
    severity: "warning",
    message: "Payload '{payload}' authors {count} CTAs, but the decision output carries one primary path and one secondary label \u2014 the third and later CTAs are dropped at resolution.",
    specRef: "config-validation.md \xA75.8 (promoted \u2014 plan 174 TASK-7)"
  },
  "VAL-PLC-06": {
    id: "VAL-PLC-06",
    severity: "warning",
    message: "This payload sets a cap or interaction window ignored by its placement category. Remove the setting.",
    specRef: "config-validation.md \xA75.2; placement-prioritization.md \xA75 (plan 254)"
  },
  "VAL-PLC-19": {
    id: "VAL-PLC-19",
    severity: "warning",
    message: "The payload slot list excludes its placement trigger slot. Add the trigger slot to the list or change the trigger slot.",
    specRef: "placement-decision-rules.md \xA71; DEC-11931 (ST-11501)"
  },
  "VAL-PLC-20": {
    id: "VAL-PLC-20",
    severity: "warning",
    message: "This dismissible Fixed payload has a zero cooldown. Set a cooldown if it should stay hidden after dismissal.",
    specRef: "placement-decision-rules.md \xA75 (ST-11512)"
  },
  "VAL-PLC-21": {
    id: "VAL-PLC-21",
    severity: "warning",
    message: "Add a catch-all Access Gate for entitlement all so eligible denials can show the default gate.",
    specRef: "config-validation.md CHK-16"
  },
  "VAL-PLC-22": {
    id: "VAL-PLC-22",
    severity: "warning",
    message: "This placement repeats the same message in two overlay styles for the same audience.",
    specRef: "config-validation.md CHK-19"
  },
  "VAL-PLC-23": {
    id: "VAL-PLC-23",
    severity: "error_draft",
    message: "A CTA follow-on must use a named CTA click moment. Choose When the user clicks its opening button.",
    specRef: "config-validation.md CHK-30"
  },
  "VAL-PLC-24": {
    id: "VAL-PLC-24",
    severity: "warning",
    message: "This placement listens for a CTA click, but the CTA does not target it.",
    specRef: "config-validation.md CHK-32"
  },
  "VAL-PLC-25": {
    id: "VAL-PLC-25",
    severity: "error_launch",
    message: "An Open RT placement button must target a Fixed dialog placement on the overlay.",
    specRef: "config-validation.md CHK-37"
  },
  "VAL-PLC-26": {
    id: "VAL-PLC-26",
    severity: "warning",
    message: "An action-only Gate needs a modal payload for a denial and a toast for a limited warning.",
    specRef: "config-validation.md CHK-31"
  },
  "VAL-PLC-CHANNEL-01": {
    id: "VAL-PLC-CHANNEL-01",
    severity: "error_draft",
    message: "An email slot requires a schedule with a positive interval in minutes and at least one email template.",
    specRef: "channels-and-out-of-app-delivery.md \xA71, \xA74"
  },
  "VAL-PLC-CHANNEL-02": {
    id: "VAL-PLC-CHANNEL-02",
    severity: "error_draft",
    message: "Email payloads must target an email slot that accepts their template.",
    specRef: "channels-and-out-of-app-delivery.md \xA71"
  },
  "VAL-PLC-CHANNEL-04": {
    id: "VAL-PLC-CHANNEL-04",
    severity: "error_draft",
    message: "Select a message type. Transactional email requires a qualifying service notice.",
    specRef: "channels-and-out-of-app-delivery.md \xA72"
  },
  "VAL-PLC-CHANNEL-03": {
    id: "VAL-PLC-CHANNEL-03",
    severity: "error_draft",
    message: "Set a positive per-payload cap with an out-of-app period for this channel slot.",
    specRef: "channels-and-out-of-app-delivery.md \xA73"
  },
  "VAL-PLC-CHANNEL-05": {
    id: "VAL-PLC-CHANNEL-05",
    severity: "error_draft",
    message: "Choose a qualifier for this scheduled Other Conversion placement, such as None \u2013 always on.",
    specRef: "placements.md \xA73.6"
  },
  "VAL-PLC-CHANNEL-06": {
    id: "VAL-PLC-CHANNEL-06",
    severity: "warning",
    message: "This scheduled email will not send on its schedule because its placement waits for a named app moment.",
    specRef: "placement-decision-rules.md \xA71, channels-and-out-of-app-delivery.md \xA74"
  },
  "VAL-PLC-07": {
    id: "VAL-PLC-07",
    severity: "warning",
    message: "This payload targets no configured plan. Use an existing plan's unique_handle or clear the plan filter to target all plans.",
    specRef: "config-validation.md \xA75.2 (plan 254)"
  },
  // widest-possible-audience trial rule. Promoted from §5.8 (plan 174 TASK-7 /
  // devkit #584): plan and segment on a free trial rule NARROW, so null on
  // both means every user on every plan — legal and occasionally intended,
  // but indistinguishable from an unfinished rule after authoring. Reverse
  // trial rules can't hit this (premium_plan_id is required).
  // ── Dangling handle references (BL-0124) ─────────────────────────────────
  // Four references nothing checked: each fails silently at runtime (the
  // trigger never arms, the trial grants nothing, the rule targets nobody, the
  // chip lowers to a literal no user carries), so a Playbook with a typo
  // validated clean and shipped dead config. `error_launch` per spec §2 — "a
  // reference whose target is created in a later step" is legitimate mid-draft
  // and must never reach launch.
  "VAL-PLC-08": {
    id: "VAL-PLC-08",
    severity: "error_launch",
    message: "This placement triggers on an entitlement that does not exist.",
    specRef: "config-validation.md \xA75.2 (BL-0124)"
  },
  "VAL-PLC-09": {
    id: "VAL-PLC-09",
    severity: "error_launch",
    message: "This payload targets a segment chip that matches no segment or plan.",
    specRef: "config-validation.md \xA75.2 (BL-0124)"
  },
  // standalone placement_payload → placement (BL-0180, ruling D-31): the same
  // dangling-reference family and handle-only contract as the rules above. A
  // standalone `placement_payloads` row's `placement_id` that resolves to no
  // placement is a permanently unreachable payload, the same silent failure
  // this family exists to name — previously only surfaced as the coverage
  // warning `VAL-PLC-06-SKIPPED` (BL-0168), which stays for its own narrower
  // purpose (naming when VAL-PLC-06's cap check could not run).
  "VAL-PLC-10": {
    id: "VAL-PLC-10",
    severity: "error_launch",
    message: "This payload names a placement that does not exist.",
    specRef: "config-validation.md \xA75.9 (BL-0180, D-31)"
  },
  // payload surface → template (BUG-1345): a template id that is neither
  // built-in (incl. legacy aliases) nor authored in `surface_templates` has no
  // rendering type, so every SDK skips that payload at load.
  "VAL-PLC-11": {
    id: "VAL-PLC-11",
    severity: "error_launch",
    message: "This payload uses a surface template that does not exist.",
    specRef: "config-validation.md \xA75.2 (BUG-1345)"
  },
  // ST-1425: a retention payload on an in-app template must carry a continue button.
  "VAL-PLC-12": {
    id: "VAL-PLC-12",
    severity: "error_launch",
    message: 'A retention payload on an in-app template must include a CTA with role "continue".',
    specRef: "placements.md \xA73.1.1 (ST-1425 REQ-6)"
  },
  // ST-1425: authored CTA roles/emphasis that cannot stand — two primary CTAs,
  // a "dismiss" role off a notification-style template, or a custom path with
  // no resolvable role. Fires only on an authored role or emphasis.
  "VAL-PLC-13": {
    id: "VAL-PLC-13",
    severity: "error_draft",
    message: "An authored CTA role or emphasis is invalid: only one CTA can be primary, a dismiss role belongs on a banner or toast, and a custom path needs a role.",
    specRef: "placements.md \xA73.1.1 (ST-1425 REQ-5)"
  },
  // ST-1425: a gated placement payload with a dismiss button.
  "VAL-PLC-14": {
    id: "VAL-PLC-14",
    severity: "error_launch",
    message: 'A gated placement payload must not include a CTA with role "dismiss".',
    specRef: "placements.md \xA73.1.1 (ST-1425 REQ-7)"
  },
  // ST-1425: a surface authors both ctas and legacy fields.
  "VAL-PLC-15": {
    id: "VAL-PLC-15",
    severity: "warning",
    message: "This surface authors both ctas and legacy CTA fields; ctas takes precedence.",
    specRef: "placements.md \xA73.1.1 (ST-1425 REQ-19)"
  },
  // DEC-1420 / ST-3164: an open_checkout CTA names an add-on that sells
  // several sizes (more than one Public variation in one tuple), so the
  // button cannot pick a size.
  "VAL-PLC-16": {
    id: "VAL-PLC-16",
    severity: "error_launch",
    message: "A checkout button names add-on '{addon}', which sells several sizes; set purchase to the variation handle of the size it offers.",
    specRef: "plans-and-entitlements.md \xA72.2.1 Pack sizes (add-ons) (DEC-1420, ST-3164)"
  },
  // ST-9991 / CHK-17: a slot default that can never render as one — it sits
  // on the overlay slot (which has no default, so it competes there as an
  // ordinary Fixed placement), or none of its payload templates is the slot's.
  "VAL-PLC-17": {
    id: "VAL-PLC-17",
    severity: "warning",
    message: "This slot default can never show as one: the slot is the overlay, which has no default (a placement marked as one there does not rank last but competes as an ordinary Fixed placement), or the slot accepts none of its payload templates.",
    specRef: "config-validation.md CHK-17; placement-decision-rules.md \xA74.2 (ST-9991)"
  },
  // ST-9991 / CHK-18: two slot defaults for one slot; only one can rank last.
  "VAL-PLC-18": {
    id: "VAL-PLC-18",
    severity: "warning",
    message: "More than one placement is the slot default for this slot; only one can rank last.",
    specRef: "config-validation.md CHK-18; placements.md \xA73.2 (ST-9991)"
  },
  "VAL-PLN-08": {
    id: "VAL-PLN-08",
    severity: "error_launch",
    message: "This entitlement rule targets a plan, add-on, or variation that does not exist.",
    specRef: "config-validation.md \xA75.3 (BL-0124)"
  },
  "VAL-PLN-09": {
    id: "VAL-PLN-09",
    severity: "error_launch",
    message: "Stripe is not connected. Connect Stripe before launching a Playbook with paid prices.",
    specRef: "stripe-price-linking.md \xA73, check 6 (DEC-8558)"
  },
  "VAL-TRL-05": {
    id: "VAL-TRL-05",
    severity: "error_launch",
    message: "This trial rule references a plan that does not exist.",
    specRef: "config-validation.md \xA75.5 (BL-0124)"
  },
  "VAL-TRL-04": {
    id: "VAL-TRL-04",
    severity: "warning",
    message: "Trial rule '{rule}' targets every user on every plan (no plan, no segment). Confirm the widest possible audience is intended.",
    specRef: "config-validation.md \xA75.8 (promoted \u2014 plan 174 TASK-7)"
  },
  // entitlement rule → entitlement (BL-0164): same dangling-reference family as
  // the four above, just the one reference §5.9's original sweep missed.
  "VAL-ENT-01": {
    id: "VAL-ENT-01",
    severity: "error_launch",
    message: "This entitlement rule links an entitlement that does not exist.",
    specRef: "config-validation.md \xA75.3 (BL-0164)"
  },
  "VAL-ENT-02": {
    id: "VAL-ENT-02",
    severity: "error_draft",
    message: "Additive purchased allowances require matching reset periods and allocation scopes.",
    specRef: "plans-entitlements-studio-ui.md \xA72.6.5 (BUG-554)"
  },
  "VAL-ENT-03": {
    id: "VAL-ENT-03",
    severity: "error_draft",
    message: "This entitlement rule is missing the value required by its entitlement type.",
    specRef: "ST-1596 (BUG-1188)"
  },
  // ST-3163 (ruling Mark, 2026-11-16): Initial Grant is now One-time Grant.
  // The old Playbook field name is still read (normalized onto
  // `one_time_grant` on parse) for a transition period; this warns where a
  // rule still carries it. Never blocking.
  "VAL-ENT-04": {
    id: "VAL-ENT-04",
    severity: "warning",
    message: "Entitlement rule '{rule}' uses initial_grant, renamed one_time_grant; the old name is still read but will stop being accepted.",
    specRef: "plans-and-entitlements.md Credits rule fields (One-time Grant); config-validation.md (ST-3163)"
  },
  // placement / entitlement rule → objective (BL-0176, ruling D-15): the
  // optional `objective` field references an `objectives[]` entity by handle.
  // Same §5.9 dangling-reference family and severity.
  "VAL-OBJ-01": {
    id: "VAL-OBJ-01",
    severity: "error_launch",
    message: "This placement or entitlement rule names an objective that does not exist.",
    specRef: "config-validation.md \xA75.9 (BL-0176)"
  },
  // BL-0168: VAL-PLC-07's `plansKnown` precondition (every plan row carries a
  // non-empty `unique_handle`) fails silently for a DB-shape plan row that
  // spells the identifier `handle` — the whole check goes dark for the
  // Playbook with nothing recording that it did not run. `warning`, never
  // blocking: it is a meta-finding about check coverage, not a config defect.
  "VAL-PLC-07-SKIPPED": {
    id: "VAL-PLC-07-SKIPPED",
    severity: "warning",
    message: "VAL-PLC-07 ('targets no configured plan') could not run: the plan catalog carries a row with no usable unique_handle.",
    specRef: "config-validation.md \xA75.2 (BL-0168)"
  },
  // BL-0168: the payload→placement parent lookup (`placementPayloads`) matches
  // a standalone `placement_payloads` row on the placement's handle (the
  // reference VAL-PLC-10 requires), falling back to its id (BUG-831; it matched
  // on id only before). A miss leaves `category` undefined, `categoryBucket`
  // falls through to 99, and VAL-PLC-06's Access-Gate/Fixed cap check silently
  // never runs for that payload. `warning`, never blocking, same rationale as
  // above.
  "VAL-PLC-06-SKIPPED": {
    id: "VAL-PLC-06-SKIPPED",
    severity: "warning",
    message: "VAL-PLC-06 (ignored cap/cooldown settings) could not run: this payload's placement_id matches no configured placement.",
    specRef: "config-validation.md \xA75.2 (BL-0168)"
  }
};
function getCatalogEntry(id) {
  return CATALOG[id];
}
function listCatalogIds() {
  return Object.keys(CATALOG);
}

// scaffold/src/core/validation/disposition.ts
function disposition(finding3, callSite) {
  if (finding3.severity === "error_draft") return "block";
  if (finding3.severity === "error_launch" && callSite === "publish") return "block";
  return "advise";
}

// scaffold/src/placements/models/email-delivery.ts
import { z as z3 } from "zod";
var metadata = {
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.External
};
var EmailServiceNoticeSchema = z3.discriminatedUnion("kind", [
  z3.strictObject({ kind: z3.literal("usage_running_out") }),
  z3.strictObject({ kind: z3.literal("trial_ending") }),
  z3.strictObject({ kind: z3.literal("payment_failed") }),
  z3.strictObject({
    kind: z3.literal("account_retention"),
    retention_policy_id: z3.string().min(1).max(255).meta(DataClassification.Unrestricted)
  })
]).meta({ ...metadata, id: "EmailServiceNotice" });
var PlacementEmailDeliverySchema = z3.discriminatedUnion("message_type", [
  z3.strictObject({ message_type: z3.literal("marketing") }),
  z3.strictObject({ message_type: z3.literal("transactional"), notice: EmailServiceNoticeSchema })
]).meta({ ...metadata, id: "PlacementEmailDelivery" });

// scaffold/src/placements/models/moment.ts
import { z as z4 } from "zod";
var reserved = /* @__PURE__ */ new Set(["payment_failed", "trial_expired", "feature_gated", "user_state_update", "timer"]);
var namedMoment = z4.string().trim().min(1).refine((name) => !reserved.has(name), {
  message: "Choose an app moment. Billing changes, access attempts, state updates and timers are handled separately."
});
var PlacementMomentSchema = z4.discriminatedUnion("type", [
  z4.strictObject({ type: z4.literal("any_safe") }),
  z4.strictObject({
    type: z4.literal("named"),
    names: z4.array(namedMoment).min(1).refine((names) => new Set(names).size === names.length, {
      message: "Each named moment must appear only once."
    })
  })
]);
var PayloadCapPeriodSchema = z4.enum(["session", "day", "week", "month", "lifetime", "episode"]);
var PlacementQualifierSchema = z4.enum([
  "none_always_on",
  "overage_vs_upgrade",
  "time_bound",
  "payment_failed",
  "payment_at_risk",
  "usage_threshold",
  "credit_threshold",
  "seat_threshold",
  "trial_started",
  "trial_progress",
  "trial_ending",
  "trial_ended",
  "trial_converted"
]);
var PlacementMomentSourceSchema = z4.enum(["app", "revturbine"]).meta({
  id: "PlacementMomentSource",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var DiscoveredPlacementMomentsSchema = z4.array(z4.strictObject({
  moment: z4.string().min(1),
  source: PlacementMomentSourceSchema,
  first_seen: z4.iso.datetime(),
  last_seen: z4.iso.datetime(),
  placements_using: z4.int().nonnegative()
})).meta({
  id: "DiscoveredPlacementMoments",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});

// scaffold/src/placements/models/channel-slot.ts
import { z as z5 } from "zod";

// scaffold/src/core/facets.ts
var SchemaContext = {
  Playbook: "playbook",
  Branding: "branding",
  Billing: "billing",
  Metering: "metering",
  CustomerOperations: "customer_operations",
  EventIngestion: "event_ingestion"
};
var SchemaSource = {
  Customer: "customer",
  Stripe: "stripe",
  CodeConstant: "code-constant",
  Runtime: "runtime"
};
var SCHEMA_CONTEXT_META_KEY = "x-revturbine-context";
var SCHEMA_IN_CONFIG_META_KEY = "x-revturbine-in-config";
var SCHEMA_SDK_INPUT_META_KEY = "x-revturbine-sdk-input";
var SCHEMA_SOURCE_META_KEY = "x-revturbine-source";
var SCHEMA_DEPRECATION_META_KEY = "x-revturbine-deprecation";
var SCHEMA_TRANSIENT_META_KEY = "x-revturbine-transient";
var DEFAULT_SOURCE_BY_CONTEXT = {
  [SchemaContext.Playbook]: SchemaSource.Customer,
  [SchemaContext.Branding]: SchemaSource.Customer,
  [SchemaContext.Billing]: SchemaSource.Stripe,
  [SchemaContext.Metering]: SchemaSource.Customer,
  [SchemaContext.CustomerOperations]: SchemaSource.Runtime,
  [SchemaContext.EventIngestion]: SchemaSource.Runtime
};
function schemaFacets(context, options) {
  return {
    [SCHEMA_CONTEXT_META_KEY]: context,
    [SCHEMA_IN_CONFIG_META_KEY]: options.inConfig ?? context === SchemaContext.Playbook,
    [SCHEMA_SDK_INPUT_META_KEY]: options.sdkInput,
    [SCHEMA_SOURCE_META_KEY]: options.source ?? DEFAULT_SOURCE_BY_CONTEXT[context]
  };
}
function schemaDeprecation(declaration) {
  return {
    deprecated: true,
    [SCHEMA_DEPRECATION_META_KEY]: {
      since: declaration.since,
      replacement: declaration.replacement,
      remove_after: declaration.removeAfter,
      reason: declaration.reason
    }
  };
}
function schemaTransient(declaration) {
  return {
    [SCHEMA_TRANSIENT_META_KEY]: {
      since: declaration.since,
      reason: declaration.reason
    }
  };
}
function getSchemaDeprecation(schema) {
  const meta = schema.meta();
  if (meta?.deprecated !== true) return void 0;
  const value = meta[SCHEMA_DEPRECATION_META_KEY];
  if (!value || typeof value !== "object") return void 0;
  const declaration = value;
  if (typeof declaration.since !== "string" || typeof declaration.replacement !== "string" || typeof declaration.remove_after !== "string" || typeof declaration.reason !== "string") {
    return void 0;
  }
  return {
    since: declaration.since,
    replacement: declaration.replacement,
    removeAfter: declaration.remove_after,
    reason: declaration.reason
  };
}

// scaffold/src/placements/models/channel-slot.ts
var { Unrestricted } = DataClassification;
var { Transient } = SchemaPersistence;
var { External } = SchemaExposure;
var PlaybookEmailChannelSlotSchema = z5.strictObject({
  kind: z5.literal("email").meta(Unrestricted),
  template_ids: z5.array(z5.string().min(1)).min(1).meta(Unrestricted),
  schedule: z5.strictObject({
    interval_minutes: z5.number().int().min(1).meta(Unrestricted)
  }).meta(Unrestricted)
}).meta({
  id: "PlaybookEmailChannelSlot",
  "x-revturbine-schema-persistence": Transient,
  "x-revturbine-schema-exposure": External,
  ...schemaFacets(SchemaContext.Playbook, { sdkInput: false })
});

// scaffold/src/placements/models/schema.ts
import { z as z10 } from "zod";

// scaffold/src/core/environment/product-key-environment.ts
import { z as z6 } from "zod";

// scaffold/src/core/environment/name.ts
var PRODUCTION_ENVIRONMENT_NAME = "production";
var RESERVED_ENVIRONMENT_NAMES = /* @__PURE__ */ new Set([
  PRODUCTION_ENVIRONMENT_NAME,
  "default",
  "simulation",
  "local",
  "live",
  "test"
]);
var ENVIRONMENT_NAME_PATTERN = /^[a-z][a-z0-9-]{1,31}$/;
function environmentNameProblem(name) {
  if (RESERVED_ENVIRONMENT_NAMES.has(name)) return `'${name}' is a reserved name`;
  if (!ENVIRONMENT_NAME_PATTERN.test(name)) {
    return `'${name}' is not a valid name: use 2 to 32 lower-case letters, digits or hyphens, starting with a letter`;
  }
  return null;
}

// scaffold/src/core/environment/product-key-environment.ts
var ProductKeyEnvironmentIdSchema = z6.string().regex(ENVIRONMENT_NAME_PATTERN).refine(
  (name) => name === PRODUCTION_ENVIRONMENT_NAME || environmentNameProblem(name) === null,
  { message: "Name production or a valid non-reserved environment." }
).meta({
  id: "ProductKeyEnvironmentId",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});

// scaffold/src/core/common.ts
import { z as z7 } from "zod";
var { Unrestricted: Unrestricted2 } = DataClassification;
var { Transient: Transient2, Persisted } = SchemaPersistence;
var { Internal, External: External2 } = SchemaExposure;
var PaginationParamsSchema = z7.object({
  page: z7.coerce.number().int().min(1).default(1).meta(Unrestricted2),
  per_page: z7.coerce.number().int().min(1).max(100).default(25).meta(Unrestricted2)
}).meta(
  {
    id: "PaginationParams",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var TimestampFields = z7.object({
  created_at: z7.string().datetime().meta({ ...Unrestricted2, readOnly: true }),
  updated_at: z7.string().datetime().meta({ ...Unrestricted2, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var IdField = z7.object({
  id: z7.string().min(1).meta({ ...Unrestricted2, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var TenantIdField = z7.object({
  tenant_id: z7.string().min(1, "tenant_id is required").meta({ ...Unrestricted2, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": Internal
  }
);
var BillingCadenceSchema = z7.enum([
  "monthly",
  "annual",
  "quarterly",
  "one_time",
  "usage_based"
]).meta(
  {
    id: "BillingCadence",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var COMPONENT_TYPE_VALUES = [
  "banner",
  "modal",
  "tooltip",
  "sidebar",
  "inline",
  "toast",
  "fullscreen",
  "email",
  "sms",
  "push",
  "in_page",
  "button",
  "full_page",
  "agent",
  "cli",
  "custom"
];
var ComponentTypeSchema = z7.enum(COMPONENT_TYPE_VALUES).meta({ id: "ComponentType", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 });
var SurfaceTypeSchema = ComponentTypeSchema;
var DEFAULT_TEMPLATE_IDS = [
  "button",
  "plans_page_ctas",
  "plans_page_full",
  "inline_gate_message",
  "tooltip",
  "in_page_card",
  "usage_counter",
  "credit_counter",
  "trial_counter",
  "banner",
  "modal_optional",
  "modal_blocking",
  "toast",
  "email",
  "sms",
  "push",
  "cli",
  "agent_connector",
  "custom_in_app"
];
var DefaultTemplateIdsSchema = z7.enum(DEFAULT_TEMPLATE_IDS).meta({ id: "DefaultTemplateIds", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
var DEFAULT_TEMPLATE_COMPONENT_TYPES = {
  button: "button",
  plans_page_ctas: "in_page",
  plans_page_full: "full_page",
  inline_gate_message: "inline",
  tooltip: "tooltip",
  in_page_card: "in_page",
  usage_counter: "in_page",
  credit_counter: "in_page",
  trial_counter: "in_page",
  banner: "banner",
  modal_optional: "modal",
  modal_blocking: "modal",
  toast: "toast",
  email: "email",
  sms: "sms",
  push: "push",
  cli: "cli",
  agent_connector: "agent",
  custom_in_app: "custom"
};
var LEGACY_TEMPLATE_ALIASES = Object.freeze({
  plans_pricing_ctas: "plans_page_ctas",
  plans_pricing_full: "plans_page_full",
  credit_balance_counter: "credit_counter",
  banner_placement: "banner",
  modal_overlay: "modal_optional",
  toast_message: "toast",
  push_notification: "push"
});
function templateIdEquivalents(id) {
  const canonical = LEGACY_TEMPLATE_ALIASES[id] ?? id;
  const ids = [id, canonical];
  for (const [legacy, target] of Object.entries(LEGACY_TEMPLATE_ALIASES)) {
    if (target === canonical) ids.push(legacy);
  }
  return [...new Set(ids)];
}
var BUILT_IN_TEMPLATE_COMPONENT_TYPES = Object.freeze({
  ...DEFAULT_TEMPLATE_COMPONENT_TYPES,
  ...Object.fromEntries(
    Object.entries(LEGACY_TEMPLATE_ALIASES).map(([legacy, id]) => [legacy, DEFAULT_TEMPLATE_COMPONENT_TYPES[id]])
  ),
  full_page: "full_page"
});
function resolveComponentType(value) {
  const componentType = ComponentTypeSchema.safeParse(value);
  if (componentType.success) return componentType.data;
  return DEFAULT_TEMPLATE_COMPONENT_TYPES[value];
}
var ENTITLEMENT_STATUS_VALUES = ["allowed", "limited", "denied"];
var PresentationOutcomeSchema = z7.enum(["presented", "clicked", "converted", "dismissed", "reminded", "suppressed"]).meta(
  { id: "PresentationOutcome", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementTypeSchema = z7.enum([
  "feature",
  "capability_tier",
  "usage_limit",
  "price_per_unit",
  "rate_limit",
  "credits",
  "seat"
]).meta(
  {
    id: "EntitlementType",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var CurrencySchema = z7.string().regex(/^[a-z]{3}$/, "Currency must be a lowercase ISO 4217 code").default("usd").meta(
  {
    id: "Currency",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var FeatureFlagValueSchema = z7.union([
  z7.boolean(),
  z7.number(),
  z7.string()
]).meta(
  {
    id: "FeatureFlagValue",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": Internal
  }
);
var NameField = z7.string().min(1).max(200);
var HandleField = z7.string().min(1).max(100);
var DescriptionField = z7.string().max(500).optional();
var MetadataField = z7.record(z7.string(), z7.unknown()).default({});
var ThresholdPercentField = z7.number().int().min(10).max(100).multipleOf(10);
var NullableDatetimeField = z7.string().datetime().nullable().default(null);
var AnchorFields = z7.object({
  environment_id: z7.string().min(1).default("production").meta({ ...Unrestricted2, readOnly: true })
}).meta({ id: "null", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
var VersionFields = z7.object({
  // Which playbook version (the review/deploy unit — was `change_set_id`) staged
  // this ledger row; null once it is the deployed live row.
  playbook_version_id: z7.string().nullable().default(null).meta({ ...Unrestricted2, readOnly: true }),
  is_current: z7.boolean().default(true).meta({ ...Unrestricted2, readOnly: true }),
  is_deleted: z7.boolean().default(false).meta({ ...Unrestricted2, readOnly: true }),
  delete_date: z7.string().datetime().nullable().default(null).meta({ ...Unrestricted2, readOnly: true }),
  // Monotonic version number within a lineage (v1, v2, v3 …); `base_sequence` is
  // the live sequence this version was forked from (null for the first version),
  // so a stale draft is detected when live has moved past it.
  sequence: z7.number().int().min(1).default(1).meta({ ...Unrestricted2, readOnly: true }),
  base_sequence: z7.number().int().nullable().default(null).meta({ ...Unrestricted2, readOnly: true })
}).meta({ id: "null", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
var AnchorBaseSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).extend({
  handle: HandleField.meta({ ...Unrestricted2, readOnly: true }),
  active: z7.boolean().default(true).meta({ ...Unrestricted2, readOnly: true })
});
function makeAnchor(id) {
  return AnchorBaseSchema.meta({
    id,
    "x-revturbine-schema-persistence": Persisted,
    "x-revturbine-schema-exposure": Internal
  });
}
var SeveritySchema2 = z7.enum(["info", "warning", "critical"]).meta({ id: "Severity", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
var CtaActionTypeSchema = z7.enum([
  "open_checkout",
  "view_plans",
  "book_demo",
  "contact_sales",
  "complete_onboarding",
  "invite_teammate",
  "refer_friend",
  "verify_work_email",
  "update_payment_method",
  "enable_auto_renewal",
  "manage_subscription",
  "switch_billing_period",
  "extend_trial",
  "open_rt_placement",
  "dismiss",
  "snooze",
  "custom"
]).meta({ id: "CtaActionType", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 });
var MAX_SURFACE_CTAS = 5;
var BUILT_IN_CTA_ROLES = [
  "upgrade",
  "downgrade",
  "purchase",
  "pause",
  "continue",
  "not_now",
  "learn_more",
  "contact",
  "manage",
  "engage",
  "snooze",
  "dismiss"
];
var CUSTOM_CTA_ROLE_PATTERN = /^[a-z][a-z0-9_]{1,31}$/;
var CtaRoleSchema = z7.union([z7.enum(BUILT_IN_CTA_ROLES), z7.string().regex(CUSTOM_CTA_ROLE_PATTERN)]).meta({ id: "CtaRole", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 });
var CtaEmphasisSchema = z7.enum(["primary", "secondary", "link"]).meta({ id: "CtaEmphasis", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 });
var LINK_CTA_ROLES = ["dismiss", "not_now", "snooze"];
var CTA_PATH_DEFAULT_ROLES = Object.freeze({
  open_checkout: "purchase",
  view_plans: "learn_more",
  book_demo: "contact",
  contact_sales: "contact",
  complete_onboarding: "engage",
  invite_teammate: "engage",
  refer_friend: "engage",
  verify_work_email: "engage",
  extend_trial: "engage",
  update_payment_method: "continue",
  manage_subscription: "continue",
  enable_auto_renewal: "manage",
  switch_billing_period: "manage",
  open_rt_placement: "learn_more",
  snooze: "snooze",
  dismiss: "dismiss"
});
var NOTIFICATION_COMPONENT_TYPES = ["banner", "toast"];
var OUT_OF_APP_COMPONENT_TYPES = ["email", "sms", "push", "cli", "agent"];
var NOTIFICATION_TEMPLATE_IDS = Object.freeze(
  Object.entries(BUILT_IN_TEMPLATE_COMPONENT_TYPES).filter(([, type]) => NOTIFICATION_COMPONENT_TYPES.includes(type)).map(([id]) => id).sort()
);
var IN_APP_TEMPLATE_IDS = Object.freeze(
  Object.entries(BUILT_IN_TEMPLATE_COMPONENT_TYPES).filter(([, type]) => !OUT_OF_APP_COMPONENT_TYPES.includes(type)).map(([id]) => id).sort()
);
var ObjectiveField = HandleField.optional();

// scaffold/src/core/identity.ts
import { z as z8 } from "zod";
var IdentityKind = {
  /** Author-given, human-meaningful handle (plans, entitlements, segments, …). */
  Named: "named",
  /** Opaque machine-minted slug (variations, entitlement_rules, payloads, …). */
  Minted: "minted"
};
var SCHEMA_IDENTITY_META_KEY = "x-revturbine-schema-identity";
function namedIdentity(handleField = "handle") {
  return { [SCHEMA_IDENTITY_META_KEY]: { kind: IdentityKind.Named, handleField } };
}
function mintedIdentity(handleField = "handle") {
  return { [SCHEMA_IDENTITY_META_KEY]: { kind: IdentityKind.Minted, handleField } };
}

// scaffold/src/core/openapi/helpers.ts
import { z as z9 } from "zod";
var ListEnvelope = (itemSchema) => z9.object({
  items: z9.array(itemSchema)
});
var ErrorEnvelope = z9.object({
  error: z9.string(),
  code: z9.string(),
  request_id: z9.string()
});
var operation = (op) => op;
var ListQueryParamsSchema = z9.object({
  page: z9.number().int().min(1).default(1).optional(),
  per_page: z9.number().int().min(1).max(100).default(25).optional(),
  sort: z9.string().optional(),
  order: z9.enum(["asc", "desc"]).default("asc").optional(),
  include_deleted: z9.boolean().default(false).optional()
});

// scaffold/src/placements/models/schema.ts
var { Unrestricted: Unrestricted3 } = DataClassification;
var { Persisted: Persisted2, Transient: Transient3 } = SchemaPersistence;
var { External: External3, Internal: Internal2 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PENDING_PLAYBOOK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false
});
var EMBEDDED_PLAYBOOK_SDK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: true
});
var DISCOVERED_PLAYBOOK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false,
  source: SchemaSource.Runtime
});
var QUALIFIERS_BY_CATEGORY = {
  fixed: ["none_always_on"],
  usage_limit: ["usage_threshold", "credit_threshold", "seat_threshold"],
  usage_credit_seat: ["usage_threshold", "credit_threshold", "seat_threshold"],
  trial: ["trial_started", "trial_progress", "trial_ending", "trial_ended", "trial_converted"],
  trials: ["trial_started", "trial_progress", "trial_ending", "trial_ended", "trial_converted"],
  other_conversion: ["none_always_on", "overage_vs_upgrade", "time_bound"],
  retention: ["none_always_on", "payment_failed", "payment_at_risk"]
};
function qualifiersForCategory(category) {
  return QUALIFIERS_BY_CATEGORY[category] ?? [];
}
function isQualifierValidForCategory(qualifier, category) {
  return qualifiersForCategory(category).includes(qualifier);
}
var PlacementCategorySchema = z10.enum([
  "fixed",
  "gated_feature",
  "usage_limit",
  "trial",
  "other_conversion",
  "retention"
]).meta(
  { id: "PlacementCategory", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var CapPeriodSchema = z10.enum(["session", "day", "week", "month", "lifetime"]).meta(
  { id: "CapPeriod", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementCapRuleSchema = z10.object({
  count: z10.number().int().positive().meta(Unrestricted3),
  period: CapPeriodSchema.meta(Unrestricted3)
}).meta(
  { id: "PlacementCapRule", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var SurfaceTypeCapRuleSchema = z10.object({
  surface_type: z10.string().min(1).meta(Unrestricted3),
  rules: z10.array(PlacementCapRuleSchema).meta(Unrestricted3),
  cooldown_ms: z10.number().int().nonnegative().optional().meta(Unrestricted3)
}).meta(
  {
    id: "SurfaceTypeCapRule",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": External3,
    ...DataClassification.Operational,
    ...EMBEDDED_PLAYBOOK_SDK_FACETS
  }
);
var CtaPathTypeSchema = z10.enum([
  "open_checkout",
  "view_plans",
  "book_demo",
  "contact_sales",
  "complete_onboarding",
  "invite_teammate",
  "refer_friend",
  "verify_work_email",
  "update_payment_method",
  "enable_auto_renewal",
  "manage_subscription",
  "switch_billing_period",
  "extend_trial",
  "open_rt_placement",
  "dismiss",
  "snooze",
  "custom"
]).meta(
  { id: "CtaPathType", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z10.string().min(1).meta({ ...Unrestricted3, readOnly: true }),
  name: NameField.meta(Unrestricted3),
  handle: HandleField.meta(Unrestricted3),
  description: DescriptionField.meta(Unrestricted3),
  category: PlacementCategorySchema.meta(Unrestricted3),
  // Business objective this placement monetizes for — the analytics
  // `objective` slice, which resolves `placement_id → objective` through a
  // configuration snapshot (BL-0065 / worksheet G4). A reference by handle to
  // an `objectives[]` entity (D-15; VAL-OBJ-01). Config-only: nothing in the
  // runtime decision reads it, so it round-trips through the portable
  // Playbook projection but never lowers into the compiled IR. See
  // `ObjectiveField`.
  // Nullable on the persisted entity so an editor can CLEAR the reference
  // (a PATCH merges, so omission keeps the old value); the portable
  // projection stays optional-only and omits it when unset.
  objective: ObjectiveField.nullable().meta(Unrestricted3),
  drag_order_in_category: z10.number().int().default(0).meta(Unrestricted3),
  // Trigger config (populated based on category)
  moment: PlacementMomentSchema.nullable().optional().meta(Unrestricted3),
  surface_slot_id: z10.string().optional().meta(Unrestricted3),
  entitlement_id: z10.string().optional().meta(Unrestricted3),
  tier_threshold: z10.string().optional().meta(Unrestricted3),
  threshold_percent: ThresholdPercentField.optional().meta(Unrestricted3),
  trial_type: z10.enum(["free", "reverse"]).optional().meta(Unrestricted3),
  trigger_type: z10.string().optional().meta(Unrestricted3),
  trial_progress_percent: z10.number().min(0).max(100).optional().meta(Unrestricted3),
  days_before_end: z10.number().int().min(0).optional().meta(Unrestricted3),
  qualifier: PlacementQualifierSchema.optional().meta(Unrestricted3),
  activation_window_start: z10.string().datetime().optional().meta(Unrestricted3),
  activation_window_end: z10.string().datetime().optional().meta(Unrestricted3),
  /**
   * Slot default (ST-9991; placement-decision-rules.md §4.2, placements.md
   * §3.2 "Slot default" toggle): this Fixed placement is the default for its
   * inline slot and ranks last there. Exported as the Playbook's
   * `placements[].slot_default`.
   */
  slot_default: z10.boolean().default(false).meta(Unrestricted3),
  metadata: MetadataField.meta(Unrestricted3)
}).meta(
  {
    id: "Placement",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": External3,
    ...PLAYBOOK_SDK_FACETS,
    ...namedIdentity()
  }
);
var PlacementAnchorSchema = makeAnchor("PlacementAnchor");
var PlacementWarningCodeSchema = z10.enum(["threshold_not_emitted"]).meta(
  { id: "PlacementWarningCode", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementWarningSchema = z10.object({
  code: PlacementWarningCodeSchema.meta(Unrestricted3),
  message: z10.string().min(1).meta(Unrestricted3),
  /** Optional field path the warning relates to (e.g. `['threshold_percent']`). */
  path: z10.array(z10.union([z10.string(), z10.number().int()])).optional().meta(Unrestricted3)
}).meta(
  { id: "PlacementWarning", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementWriteResponseSchema = PlacementSchema.extend({
  warnings: z10.array(PlacementWarningSchema).optional().meta(Unrestricted3)
}).meta(
  {
    id: "PlacementWriteResponse",
    "x-revturbine-schema-persistence": Transient3,
    "x-revturbine-schema-exposure": External3
  }
);
var CtaObjectSchema = z10.object({
  label: z10.string().min(1).max(200).meta(Unrestricted3),
  cta_path_type: CtaPathTypeSchema.meta(Unrestricted3),
  config_fields: z10.record(z10.string(), z10.unknown()).default({}).meta(Unrestricted3),
  /** Semantic role; overrides the path default (ST-1425 REQ-2). */
  role: z10.string().optional().meta(Unrestricted3),
  /** Visual emphasis; overrides the derived default (ST-1425 REQ-4). */
  emphasis: z10.string().optional().meta(Unrestricted3)
}).meta(
  { id: "CtaObject", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementPayloadSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z10.string().min(1).meta({ ...Unrestricted3, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted3, readOnly: true }),
  placement_id: z10.string().min(1).meta(Unrestricted3),
  drag_order: z10.number().int().default(0).meta(Unrestricted3),
  // Plan Filter (spec §3.1.1 Target): OR within each dimension, AND across.
  // Empty arrays = "All" (no filter). Cadence values mirror the selected
  // plans' Plan Variations (free-form strings, e.g. 'monthly' / 'annual').
  target_plan_ids: z10.array(z10.string()).default([]).meta(Unrestricted3),
  target_plan_billing_cadences: z10.array(z10.string()).default([]).meta(Unrestricted3),
  target_segments: z10.array(z10.string()).default([]).meta(Unrestricted3),
  // Optional slot targeting (spec §3.1.1 Surface & Content): empty = "any
  // compatible slot"; hidden for Fixed placements at the UI layer.
  surface_slot_ids: z10.array(z10.string()).default([]).meta(Unrestricted3),
  surface_template_id: z10.string().min(1).meta(Unrestricted3),
  content_fields: z10.record(z10.string(), z10.unknown()).default({}).meta(Unrestricted3),
  cta_list: z10.array(CtaObjectSchema).default([]).meta(Unrestricted3),
  email_delivery: PlacementEmailDeliverySchema.nullable().optional().meta(Unrestricted3),
  max_per_period: z10.number().int().min(0).nullable().default(null).meta(Unrestricted3),
  max_period_unit: PayloadCapPeriodSchema.default("session").meta(Unrestricted3),
  // Days a dismissed payload stays hidden. Null = no dismiss window: what
  // the importer stores for Access Gate and Fixed payloads, which ignore
  // the cooldown (VAL-PLC-06); other categories get 7 from the importer.
  // BL-0518 D-2.
  cooldown_after_dismiss_days: z10.number().int().min(0).nullable().default(null).meta(Unrestricted3),
  // Per-payload remind-me-later (defer) window override, in minutes. Null =
  // inherit the tenant default (`remindLaterMinutes`, 60). Plan 167 REQ-6 / Q-3.
  remind_later_minutes: z10.number().int().min(0).nullable().default(null).meta(Unrestricted3),
  recommendation_strategy: z10.enum(["next_tier_up", "best_value", "custom"]).optional().default("next_tier_up").meta(Unrestricted3),
  recommendation_plan_override: z10.string().optional().meta(Unrestricted3)
}).meta(
  {
    id: "PlacementPayload",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": External3,
    ...PLAYBOOK_SDK_FACETS,
    // KENT-REVIEW (plan 121): defaulted to Bucket 2 on (placement_id, drag_order)
    // — a payload's ordinal within its placement. This is the strongest Bucket-3
    // candidate (reordering a key edit would fork history); if lineage must survive
    // reordering it should become the first Bucket-3 member with its own surrogate,
    // which then needs a REQ-6 carve-out from the "canonical_id drops everywhere".
    ...mintedIdentity()
  }
);
var PlacementPayloadAnchorSchema = makeAnchor("PlacementPayloadAnchor");
var SURFACE_SLOT_STATUS_VALUES = ["live", "idle"];
var SurfaceSlotStatusSchema = z10.enum(SURFACE_SLOT_STATUS_VALUES).meta({ id: "SurfaceSlotStatus", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 });
var SURFACE_SLOT_ROUTE_MAX_LENGTH = 512;
var SURFACE_SLOT_NAME_MAX_LENGTH = 200;
var SURFACE_SLOT_LABEL_MAX_LENGTH = 200;
var SURFACE_SLOT_DESCRIPTION_MAX_LENGTH = 2e3;
var SurfaceSlotKindSchema = z10.enum(["inline", "overlay", "gate"]);
var SurfaceSlotSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  surface_slot_handle: z10.string().min(1).max(200).meta(Unrestricted3),
  surface_type: SurfaceTypeSchema.meta(Unrestricted3),
  surface_template_ids: z10.array(z10.string()).default([]).meta(Unrestricted3),
  // The old field is still present in released SDK read contracts.
  surface_slot_category: z10.enum(["fixed", "gated", "triggered"]).default("fixed").meta(Unrestricted3),
  slot_kind: SurfaceSlotKindSchema.nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /** Timestamp of the evidence that set the kind, separate from the latest slot activity. */
  slot_kind_seen_at: z10.string().datetime().nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /** Authored email slot configuration. In-app discovery never sets this field. */
  channel: PlaybookEmailChannelSlotSchema.nullable().optional().meta(Unrestricted3),
  first_seen: z10.string().datetime().meta({ ...Unrestricted3, readOnly: true }),
  last_seen: z10.string().datetime().meta({ ...Unrestricted3, readOnly: true }),
  /**
   * The app route the slot rendered on (D-30, BL-0207): computed by the
   * SDK's React layer, carried on the slot events' `route` field, and
   * persisted here by ingestion-driven discovery — never by an SDK write.
   * A path only (`/projects/[projectId]`, `/billing/:id`): no origin, query
   * string or fragment, identifier-like segments templated. `null` when no
   * route was observed (non-browser producers, pre-BL-0207 SDKs).
   */
  route: z10.string().min(1).max(SURFACE_SLOT_ROUTE_MAX_LENGTH).nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /**
   * Discovery-owned: the latest sighting's slot name; never authored
   * (BL-0348). Carried on the slot events' `slot_name` field and persisted
   * here by ingestion-driven discovery — the most recent non-empty sighting
   * wins, and a sighting with no name never blanks a stored one. `null`
   * when no sighting has named the slot. Distinct from the Playbook's
   * authored `placement_slots[].label`, which it never feeds.
   */
  slot_name: z10.string().min(1).max(SURFACE_SLOT_NAME_MAX_LENGTH).nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /**
   * Authored (ST-9989): the Playbook's label for the slot, its
   * `placement_slots[].label`. A slot is defined by the customer's app and
   * discovered; this is an annotation on it, not its configuration, and is
   * distinct from discovery's `slot_name`, which it never overwrites.
   * `null` when the Playbook has not labelled the slot.
   */
  label: z10.string().min(1).max(SURFACE_SLOT_LABEL_MAX_LENGTH).nullable().optional().meta(Unrestricted3),
  /**
   * Authored (ST-9989): the Playbook's description of the slot, its
   * `placement_slots[].description`. An annotation, like `label`. `null`
   * when the Playbook has not described the slot.
   */
  description: z10.string().max(SURFACE_SLOT_DESCRIPTION_MAX_LENGTH).nullable().optional().meta(Unrestricted3),
  status: SurfaceSlotStatusSchema.default("idle").meta(Unrestricted3),
  placement_count: z10.number().int().min(0).default(0).meta({ ...Unrestricted3, readOnly: true })
}).meta(
  {
    id: "SurfaceSlot",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": External3,
    ...DISCOVERED_PLAYBOOK_FACETS,
    ...namedIdentity("surface_slot_handle")
  }
);
var PlacementWriteSchema = toWritableSchema(PlacementSchema);
var PayloadWriteSchema = toWritableSchema(PlacementPayloadSchema);
var placementPaths = {
  "/api/config/placement-moments": {
    get: operation({
      operationId: "listDiscoveredPlacementMoments",
      summary: "List observed presentation moments and placements using them in the current Playbook",
      tags: ["placements"],
      requestParams: { query: z10.object({ environment_id: ProductKeyEnvironmentIdSchema.optional() }) },
      responses: {
        "200": { description: "Moments in the selected environment with shared Playbook usage.", content: { "application/json": { schema: DiscoveredPlacementMomentsSchema } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "placement-moments", schemaName: "DiscoveredPlacementMoments" }
    })
  },
  "/api/placement-anchors": {
    get: operation({
      operationId: "listPlacementAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List placement anchors (identity registry)",
      tags: ["placements"],
      responses: {
        "200": { description: "Placement anchor list", content: { "application/json": { schema: ListEnvelope(PlacementAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "placement-anchors", persistence: { table: "placements", mode: "list" } }
    })
  },
  "/api/placements": {
    get: operation({
      operationId: "listPlacements",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List placements",
      tags: ["placements"],
      responses: { "200": { description: "Placement list", content: { "application/json": { schema: ListEnvelope(PlacementSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPlacement",
      summary: "Create placement",
      tags: ["placements"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(PlacementSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: PlacementWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "create" } }
    })
  },
  "/api/placements/{placementId}": {
    get: operation({
      operationId: "getPlacement",
      requestParams: { path: z10.object({ placementId: z10.string() }) },
      summary: "Get placement",
      tags: ["placements"],
      responses: { "200": { description: "Placement detail", content: { "application/json": { schema: PlacementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updatePlacement",
      requestParams: { path: z10.object({ placementId: z10.string() }) },
      summary: "Update placement",
      tags: ["placements"],
      requestBody: { required: true, content: { "application/json": { schema: PlacementWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: PlacementWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlacement",
      requestParams: { path: z10.object({ placementId: z10.string() }) },
      summary: "Delete placement",
      tags: ["placements"],
      responses: { "204": { description: "Deleted" }, default: { description: "Error", content: { "application/json": { schema: ErrorEnvelope } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "delete" } }
    })
  },
  "/api/placements/{placementId}/duplicate": {
    post: operation({
      operationId: "duplicatePlacement",
      requestParams: { path: z10.object({ placementId: z10.string() }) },
      summary: "Duplicate placement",
      tags: ["placements"],
      responses: { "201": { description: "Duplicated", content: { "application/json": { schema: PlacementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "duplicate" } }
    })
  },
  "/api/placements/reorder": {
    post: operation({
      operationId: "reorderPlacements",
      summary: "Reorder placements within category",
      tags: ["placements"],
      requestBody: { required: true, content: { "application/json": { schema: z10.object({ category: PlacementCategorySchema, ids: z10.array(z10.string()) }) } } },
      responses: { "200": { description: "Reordered" } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "reorder" } }
    })
  },
  "/api/placement-payload-anchors": {
    get: operation({
      operationId: "listPlacementPayloadAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List placement payload anchors (identity registry)",
      tags: ["placements"],
      responses: {
        "200": { description: "Placement payload anchor list", content: { "application/json": { schema: ListEnvelope(PlacementPayloadAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "placement-payload-anchors", persistence: { table: "placementPayloads", mode: "list" } }
    })
  },
  "/api/placements/{placementId}/payloads": {
    get: operation({
      operationId: "listPlacementPayloads",
      requestParams: { path: z10.object({ placementId: z10.string() }), query: ListQueryParamsSchema },
      summary: "List placement payloads",
      tags: ["placements"],
      responses: { "200": { description: "Payload list", content: { "application/json": { schema: ListEnvelope(PlacementPayloadSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placement-payloads", persistence: { table: "placementPayloadVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPlacementPayload",
      requestParams: { path: z10.object({ placementId: z10.string() }) },
      summary: "Create placement payload",
      tags: ["placements"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(PlacementPayloadSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: PlacementPayloadSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placement-payloads", persistence: { table: "placementPayloadVersions", mode: "create" } }
    })
  },
  "/api/placement-payloads/{payloadId}": {
    patch: operation({
      operationId: "updatePlacementPayload",
      requestParams: { path: z10.object({ payloadId: z10.string() }) },
      summary: "Update placement payload",
      tags: ["placements"],
      requestBody: { required: true, content: { "application/json": { schema: PayloadWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: PlacementPayloadSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placement-payloads", persistence: { table: "placementPayloadVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlacementPayload",
      requestParams: { path: z10.object({ payloadId: z10.string() }) },
      summary: "Delete placement payload",
      tags: ["placements"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "placement-payloads", persistence: { table: "placementPayloadVersions", mode: "delete" } }
    })
  },
  "/api/surface-slots": {
    get: operation({
      operationId: "listSurfaceSlots",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List auto-discovered surface slots",
      tags: ["placements"],
      responses: { "200": { description: "Surface slot list", content: { "application/json": { schema: ListEnvelope(SurfaceSlotSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "surface-slots", persistence: { table: "surfaceSlots", mode: "list" } }
    })
  }
};

// scaffold/src/core/record.ts
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// scaffold/src/core/cta-resolution.ts
function copyCtaConfig(config) {
  if (!isRecord(config)) return {};
  return Object.fromEntries(Object.entries(config).filter((entry) => typeof entry[1] === "string"));
}
var EMPHASES = ["primary", "secondary", "link"];
var UI_PATH_ACTION_TO_CTA_PATH = Object.freeze({
  open_checkout_modal: "open_checkout",
  navigate_to_plans: "view_plans",
  open_placement: "open_rt_placement"
});
function nonEmptyString(value) {
  return typeof value === "string" && value.length > 0 ? value : void 0;
}
function templateComponentType(templateId, customTemplates2) {
  const builtIn = BUILT_IN_TEMPLATE_COMPONENT_TYPES[templateId];
  if (builtIn) return builtIn;
  const custom = (customTemplates2 ?? []).find((t) => t.id === templateId);
  return typeof custom?.surface_type === "string" ? resolveComponentType(custom.surface_type) : void 0;
}
function isNotificationComponentType(componentType) {
  return componentType !== void 0 && NOTIFICATION_COMPONENT_TYPES.includes(componentType);
}
function isInAppComponentType(componentType) {
  return componentType !== void 0 && !OUT_OF_APP_COMPONENT_TYPES.includes(componentType);
}
function defaultRoleForPath(path, componentType) {
  const type = path ?? "dismiss";
  if (type === "dismiss") return isNotificationComponentType(componentType) ? "dismiss" : "not_now";
  return CTA_PATH_DEFAULT_ROLES[type];
}
function customPathDefinition(cta, uiPaths) {
  if (cta.path !== "custom") return void 0;
  const handle = nonEmptyString(cta.config?.handle);
  return handle ? (uiPaths ?? []).find((p) => p.name === handle) : void 0;
}
function inheritedCtaRole(cta, ctx) {
  if (cta.path === "custom") {
    const definition = customPathDefinition(cta, ctx.uiPaths);
    if (!definition) return void 0;
    if (nonEmptyString(definition.role)) return definition.role;
    const actionType = definition.action_type;
    if (!actionType || actionType === "custom") return void 0;
    return defaultRoleForPath(UI_PATH_ACTION_TO_CTA_PATH[actionType] ?? actionType, ctx.componentType);
  }
  return defaultRoleForPath(cta.path, ctx.componentType);
}
function resolveCtaRole(cta, ctx) {
  const inherited = inheritedCtaRole(cta, ctx);
  const authored = nonEmptyString(cta.role);
  if (authored) return { role: authored, role_overridden: authored !== inherited };
  return inherited ? { role: inherited, role_overridden: false } : { role_overridden: false };
}
function deriveCtaEmphases(entries) {
  let primaryTaken = entries.some((e) => e.emphasis === "primary");
  return entries.map((entry) => {
    if (entry.emphasis && EMPHASES.includes(entry.emphasis)) return entry.emphasis;
    if (entry.role && LINK_CTA_ROLES.includes(entry.role)) return "link";
    if (!primaryTaken) {
      primaryTaken = true;
      return "primary";
    }
    return "secondary";
  });
}
function normalizeCtaPath(cta) {
  if (!cta?.path) return { type: "dismiss" };
  const rawPath = cta.path;
  const config = cta.config ?? {};
  if (rawPath === "open_checkout") {
    return {
      type: "open_checkout",
      plan_handle: typeof config.purchase === "string" ? config.purchase : void 0
    };
  }
  if (rawPath === "view_plans") return { type: "view_plans" };
  if (rawPath === "open_rt_placement") {
    return {
      type: "open_rt_placement",
      placement_handle: typeof config.placement_handle === "string" ? config.placement_handle : void 0
    };
  }
  return { type: rawPath, ...config };
}
function readAuthoredCta(raw, source) {
  if (!isRecord(raw) || typeof raw.label !== "string") return void 0;
  return {
    label: raw.label,
    ...nonEmptyString(raw.path) ? { path: raw.path } : {},
    ...isRecord(raw.config) ? { config: raw.config } : {},
    ...nonEmptyString(raw.role) ? { role: raw.role } : {},
    ...nonEmptyString(raw.emphasis) ? { emphasis: raw.emphasis } : {},
    source
  };
}
function surfaceAuthorsCtas(surface) {
  return isRecord(surface) && Array.isArray(surface.ctas) && surface.ctas.length > 0;
}
function surfaceAuthorsLegacyLabel(surface) {
  return isRecord(surface) && isRecord(surface.fields) && typeof surface.fields.cta_label === "string" && surface.fields.cta_label.length > 0;
}
function authoredSurfaceCtas(surface) {
  if (!isRecord(surface)) return [];
  if (surfaceAuthorsCtas(surface)) {
    return surface.ctas.map((c) => readAuthoredCta(c, "surface")).filter((c) => c !== void 0);
  }
  if (surfaceAuthorsLegacyLabel(surface)) {
    return [{ label: surface.fields.cta_label, source: "fields" }];
  }
  return [];
}
function blockAuthorsCtas(content) {
  return isRecord(content) && Array.isArray(content.ctas) && content.ctas.length > 0;
}
function blockAuthorsLegacyLabels(content) {
  return isRecord(content) && (typeof content.cta_label === "string" || typeof content.secondary_cta_label === "string");
}
function resolveCtas(authored, ctx) {
  const capped = authored.slice(0, MAX_SURFACE_CTAS);
  const roles = capped.map((cta) => resolveCtaRole(cta, ctx));
  const emphases = deriveCtaEmphases(capped.map((cta, i) => ({ role: roles[i].role, emphasis: cta.emphasis })));
  return capped.map((cta, i) => ({
    label: cta.label,
    path: normalizeCtaPath(cta),
    config: copyCtaConfig(cta.config),
    ...roles[i].role ? { role: roles[i].role } : {},
    role_overridden: roles[i].role_overridden,
    emphasis: emphases[i]
  }));
}
function ctaAuthoringIssues(ctas, templateId, componentType, uiPaths) {
  if (!ctas.some((c) => c.role !== void 0 || c.emphasis !== void 0)) return [];
  const issues = [];
  let primarySeen = false;
  ctas.forEach((cta, index) => {
    if (cta.emphasis === "primary") {
      if (primarySeen) {
        issues.push({ index, field: "emphasis", message: `Only one CTA on a surface can have emphasis "primary"; CTA ${index + 1} ("${cta.label}") is a second one.` });
      }
      primarySeen = true;
    }
    if (cta.role === "dismiss" && componentType !== void 0 && !isNotificationComponentType(componentType)) {
      issues.push({ index, field: "role", message: `CTA ${index + 1} ("${cta.label}") has role "dismiss", which is only allowed on notification-style templates (banner, toast); template "${templateId}" is not one. Use "not_now" or the close icon.` });
    }
    if (cta.path === "custom" && cta.role === void 0) {
      const handle = nonEmptyString(cta.config?.handle);
      const resolvable = handle !== void 0 && (uiPaths === void 0 || inheritedCtaRole(cta, { componentType, uiPaths }) !== void 0);
      if (!resolvable) {
        issues.push({ index, field: "role", message: `CTA ${index + 1} ("${cta.label}") uses a custom path with no role: set a role on the button or on its custom path definition.` });
      }
    }
  });
  return issues;
}

// scaffold/src/core/helpers.ts
function normalizeEventType(value) {
  const compact = String(value || "").trim().toLowerCase().replace(/\s+/g, "_").replace(/-+/g, "_");
  if (!compact) return "unknown_event";
  switch (compact) {
    case "pageview":
    case "page_view":
      return "clickstream_page_view";
    case "click":
      return "clickstream_click";
    case "doc_view":
      return "clickstream_doc_view";
    case "checkout_completed":
      return "clickstream_checkout_completed";
    // `payment_failed` was namespaced here until plan 228 R-2 declared it
    // platform vocabulary (webhook_derived) that the SDK must emit RAW, and
    // `checkout_started` until plan 282 TASK-8 declared it on sdk_client. The
    // customer-track collision those cases guarded against is now handled by
    // `namespacePlatformCollision` on the generic track() lane, derived from
    // the taxonomy instead of hardcoded — track('checkout_started') still
    // lands as `clickstream_checkout_started`; only the typed path sends it raw.
    default:
      return compact;
  }
}
function categoryBucket(category) {
  const normalized = String(category || "").trim().toLowerCase();
  if (!normalized) return 99;
  if (normalized.includes("gated") || normalized.includes("entitlement")) return 0;
  if (normalized.includes("fixed")) return 1;
  if (normalized.includes("usage") || normalized.includes("credit") || normalized.includes("seat") || normalized.includes("quota")) return 2;
  if (normalized.includes("trial")) return 2;
  if (normalized.includes("conversion") || normalized.includes("expansion") || normalized.includes("upsell")) return 4;
  if (normalized.includes("retention") || normalized.includes("winback") || normalized.includes("churn")) return 4;
  return 99;
}

// scaffold/src/core/validation/environment-price-links.ts
var KINDS = [
  { list: "plan_variations", objectType: "plan_variation", label: "plan variation" },
  { list: "addon_variations", objectType: "addon_variation", label: "add-on variation" }
];
function finding(code, target, message) {
  const entry = getCatalogEntry(code);
  return {
    code,
    severity: entry?.severity ?? "warning",
    targetRef: { studio: "plans-entitlements", ...target },
    message,
    ...entry?.specRef ? { specRef: entry.specRef } : {}
  };
}
function currentRows(graph, kind) {
  const rows = graph[kind.list];
  return Array.isArray(rows) ? rows.filter((row) => isRecord(row) && row.is_current !== false) : [];
}
function needsOverride(row) {
  return row.price_source !== "clerk" && Number(row.price_amount) > 0;
}
function checkEnvironmentPriceLinks(graph, tenantEnvironments, settings) {
  const raw = settings === void 0 ? graph.environments : settings;
  const section = isRecord(raw) && !Array.isArray(raw) ? raw : {};
  const findings = [];
  const bound = /* @__PURE__ */ new Map();
  for (const [environment, config] of Object.entries(section)) {
    const target = { object_type: "environment", object_id: environment };
    if (environment === PRODUCTION_ENVIRONMENT_NAME) {
      findings.push(finding(
        "VAL-ENV-02",
        { ...target, path: ["environments", environment] },
        "The environments section cannot name 'production': a production price link is the variation's own stripe_price_id."
      ));
      continue;
    }
    const problem = environmentNameProblem(environment);
    if (problem) {
      findings.push(finding(
        "VAL-ENV-02",
        { ...target, path: ["environments", environment] },
        `The environments section names an environment that cannot exist: ${problem}.`
      ));
      continue;
    }
    const links = isRecord(config) && isRecord(config.price_links) ? config.price_links : {};
    const priceOwner = /* @__PURE__ */ new Map();
    for (const kind of KINDS) {
      const entries = links[kind.list];
      if (!Array.isArray(entries)) continue;
      const rows = currentRows(graph, kind);
      const seen = /* @__PURE__ */ new Set();
      entries.forEach((entry, index) => {
        if (!isRecord(entry)) return;
        const handle = String(entry.handle ?? "");
        const price = String(entry.stripe_price_id ?? "");
        const where = {
          object_type: kind.objectType,
          object_id: handle,
          field: "stripe_price_id",
          path: ["environments", environment, "price_links", kind.list, index]
        };
        if (seen.has(handle)) {
          findings.push(finding(
            "VAL-ENV-04",
            where,
            `Environment '${environment}' lists ${kind.label} '${handle}' more than once.`
          ));
          return;
        }
        seen.add(handle);
        const row = rows.find((candidate) => candidate.handle === handle);
        if (!row) {
          findings.push(finding(
            "VAL-ENV-03",
            where,
            `Environment '${environment}' sets a price for ${kind.label} '${handle}', which does not exist.`
          ));
          return;
        }
        if (row.price_source === "clerk") {
          findings.push(finding(
            "VAL-ENV-06",
            where,
            `Environment '${environment}' sets a Stripe price for ${kind.label} '${handle}', which is not billed through Stripe.`
          ));
          return;
        }
        if (price !== "" && row.stripe_price_id === price) {
          findings.push(finding(
            "VAL-ENV-05",
            where,
            `Environment '${environment}' uses the production price '${price}' for ${kind.label} '${handle}'. Use that environment's own sandbox price.`
          ));
          return;
        }
        const owner = priceOwner.get(price);
        if (owner !== void 0) {
          findings.push(finding(
            "VAL-ENV-04",
            where,
            `Environment '${environment}' uses price '${price}' for both ${owner} and ${kind.label} '${handle}'.`
          ));
          return;
        }
        priceOwner.set(price, `${kind.label} '${handle}'`);
        const key = `${environment}
${kind.list}`;
        bound.set(key, (bound.get(key) ?? /* @__PURE__ */ new Set()).add(handle));
      });
    }
  }
  const environments = new Set(
    (tenantEnvironments ?? Object.keys(section)).filter((name) => environmentNameProblem(name) === null)
  );
  for (const environment of environments) {
    for (const kind of KINDS) {
      const handles = bound.get(`${environment}
${kind.list}`);
      for (const row of currentRows(graph, kind)) {
        const handle = typeof row.handle === "string" ? row.handle : "";
        if (handle === "" || !needsOverride(row) || handles?.has(handle)) continue;
        findings.push(finding(
          "VAL-ENV-01",
          { object_type: kind.objectType, object_id: handle, field: "stripe_price_id" },
          `The ${kind.label} '${handle}' has no Stripe price for environment '${environment}', so it cannot be bought there.`
        ));
      }
    }
  }
  return findings;
}

// scaffold/src/entitlements/controllers/purchased-allowance.ts
function hasCreditResetPeriod(fields) {
  return fields.reset_period !== void 0 && fields.reset_period !== null;
}
function allowancePeriod(kind, fields, billingPeriod) {
  if (kind === "seat") return "seat";
  const raw = kind === "credits" ? fields.reset_period : fields.period_scope;
  if (raw === "billing_period" || raw === "per_billing_period") {
    if (billingPeriod === "monthly") return "month";
    if (billingPeriod === "annual") return "year";
    return void 0;
  }
  if (typeof raw !== "string" || raw === "") return void 0;
  if (raw === "per_6_hours" || raw === "six_hours") return "six_hours";
  return raw.startsWith("per_") ? raw.slice(4) : raw;
}
function assertCompatibleAllowances(a, b, aBillingPeriod, bBillingPeriod) {
  const aPeriod = allowancePeriod(a.kind, a.fields, aBillingPeriod);
  const bPeriod = allowancePeriod(b.kind, b.fields, bBillingPeriod);
  if (a.kind !== b.kind || aPeriod === void 0 || aPeriod !== bPeriod || (a.fields.allocation ?? "account") !== (b.fields.allocation ?? "account") || (a.fields.instance ?? "") !== (b.fields.instance ?? "") || (a.fields.seat_type_id ?? "") !== (b.fields.seat_type_id ?? "")) {
    throw new Error(`Incompatible purchased allowances: ${a.ruleId} and ${b.ruleId} require matching periods and scopes`);
  }
}

// scaffold/src/segments/controllers/builtin-dimensions.ts
var BUILTIN_SEGMENT_HANDLE_PREFIX = "rt.";
var BUILTIN_TRAIT_KEY_PREFIX = "rt_";
var MAX_HANDLE_LENGTH = 100;
function dimension(key, name, legacyAbbr, values, opts = {}) {
  const legacyPrefix = `seg:${legacyAbbr}:`;
  return {
    key,
    name,
    traitKey: `${BUILTIN_TRAIT_KEY_PREFIX}${key}`,
    dimensionId: `${BUILTIN_SEGMENT_HANDLE_PREFIX}${key}`,
    vocabulary: opts.vocabulary ?? "closed",
    values: values.map(([value, valueName, legacyValue]) => ({
      value,
      name: valueName,
      legacyPickerId: `${legacyPrefix}${legacyValue ?? value}`
    })),
    ...opts.fallback !== void 0 ? { fallback: opts.fallback } : {},
    legacyPrefix,
    retiredValues: (opts.retired ?? []).map(([value, valueName, readsAs]) => ({
      value,
      name: valueName,
      legacyPickerId: `${legacyPrefix}${value}`,
      readsAs
    }))
  };
}
var BUILTIN_DIMENSIONS = [
  dimension("registration_state", "Registration State", "reg", [
    ["unregistered", "Unregistered"],
    ["registered", "Registered"]
  ]),
  dimension(
    "activity_level",
    "Activity State",
    "act",
    [
      ["new", "New"],
      ["high", "High Activity"],
      ["medium", "Medium Activity"],
      ["low", "Low Activity"],
      ["inactive", "Inactive"]
    ],
    { fallback: "new" }
  ),
  dimension(
    "subscription_state",
    "Subscription State",
    "sub",
    [
      ["none", "None"],
      ["trial", "Trial"],
      ["paid", "Paid"],
      ["cancelled", "Cancelled"]
    ],
    { fallback: "none" }
  ),
  dimension(
    "trial_type",
    "Trial Type",
    "trial",
    [
      ["none", "Not in trial"],
      ["free_trial", "Free trial", "free"],
      ["reverse_trial", "Reverse trial", "reverse"]
    ],
    { fallback: "none" }
  ),
  dimension("seat_type", "Seat Type", "seat", [], { vocabulary: "seat_type" }),
  dimension("buyer_role", "Buyer Role", "role", [
    ["buyer", "Buyer"],
    ["non_buyer", "Non-buyer"]
  ]),
  dimension(
    "email_type",
    "Email Type",
    "email",
    [
      ["business", "Business email"],
      ["personal", "Personal email"]
    ],
    // ST-1810 (Kent, 2026-12-29): "Unknown shouldn't be allowed, default is
    // business." `unknown` left the vocabulary; where it is still stored or
    // delivered it reads as `business`.
    { fallback: "business", retired: [["unknown", "Unknown", "business"]] }
  ),
  dimension(
    "billing_health",
    "Billing Health",
    "bill",
    [
      ["no_billing", "No billing", "none"],
      ["good_standing", "Good standing", "good"],
      ["trial_payment_method_attached", "Trial \u2014 payment method attached", "trial_pm"],
      ["payment_method_missing", "Payment method missing", "pm_missing"],
      ["payment_failed", "Payment failed", "failed"],
      ["payment_overdue", "Payment overdue", "overdue"],
      ["cancelled", "Cancelled"]
    ],
    { fallback: "no_billing" }
  ),
  dimension("region", "Country / Region", "geo", [
    ["us_canada", "US / Canada"],
    ["europe", "Europe"],
    ["rest_of_world", "Rest of World", "row"]
  ]),
  dimension(
    "device_type",
    "Device Type",
    "dev",
    [
      ["desktop", "Desktop"],
      ["mobile", "Mobile"],
      ["tablet", "Tablet"],
      ["unknown", "Unknown"]
    ],
    { fallback: "unknown" }
  )
];
var BY_KEY = new Map(
  BUILTIN_DIMENSIONS.map((d) => [d.key, d])
);
function isBuiltinDimensionKey(key) {
  return BY_KEY.has(key);
}
function getBuiltinDimension(key) {
  const found = BY_KEY.get(key);
  if (!found) throw new Error(`Unknown built-in dimension '${key}'`);
  return found;
}
function isRetiredBuiltinDimensionValue(key, value) {
  return getBuiltinDimension(key).retiredValues.some((v) => v.value === value);
}
function builtinSegmentHandle(key, value) {
  return `${BUILTIN_SEGMENT_HANDLE_PREFIX}${key}.${value}`;
}
function isReservedSegmentHandle(handle) {
  return handle.startsWith(BUILTIN_SEGMENT_HANDLE_PREFIX);
}
function isBuiltinDimensionValue(key, value) {
  const dim = getBuiltinDimension(key);
  if (dim.vocabulary === "closed") return dim.values.some((v) => v.value === value);
  return HANDLE_PATTERN.test(value) && builtinSegmentHandle(key, value).length <= MAX_HANDLE_LENGTH;
}
function parseBuiltinSegmentHandle(handle) {
  if (!isReservedSegmentHandle(handle)) return void 0;
  const rest = handle.slice(BUILTIN_SEGMENT_HANDLE_PREFIX.length);
  const dot = rest.indexOf(".");
  if (dot <= 0) return void 0;
  const key = rest.slice(0, dot);
  const value = rest.slice(dot + 1);
  if (!isBuiltinDimensionKey(key)) return void 0;
  if (isBuiltinDimensionValue(key, value)) return { key, value };
  return isRetiredBuiltinDimensionValue(key, value) ? { key, value, retired: true } : void 0;
}
function isGeneratedBuiltinSegment(segment) {
  if (typeof segment.handle !== "string") return false;
  const parsed = parseBuiltinSegmentHandle(segment.handle);
  if (!parsed) return false;
  const dim = getBuiltinDimension(parsed.key);
  if (segment.dimension_id !== dim.dimensionId) return false;
  if (segment.experiment_handle !== void 0 && segment.experiment_handle !== null) return false;
  const predicates = segment.predicates;
  if (!Array.isArray(predicates) || predicates.length !== 1) return false;
  const [p] = predicates;
  if (!p || typeof p !== "object") return false;
  const { field, operator, value } = p;
  return field === dim.traitKey && operator === "eq" && value === parsed.value;
}
var LEGACY_BY_ID = new Map(
  BUILTIN_DIMENSIONS.flatMap(
    (d) => (
      // Retired values keep their mapping: a stored legacy id must still resolve
      // to the (retired, never-matching) handle rather than vanish.
      [...d.values, ...d.retiredValues].map((v) => [v.legacyPickerId, builtinSegmentHandle(d.key, v.value)])
    )
  )
);

// scaffold/src/segments/controllers/segment-mode.ts
var SEGMENT_MODES = ["basic", "advanced"];
var BUILTIN_TRAIT_PREFIX = "rt_";
var BUILTIN_DIMENSION_PREFIX = "rt.";
function isBasicSegmentOperator(operator) {
  return operator === "eq" || operator === "in";
}
function isSegmentMode(value) {
  return value === "basic" || value === "advanced";
}
function dimensionKeyForField(field) {
  return field.startsWith(BUILTIN_TRAIT_PREFIX) && field.length > BUILTIN_TRAIT_PREFIX.length ? BUILTIN_DIMENSION_PREFIX + field.slice(BUILTIN_TRAIT_PREFIX.length) : field;
}
function predicatesOf(segment) {
  const raw = segment.predicates;
  if (!Array.isArray(raw)) return [];
  return raw.filter((p) => typeof p === "object" && p !== null);
}
function inferSegmentMode(segment) {
  return predicatesOf(segment).every((p) => isBasicSegmentOperator(p.operator)) ? "basic" : "advanced";
}
function classifySegment(segment) {
  const predicates = predicatesOf(segment);
  const fields = [];
  for (const p of predicates) {
    if (typeof p.field === "string" && !fields.includes(p.field)) fields.push(p.field);
  }
  const explicit = isSegmentMode(segment.mode) ? segment.mode : void 0;
  const mode = explicit ?? inferSegmentMode(segment);
  const declaredDimensionId = typeof segment.dimension_id === "string" && segment.dimension_id.length > 0 ? segment.dimension_id : void 0;
  const dimensionDerived = mode === "basic" && fields.length === 1;
  const dimensionKey = dimensionDerived ? dimensionKeyForField(fields[0]) : declaredDimensionId;
  return {
    mode,
    modeInferred: explicit === void 0,
    dimensionKey,
    dimensionDerived,
    fields,
    declaredDimensionId,
    dimensionMismatch: dimensionDerived && declaredDimensionId !== void 0 && declaredDimensionId !== dimensionKey
  };
}
function basicModeViolations(segment) {
  if (segment.mode !== "basic") return [];
  const raw = Array.isArray(segment.predicates) ? segment.predicates : [];
  const out = [];
  raw.forEach((p, index) => {
    const operator = typeof p === "object" && p !== null ? p.operator : void 0;
    if (!isBasicSegmentOperator(operator)) out.push({ index, operator: String(operator) });
  });
  return out;
}

// scaffold/src/entitlements/controllers/purchased-configuration.ts
function identity(row) {
  return String(row.unique_handle ?? row.handle ?? row.id ?? "");
}
function matchesIdentity(row, key) {
  return typeof key === "string" && [row.unique_handle, row.handle, row.id].includes(key);
}
function purchasedConfigurationIssues(graph) {
  const candidates = [];
  for (const row of graph.entitlement_rules ?? []) {
    const entitlement = (graph.entitlements ?? []).find((e) => matchesIdentity(e, row.entitlement_id));
    const kind = String(entitlement?.type ?? row.kind ?? "");
    if (!["seat", "usage_limit", "credits"].includes(kind)) continue;
    if (kind === "credits" && !hasCreditResetPeriod(row)) continue;
    const rule = { ruleId: String(row.handle ?? row.id ?? ""), kind, fields: row };
    const common = {
      rule,
      entitlement: String(row.entitlement_id ?? ""),
      segments: Array.isArray(row.segment_ids) ? row.segment_ids.filter((s) => typeof s === "string") : []
    };
    for (const target of Array.isArray(row.targets) ? row.targets : []) {
      if (!isRecord(target)) continue;
      if (target.kind === "plan") candidates.push({ ...common, purchased: false });
      if (target.kind === "plan_variation") {
        const variation = (graph.plan_variations ?? []).find((v) => matchesIdentity(v, target.id));
        candidates.push({
          ...common,
          purchased: false,
          variationSegment: typeof variation?.segment_handle === "string" ? variation.segment_handle : void 0,
          billingPeriod: typeof variation?.billing_period === "string" ? variation.billing_period : void 0
        });
      }
      if (target.kind === "addon") {
        const addon = (graph.addons ?? []).find((a) => matchesIdentity(a, target.id));
        const handle = addon ? identity(addon) : String(target.id ?? "");
        const variations = (graph.addon_variations ?? []).filter((v) => v.addon_handle === handle || v.addon_id === target.id || addon && typeof addon.id === "string" && v.addon_id === addon.id);
        candidates.push({ ...common, purchased: true, addon: handle });
        for (const variation of variations) candidates.push({
          ...common,
          purchased: true,
          addon: handle,
          variation: identity(variation),
          billingPeriod: typeof variation.billing_period === "string" ? variation.billing_period : void 0
        });
      }
      if (target.kind === "addon_variation") {
        const variation = (graph.addon_variations ?? []).find((v) => matchesIdentity(v, target.id));
        if (!variation) continue;
        const addon = (graph.addons ?? []).find((a) => matchesIdentity(a, variation.addon_handle ?? variation.addon_id));
        candidates.push({
          ...common,
          purchased: true,
          addon: addon ? identity(addon) : String(variation.addon_handle ?? variation.addon_id ?? ""),
          variation: identity(variation),
          billingPeriod: typeof variation.billing_period === "string" ? variation.billing_period : void 0
        });
      }
    }
  }
  const issues = /* @__PURE__ */ new Map();
  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const a = candidates[i];
      const b = candidates[j];
      if (a.entitlement !== b.entitlement || !a.purchased && !b.purchased) continue;
      if (a.purchased && b.purchased && a.addon === b.addon && (a.variation === b.variation || a.variation === void 0 || b.variation === void 0)) continue;
      const constraints = [
        a.segments,
        b.segments,
        ...a.variationSegment ? [[a.variationSegment]] : [],
        ...b.variationSegment ? [[b.variationSegment]] : []
      ];
      if (constraints.some((left, index) => constraints.slice(index + 1).some((right) => !segmentsCanCoapply(left, right, graph)))) continue;
      try {
        assertCompatibleAllowances(a.rule, b.rule, a.billingPeriod, b.billingPeriod);
      } catch (error) {
        const key = [a.rule.ruleId, b.rule.ruleId].sort().join(":");
        issues.set(key, {
          ruleId: a.rule.ruleId,
          otherRuleId: b.rule.ruleId,
          message: error instanceof Error ? error.message : "Incompatible purchased allowances"
        });
      }
    }
  }
  return [...issues.values()];
}
function segmentsCanCoapply(a, b, graph) {
  const byDimension = (handles) => {
    const groups = /* @__PURE__ */ new Map();
    const uncertain = /* @__PURE__ */ new Set();
    for (const handle of handles) {
      const segment = (graph.segments ?? []).find((s) => matchesIdentity(s, handle));
      const dimension2 = (segment ? classifySegment(segment).dimensionKey : void 0) ?? "";
      const builtin = BUILTIN_DIMENSIONS.find((d) => d.dimensionId === dimension2);
      const predicates = Array.isArray(segment?.predicates) ? segment.predicates : [];
      const predicate = predicates.length === 1 && isRecord(predicates[0]) ? predicates[0] : void 0;
      if (!builtin || predicate?.operator !== "eq" || predicate.field !== builtin.traitKey || typeof predicate.value !== "string" || handle !== builtinSegmentHandle(builtin.key, predicate.value)) {
        uncertain.add(dimension2);
        continue;
      }
      const group = groups.get(dimension2) ?? /* @__PURE__ */ new Set();
      group.add(handle);
      groups.set(dimension2, group);
    }
    for (const dimension2 of uncertain) groups.delete(dimension2);
    return groups;
  };
  const left = byDimension(a);
  const right = byDimension(b);
  for (const [dimension2, values] of left) {
    const others = right.get(dimension2);
    if (others && ![...values].some((value) => others.has(value))) return false;
  }
  return true;
}

// scaffold/src/entitlements/models/schema.ts
import { z as z11 } from "zod";
var { Unrestricted: Unrestricted4 } = DataClassification;
var { Persisted: Persisted3, Transient: Transient4 } = SchemaPersistence;
var { Internal: Internal3, External: External4 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS2 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PENDING_PLAYBOOK_FACETS2 = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false
});
var UsagePeriodScopeSchema = z11.enum(["per_month", "per_year", "per_billing_period", "lifetime", "concurrent", "per_instance", "per_second", "per_minute", "per_hour", "per_6_hours", "per_day", "per_week"]).meta(
  { id: "UsagePeriodScope", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var UsageAllocationSchema = z11.enum(["account_pool", "per_instance", "per_user", "per_user_pooled"]).meta(
  { id: "UsageAllocation", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementGrantStatusSchema = z11.enum(ENTITLEMENT_STATUS_VALUES).meta(
  { id: "EntitlementGrantStatus", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementGrantSourceSchema = z11.enum(["rule", "user_context", "override"]).meta(
  { id: "EntitlementGrantSource", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EnforcementModeSchema = z11.enum(["hard_block", "block_with_upsell", "degrade", "allow_overage"]).meta(
  { id: "EnforcementMode", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementGrantSchema = z11.object({
  entitlement_id: z11.string().min(1).meta(Unrestricted4),
  entitlement_handle: z11.string().min(1).meta(Unrestricted4),
  status: EntitlementGrantStatusSchema.meta(Unrestricted4),
  limit: z11.number().optional().meta(Unrestricted4),
  used: z11.number().optional().meta(Unrestricted4),
  allocation: UsageAllocationSchema.optional().meta(Unrestricted4),
  enforcement: EnforcementModeSchema.optional().meta(Unrestricted4),
  /** How this grant was derived. */
  source: EntitlementGrantSourceSchema.optional().meta(Unrestricted4),
  // ── Derivation context (populated when source = 'rule') ──
  /** The plan that activated this rule-derived grant. */
  plan_id: z11.string().optional().meta(Unrestricted4),
  /** The segment that matched for this rule-derived grant. */
  segment_id: z11.string().optional().meta(Unrestricted4),
  /** The seat type that qualified this grant (when allocation is per-seat). */
  seat_type_id: z11.string().optional().meta(Unrestricted4),
  /** The entitlement rule id that produced this grant. */
  rule_id: z11.string().optional().meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementGrant",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External4,
    ...DataClassification.Operational
  }
);
var EntitlementGrantSetSchema = z11.object({
  account: z11.record(z11.string(), EntitlementGrantSchema).optional().meta(Unrestricted4),
  instance: z11.record(z11.string(), EntitlementGrantSchema).optional().meta(Unrestricted4),
  user: z11.record(z11.string(), EntitlementGrantSchema).optional().meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementGrantSet",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External4,
    ...DataClassification.Operational
  }
);
var RuleVisibilitySchema = z11.enum(["public", "non_public"]).meta(
  { id: "RuleVisibility", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleTargetKindSchema = z11.enum(["plan", "plan_variation", "addon", "addon_variation"]).meta(
  { id: "EntitlementRuleTargetKind", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleTargetSchema = z11.object({
  kind: EntitlementRuleTargetKindSchema.meta(Unrestricted4),
  id: z11.string().min(1).meta(Unrestricted4)
}).meta(
  { id: "EntitlementRuleTarget", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRulePeriodUnitSchema = z11.enum(["month", "day", "week", "quarter", "year", "billing_period", "hour", "six_hours"]).meta(
  { id: "EntitlementRulePeriodUnit", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z11.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  name: NameField.meta(Unrestricted4),
  handle: HandleField.refine((handle) => handle !== "all", { message: "The handle all is reserved for the catch-all Access Gate." }).meta(Unrestricted4),
  customer_facing_description: z11.string().max(500).optional().meta(Unrestricted4),
  type: EntitlementTypeSchema.meta(Unrestricted4),
  unit: z11.string().max(100).optional().meta(Unrestricted4),
  period_scope: UsagePeriodScopeSchema.optional().meta(Unrestricted4),
  allocation: UsageAllocationSchema.optional().meta(Unrestricted4),
  tier_definitions: z11.array(z11.object({
    name: z11.string(),
    handle: z11.string(),
    description: z11.string().optional()
  })).optional().meta(Unrestricted4),
  sort_order: z11.number().int().default(0).meta(Unrestricted4),
  metadata: MetadataField.meta(Unrestricted4)
}).meta(
  {
    id: "Entitlement",
    "x-revturbine-schema-persistence": Persisted3,
    "x-revturbine-schema-exposure": External4,
    ...PLAYBOOK_SDK_FACETS2,
    ...namedIdentity()
  }
);
var EntitlementAnchorSchema = makeAnchor("EntitlementAnchor");
var EntitlementRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z11.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted4, readOnly: true }),
  entitlement_id: z11.string().min(1).meta(Unrestricted4),
  targets: z11.array(EntitlementRuleTargetSchema).min(1).meta(Unrestricted4),
  // Segment scoping per spec §2.5: array of segment IDs interpreted with
  // intra-dimension OR + cross-dimension AND at evaluation time. The
  // dimensions registry resolves each ID → dimension. Empty array means
  // "match all users" (replaces the legacy 'all' sentinel).
  segment_ids: z11.array(z11.string()).default([]).meta(Unrestricted4),
  visibility: RuleVisibilitySchema.default("public").meta(Unrestricted4),
  // Business objective this rule monetizes for — the analytics `objective`
  // slice, which resolves `rule_handle → objective` through a configuration
  // snapshot (BL-0065 / worksheet G4). A reference by handle to an
  // `objectives[]` entity (D-15; VAL-OBJ-01). Config-only, and deliberately
  // NOT part of the minted identity below: an objective relabel is a
  // behaviour-only edit that coalesces onto the same rule, not a new rule scope.
  // Nullable on the persisted entity so an editor can CLEAR the reference
  // (a PATCH merges, so omission keeps the old value); the portable
  // projection stays optional-only and omits it when unset.
  objective: ObjectiveField.nullable().meta(Unrestricted4),
  // Usage-Limit "measured over" window, rule-level (plan #55). Rate Limit
  // keeps its entitlement-level `period_scope`; this is the per-rule one.
  period_scope: UsagePeriodScopeSchema.optional().meta(Unrestricted4),
  // Optional instance label, surfaced when `period_scope = 'per_instance'` (F-1).
  instance: z11.string().max(100).optional().meta(Unrestricted4),
  // Credits reset cadence ("refills every"): governs only the per-period
  // `allowance_value` refill. `billing_period` resolves at runtime to the
  // customer's Variation billing period; structural guard below. Absent means
  // one-time only — a `one_time_grant` with no recurring refill (plan 147
  // REQ-6; `on_purchase` retired from the enum).
  reset_period: EntitlementRulePeriodUnitSchema.optional().meta(Unrestricted4),
  // Type-specific fields (populated based on entitlement type)
  limit_value: z11.union([z11.number(), z11.literal("unlimited")]).optional().meta(Unrestricted4),
  enforcement: EnforcementModeSchema.optional().meta(Unrestricted4),
  // Usage-warning emitter (plan 138 REQ-13): the percent at which this rule
  // emits a usage-warning crossing event. 10% increments so a placement's
  // `threshold_percent` (same field type) can align with — "should match one
  // of those global values" (placement-studio-ui.md §3.4). Optional; a rule
  // with no warning threshold emits none.
  warning_threshold_percent: ThresholdPercentField.optional().meta(Unrestricted4),
  overage_price_ref: z11.string().optional().meta(Unrestricted4),
  grace_period_hours: z11.number().int().min(0).optional().meta(Unrestricted4),
  tier_value: z11.string().optional().meta(Unrestricted4),
  rate_value: z11.number().optional().meta(Unrestricted4),
  // One-time Grant (ST-3163, ruling Mark 2026-11-16; formerly `initial_grant`):
  // credits granted once, never repeated on a later reset. Input still accepts
  // the old name through `normalizeEntitlementRuleAliases` below; output,
  // export and generated types carry only this name.
  one_time_grant: z11.number().optional().meta(Unrestricted4),
  allowance_value: z11.union([z11.number(), z11.literal("unlimited")]).optional().meta(Unrestricted4),
  rollover_enabled: z11.boolean().optional().meta(Unrestricted4),
  // Ceiling on total balance — refills clipped, add-on top-ups bypass.
  // NOT NULL JSONB at the DB level; JSON-null value means "no ceiling."
  max_balance: z11.union([z11.number(), z11.literal("unlimited")]).nullable().default(null).meta(Unrestricted4),
  seat_type_id: z11.string().optional().meta(Unrestricted4),
  included_count: z11.union([z11.number().int(), z11.literal("unlimited")]).optional().meta(Unrestricted4),
  at_limit_behavior: z11.enum(["hard_cap", "auto_upgrade_at_renewal"]).optional().meta(Unrestricted4),
  stripe_metered_price_id: z11.string().optional().meta(Unrestricted4),
  // ── Plan 147: columns promoted from the deleted portable `type_fields` union
  // so the flat wire projection round-trips (REQ-3 persist verdicts). The wire
  // (RevTurbineConfigEntitlementRulesItemSchema) mirrors these one-to-one under
  // their canonical names; web derives `kind`/`unit`/`tier_*` from the parent
  // entitlement instead of persisting them.
  //
  // feature enable/disable: a present-but-disabled feature rule is a real DENY
  // (`entitlement-check.ts` reads `enabled !== false`), distinct from "no rule".
  // Optional (absent = enabled) matches that evaluator semantic — replaces the
  // hard-coded `true` the export used to emit.
  enabled: z11.boolean().optional().meta(Unrestricted4),
  // How this rule partitions usage across the identity hierarchy. Rule-level in
  // the IR (`encode.ts` maps `r.allocation`); may default from the parent
  // entitlement's `allocation` when unset.
  allocation: UsageAllocationSchema.optional().meta(Unrestricted4),
  // Seat ceiling. null = unlimited (plan 72); the 999999 export sentinel maps
  // back to null at the compile boundary.
  max_seats: z11.union([z11.number(), z11.literal("unlimited")]).nullable().optional().meta(Unrestricted4),
  // price_per_unit content-rendering fields (OQ-7: persisted-and-rendered, NOT
  // evaluated — no IR/evaluator branch). `unit` derives from the entitlement;
  // `period` maps onto the existing `period_scope` column.
  amount_cents: z11.number().int().optional().meta(Unrestricted4),
  currency: z11.string().optional().meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementRule",
    "x-revturbine-schema-persistence": Persisted3,
    "x-revturbine-schema-exposure": Internal3,
    ...PLAYBOOK_SDK_FACETS2,
    // Bucket 2: a rule IS its scope (entitlement + segments + targets); its
    // limit/enforcement is the mutable payload. Behaviour-only edits coalesce
    // as the same rule; a scope edit is a new rule identity (plan 121 REQ-3).
    // segment_ids/targets are jsonb arrays — the DB unique index normalizes them.
    ...mintedIdentity()
  }
);
var LEGACY_ONE_TIME_GRANT_FIELD = "initial_grant";
function normalizeEntitlementRuleAliases(input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return input;
  if (!Object.prototype.hasOwnProperty.call(input, LEGACY_ONE_TIME_GRANT_FIELD)) return input;
  const next = { ...input };
  if (next.one_time_grant === void 0) next.one_time_grant = next[LEGACY_ONE_TIME_GRANT_FIELD];
  delete next[LEGACY_ONE_TIME_GRANT_FIELD];
  return next;
}
var EntitlementRuleAnchorSchema = makeAnchor("EntitlementRuleAnchor");
function refineEntitlementRuleAuthoring(rule, ctx) {
  if (rule.reset_period === "billing_period") {
    const nonVariationIdx = rule.targets.findIndex(
      (t) => t.kind !== "plan_variation" && t.kind !== "addon_variation"
    );
    if (nonVariationIdx !== -1) {
      ctx.addIssue({
        code: "custom",
        path: ["reset_period"],
        params: { code: "billing_period_target_mismatch" },
        message: "reset_period='billing_period' requires all targets to be plan_variation or addon_variation"
      });
    }
  }
  const allowance = rule.allowance_value;
  const hasRecurringAllowance = allowance === "unlimited" || typeof allowance === "number" && allowance > 0;
  if (hasRecurringAllowance && rule.reset_period == null) {
    ctx.addIssue({
      code: "custom",
      path: ["reset_period"],
      params: { code: "allowance_requires_reset_period" },
      message: "a non-zero credits allowance_value requires a reset_period (the per-period refill cadence)"
    });
  }
}
var EntitlementRuleValidatedSchema = EntitlementRuleSchema.superRefine(refineEntitlementRuleAuthoring);
var EntitlementRuleWarningCodeSchema = z11.enum(["one_time_period_mismatch"]).meta(
  { id: "EntitlementRuleWarningCode", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleWarningSchema = z11.object({
  code: EntitlementRuleWarningCodeSchema.meta(Unrestricted4),
  message: z11.string().min(1).meta(Unrestricted4),
  /** Optional dotted field path the warning relates to (e.g. `['targets']`). */
  path: z11.array(z11.union([z11.string(), z11.number().int()])).optional().meta(Unrestricted4)
}).meta(
  { id: "EntitlementRuleWarning", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleWriteResponseSchema = EntitlementRuleSchema.extend({
  warnings: z11.array(EntitlementRuleWarningSchema).optional().meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementRuleWriteResponse",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External4
  }
);
var EntitlementRuleVariantSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted4, readOnly: true }),
  rule_id: z11.string().min(1).meta(Unrestricted4),
  experiment_id: z11.string().min(1).meta(Unrestricted4),
  variant_name: z11.string().min(1).max(200).meta(Unrestricted4),
  is_control: z11.boolean().default(false).meta(Unrestricted4),
  override_fields: z11.record(z11.string(), z11.unknown()).default({}).meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementRuleVariant",
    "x-revturbine-schema-persistence": Persisted3,
    "x-revturbine-schema-exposure": Internal3,
    ...PENDING_PLAYBOOK_FACETS2,
    ...mintedIdentity()
  }
);
var EntitlementWriteSchema = toWritableSchema(EntitlementSchema);
var EntitlementRuleWriteSchema = toWritableSchema(EntitlementRuleSchema);
var entitlementPaths = {
  "/api/entitlement-anchors": {
    get: operation({
      operationId: "listEntitlementAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List entitlement anchors (identity registry)",
      tags: ["entitlements"],
      responses: {
        "200": { description: "Entitlement anchor list", content: { "application/json": { schema: ListEnvelope(EntitlementAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "entitlement-anchors", persistence: { table: "entitlements", mode: "list" } }
    })
  },
  "/api/entitlement-rule-anchors": {
    get: operation({
      operationId: "listEntitlementRuleAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List entitlement rule anchors (identity registry)",
      tags: ["entitlements"],
      responses: {
        "200": { description: "Entitlement rule anchor list", content: { "application/json": { schema: ListEnvelope(EntitlementRuleAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "entitlement-rule-anchors", persistence: { table: "entitlementRules", mode: "list" } }
    })
  },
  "/api/entitlements": {
    get: operation({
      operationId: "listEntitlements",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List entitlements",
      tags: ["entitlements"],
      responses: { "200": { description: "Entitlement list", content: { "application/json": { schema: ListEnvelope(EntitlementSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createEntitlement",
      summary: "Create entitlement",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(EntitlementSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: EntitlementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "create" } }
    })
  },
  "/api/entitlements/{entitlementId}": {
    get: operation({
      operationId: "getEntitlement",
      requestParams: { path: z11.object({ entitlementId: z11.string() }) },
      summary: "Get entitlement",
      tags: ["entitlements"],
      responses: { "200": { description: "Entitlement detail", content: { "application/json": { schema: EntitlementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateEntitlement",
      requestParams: { path: z11.object({ entitlementId: z11.string() }) },
      summary: "Update entitlement",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: EntitlementWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: EntitlementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteEntitlement",
      requestParams: { path: z11.object({ entitlementId: z11.string() }) },
      summary: "Delete entitlement",
      tags: ["entitlements"],
      responses: { "204": { description: "Deleted" }, default: { description: "Error", content: { "application/json": { schema: ErrorEnvelope } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "delete" } }
    })
  },
  "/api/entitlements/{entitlementId}/rules": {
    get: operation({
      operationId: "listEntitlementRules",
      requestParams: { path: z11.object({ entitlementId: z11.string() }), query: ListQueryParamsSchema },
      summary: "List rules for entitlement",
      tags: ["entitlements"],
      responses: { "200": { description: "Rule list", content: { "application/json": { schema: ListEnvelope(EntitlementRuleSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createEntitlementRule",
      requestParams: { path: z11.object({ entitlementId: z11.string() }) },
      summary: "Create entitlement rule",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(EntitlementRuleSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: EntitlementRuleWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "create" } }
    })
  },
  "/api/entitlement-rules/{ruleId}": {
    patch: operation({
      operationId: "updateEntitlementRule",
      requestParams: { path: z11.object({ ruleId: z11.string() }) },
      summary: "Update entitlement rule",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: EntitlementRuleWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: EntitlementRuleWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteEntitlementRule",
      requestParams: { path: z11.object({ ruleId: z11.string() }) },
      summary: "Delete entitlement rule",
      tags: ["entitlements"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "delete" } }
    })
  },
  "/api/entitlement-rules/{ruleId}/duplicate": {
    post: operation({
      operationId: "duplicateEntitlementRule",
      requestParams: { path: z11.object({ ruleId: z11.string() }) },
      summary: "Duplicate entitlement rule",
      tags: ["entitlements"],
      responses: { "201": { description: "Duplicated", content: { "application/json": { schema: EntitlementRuleWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "duplicate" } }
    })
  },
  "/api/entitlement-rules/{ruleId}/variants": {
    get: operation({
      operationId: "listEntitlementRuleVariants",
      requestParams: { path: z11.object({ ruleId: z11.string() }), query: ListQueryParamsSchema },
      summary: "List A/B variants for rule",
      tags: ["entitlements"],
      responses: { "200": { description: "Variant list", content: { "application/json": { schema: ListEnvelope(EntitlementRuleVariantSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rule-variants", persistence: { table: "entitlementRuleVariants", mode: "list" } }
    }),
    post: operation({
      operationId: "createEntitlementRuleVariant",
      requestParams: { path: z11.object({ ruleId: z11.string() }) },
      summary: "Create rule A/B variant",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(EntitlementRuleVariantSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: EntitlementRuleVariantSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rule-variants", persistence: { table: "entitlementRuleVariants", mode: "create" } }
    })
  }
};

// scaffold/src/core/validation/rules.ts
var SEMANTIC_RULE_CODES = [
  "VAL-UIP-01",
  "VAL-PLN-05",
  "VAL-PLN-06",
  "VAL-PLN-07",
  "VAL-PLN-09",
  "VAL-PLC-05",
  "VAL-PLC-06",
  "VAL-PLC-06-SKIPPED",
  "VAL-PLC-07",
  "VAL-PLC-07-SKIPPED",
  "VAL-PLC-08",
  "VAL-PLC-09",
  "VAL-PLC-10",
  "VAL-PLC-11",
  "VAL-PLC-12",
  "VAL-PLC-13",
  "VAL-PLC-14",
  "VAL-PLC-15",
  "VAL-PLC-16",
  "VAL-PLC-17",
  "VAL-PLC-18",
  "VAL-PLC-19",
  "VAL-PLC-20",
  "VAL-PLC-21",
  "VAL-PLC-22",
  "VAL-PLC-23",
  "VAL-PLC-24",
  "VAL-PLC-25",
  "VAL-PLC-26",
  "VAL-PLC-CHANNEL-01",
  "VAL-PLC-CHANNEL-02",
  "VAL-PLC-CHANNEL-03",
  "VAL-PLC-CHANNEL-04",
  "VAL-PLC-CHANNEL-05",
  "VAL-PLC-CHANNEL-06",
  "VAL-PLN-08",
  "VAL-TRL-04",
  "VAL-TRL-05",
  "VAL-SEG-01",
  "VAL-SEG-02",
  "VAL-UNI-01",
  "VAL-EXP-01",
  "VAL-ENT-01",
  "VAL-ENT-02",
  "VAL-ENT-03",
  "VAL-ENT-04",
  "VAL-OBJ-01",
  "VAL-ENV-01",
  "VAL-ENV-02",
  "VAL-ENV-03",
  "VAL-ENV-04",
  "VAL-ENV-05",
  "VAL-ENV-06"
];
function runSemanticRules(graph, opts = {}) {
  return [
    ...checkContentUiPlanRefs(graph),
    ...checkRuleOverlaps(graph),
    ...purchasedConfigurationIssues(graph).map((issue) => finding2("VAL-ENT-02", {
      object_type: "entitlement_rule",
      object_id: issue.ruleId,
      studio: "plans-entitlements"
    }, { message: issue.message, detail: `Conflicting rule: ${issue.otherRuleId}` })),
    ...checkEntitlementRuleRequiredValues(graph),
    ...checkLegacyOneTimeGrant(graph),
    ...checkLimitRuleEnforcement(graph),
    ...checkPublicVariationCollisions(graph),
    ...checkPaidStripeLinks(graph, opts.stripeConnection),
    ...checkPayloadCtaOverflow(graph),
    ...checkPayloadTemplateRefs(graph),
    ...checkCtaAuthoring(graph),
    ...checkRetentionContinue(graph),
    ...checkGateDismiss(graph),
    ...checkMixedCtaShapes(graph),
    ...checkMultiSizeAddonCheckout(graph),
    ...checkPlacementAuthoring(graph),
    ...checkSlotDefaults(graph),
    ...checkCatchAllGate(graph),
    ...checkActionOnlyGates(graph, opts.actionGateAudit),
    ...checkRepeatedOverlayMessages(graph),
    ...checkPlacementChains(graph),
    ...checkEmailChannelSlots(graph),
    ...checkTrialRuleWidestAudience(graph),
    ...checkSegmentExperimentRefs(graph),
    ...checkReservedSegmentHandles(graph),
    ...checkHandleUniqueness(graph),
    ...checkExperimentMetricRefs(graph, opts.knownMetricIds),
    ...checkDanglingReferences(graph),
    ...checkEnvironmentPriceLinks(graph, opts.tenantEnvironments)
  ];
}
var REQUIRED_RULE_VALUES = {
  usage_limit: {
    field: "limit_value",
    message: "Usage limit rules require limit_value. Set a number or 'unlimited' explicitly."
  },
  rate_limit: {
    field: "rate_value",
    message: "Rate limit rules require rate_value or legacy limit_value. Set a number or an explicit 'unlimited' legacy limit."
  },
  credits: {
    field: "allowance_value",
    message: "Credits rules require allowance_value or one_time_grant. Set allowance_value to a number or 'unlimited', or set one_time_grant for a one-time grant."
  },
  seat: {
    field: "included_count",
    message: "Seat rules require included_count. Set a number or 'unlimited' explicitly."
  }
};
function checkEntitlementRuleRequiredValues(graph) {
  const entitlementTypes = /* @__PURE__ */ new Map();
  for (const entitlement of graph.entitlements ?? []) {
    if (typeof entitlement.unique_handle !== "string" || typeof entitlement.type !== "string") continue;
    entitlementTypes.set(entitlement.unique_handle, entitlement.type);
  }
  const findings = [];
  for (const [index, rule] of (graph.entitlement_rules ?? []).entries()) {
    if (typeof rule.entitlement_id !== "string") continue;
    const type = entitlementTypes.get(rule.entitlement_id);
    if (!type || !(type in REQUIRED_RULE_VALUES)) continue;
    const requirement = REQUIRED_RULE_VALUES[type];
    const hasValue = type === "credits" ? rule.allowance_value != null || rule.one_time_grant != null || rule.initial_grant != null : type === "rate_limit" ? rule.rate_value != null || typeof rule.limit_value === "number" || rule.limit_value === "unlimited" : rule[requirement.field] != null;
    if (hasValue) continue;
    const id = String(rule.handle ?? rule.id ?? "");
    findings.push(finding2("VAL-ENT-03", {
      object_type: "entitlement_rule",
      object_id: id,
      field: requirement.field,
      path: ["entitlement_rules", index, requirement.field],
      studio: "plans-entitlements"
    }, { message: requirement.message }));
  }
  return findings;
}
function checkLegacyOneTimeGrant(graph) {
  const findings = [];
  for (const [index, rule] of (graph.entitlement_rules ?? []).entries()) {
    if (!isRecord(rule) || rule[LEGACY_ONE_TIME_GRANT_FIELD] === void 0) continue;
    const id = String(rule.handle ?? rule.id ?? "");
    findings.push(finding2("VAL-ENT-04", {
      object_type: "entitlement_rule",
      object_id: id,
      field: LEGACY_ONE_TIME_GRANT_FIELD,
      path: ["entitlement_rules", index, LEGACY_ONE_TIME_GRANT_FIELD],
      studio: "plans-entitlements"
    }, {
      message: `Entitlement rule '${id}' uses initial_grant, renamed one_time_grant; the old name is still read but will stop being accepted.`,
      detail: rule.one_time_grant !== void 0 ? "The rule also sets one_time_grant, which wins; remove initial_grant." : "Rename the field to one_time_grant; the value is unchanged."
    }));
  }
  return findings;
}
function checkContentUiPlanRefs(graph) {
  const addons = referenceNamespace(graph, "addons", "unique_handle");
  if (!addons) return [];
  const plans = referenceNamespace(graph, "plans", "unique_handle");
  return (graph.content_ui_paths ?? []).flatMap((row, index) => {
    const handle = row.plan_handle;
    if (typeof handle !== "string" || !handle || !addons.has(handle) || plans?.has(handle)) return [];
    return [finding2("VAL-UIP-01", {
      object_type: "content_ui_path",
      object_id: String(row.handle ?? row.id ?? ""),
      field: "plan_handle",
      path: ["content_ui_paths", index, "plan_handle"],
      studio: "content"
    }, {
      message: `Content UI path '${String(row.handle ?? row.id ?? "unnamed")}' uses add-on '${handle}' as its plan.`,
      detail: "Set plan_handle to an ordinary plan handle; add-on handles cannot select a plan checkout path."
    })];
  });
}
function referenceNamespace(graph, table, handleField) {
  const rows = graph[table];
  if (!rows) return void 0;
  const known = /* @__PURE__ */ new Set();
  for (const row of rows) {
    const handle = row[handleField];
    if (typeof handle !== "string" || !handle) return void 0;
    known.add(handle);
  }
  return known;
}
function knownHandlesHint(known, label) {
  if (known.size === 0) return "";
  const sorted = [...known].sort();
  const shown = sorted.slice(0, 8);
  const rest = sorted.length > shown.length ? `, \u2026 (${sorted.length} total)` : "";
  return ` Declared ${label}: ${shown.map((h) => `'${h}'`).join(", ")}${rest}.`;
}
function firstStringField(row, fields) {
  for (const field of fields) {
    const value = row[field];
    if (typeof value === "string" && value.length > 0) return { field, value };
  }
  return void 0;
}
function checkDanglingReferences(graph) {
  return [
    ...checkTriggerEntitlementRefs(graph),
    ...checkTrialPlanRefs(graph),
    ...checkEntitlementRuleTargetRefs(graph),
    ...checkEntitlementRuleEntitlementRefs(graph),
    ...checkPayloadSegmentChipRefs(graph),
    ...checkObjectiveRefs(graph),
    ...checkStandalonePayloadPlacementRefs(graph)
  ];
}
var OBJECTIVE_REFERRERS = [
  { table: "placements", objectType: "placement", label: "Placement", studio: "placements" },
  { table: "entitlement_rules", objectType: "entitlement_rule", label: "Entitlement rule", studio: "plans-entitlements" }
];
function checkObjectiveRefs(graph) {
  const known = referenceNamespace(graph, "objectives", "handle");
  if (!known) return [];
  const findings = [];
  for (const referrer of OBJECTIVE_REFERRERS) {
    for (const [index, row] of (graph[referrer.table] ?? []).entries()) {
      const value = row.objective;
      if (typeof value !== "string" || value.length === 0 || known.has(value)) continue;
      const id = String(row.handle ?? row.id ?? "");
      findings.push(
        finding2(
          "VAL-OBJ-01",
          {
            object_type: referrer.objectType,
            object_id: id,
            field: "objective",
            path: [referrer.table, index, "objective"],
            studio: referrer.studio
          },
          {
            message: `${referrer.label} '${id || "unnamed"}' names objective '${value}', which no objective declares.`,
            detail: "An objective reference must be an objective's handle, not its config id. A reference that matches nothing drops this object out of the objective slice, so its results report under no objective." + knownHandlesHint(known, "objective handles")
          }
        )
      );
    }
  }
  return findings;
}
function checkTriggerEntitlementRefs(graph) {
  const known = referenceNamespace(graph, "entitlements", "unique_handle");
  if (!known) return [];
  const findings = [];
  for (const [index, placement] of (graph.placements ?? []).entries()) {
    if (!isRecord(placement.trigger)) continue;
    const ref = firstStringField(placement.trigger, ["entitlement_handle", "entitlement_id"]);
    if (!ref || known.has(ref.value)) continue;
    if (ref.value === "all" && placement.trigger.type === "entitlement_gate" && (placement.category === "gated" || placement.category === "gated_feature")) continue;
    const id = String(placement.handle ?? placement.id ?? "");
    findings.push(
      finding2(
        "VAL-PLC-08",
        {
          object_type: "placement",
          object_id: id,
          field: `trigger.${ref.field}`,
          path: ["placements", index, "trigger", ref.field],
          studio: "placements"
        },
        {
          message: `Placement '${id}' triggers on entitlement '${ref.value}', which no entitlement declares.`,
          detail: "A trigger's entitlement reference must be an entitlement's unique_handle, not its config id. A reference that matches nothing never arms the trigger, so the placement looks configured and can never show." + knownHandlesHint(known, "entitlement handles")
        }
      )
    );
  }
  return findings;
}
var TRIAL_PLAN_FIELDS = ["plan_id", "convert_to_plan_id", "fallback_plan_id", "premium_plan_id"];
function checkTrialPlanRefs(graph) {
  const known = referenceNamespace(graph, "plans", "unique_handle");
  if (!known) return [];
  const findings = [];
  for (const table of ["free_trial_rules", "reverse_trial_rules"]) {
    const objectType = table === "free_trial_rules" ? "free_trial_rule" : "reverse_trial_rule";
    for (const [index, rule] of (graph[table] ?? []).entries()) {
      const id = String(rule.handle ?? rule.id ?? "");
      for (const field of TRIAL_PLAN_FIELDS) {
        const value = rule[field];
        if (typeof value !== "string" || value.length === 0 || known.has(value)) continue;
        findings.push(
          finding2(
            "VAL-TRL-05",
            {
              object_type: objectType,
              object_id: id,
              field,
              path: [table, index, field],
              studio: "trials"
            },
            {
              message: `Trial rule '${id || "unnamed"}' references plan '${value}' in ${field}, which no plan declares.`,
              detail: "Trial plan references must be a plan's unique_handle, not its config id. A reference that matches nothing makes the rule grant or convert nothing, and the trial silently never runs." + knownHandlesHint(known, "plan handles")
            }
          )
        );
      }
    }
  }
  return findings;
}
var TARGET_KIND_TABLES = {
  plan: { table: "plans", handleField: "unique_handle", label: "plan" },
  addon: { table: "addons", handleField: "unique_handle", label: "add-on" },
  plan_variation: { table: "plan_variations", handleField: "handle", label: "plan variation" },
  addon_variation: { table: "addon_variations", handleField: "handle", label: "add-on variation" }
};
function checkEntitlementRuleTargetRefs(graph) {
  const namespaces = /* @__PURE__ */ new Map();
  const namespaceFor = (kind) => {
    const spec = TARGET_KIND_TABLES[kind];
    if (!spec) return void 0;
    if (!namespaces.has(kind)) namespaces.set(kind, referenceNamespace(graph, spec.table, spec.handleField));
    return namespaces.get(kind);
  };
  const findings = [];
  for (const [index, rule] of (graph.entitlement_rules ?? []).entries()) {
    const id = String(rule.handle ?? rule.id ?? "");
    const refs = [];
    if (Array.isArray(rule.targets)) {
      for (const [targetIndex, target] of rule.targets.entries()) {
        if (!isRecord(target) || typeof target.id !== "string" || target.id.length === 0) continue;
        const kind = typeof target.kind === "string" ? target.kind : "plan";
        refs.push({
          kind,
          value: target.id,
          field: `targets.${targetIndex}.id`,
          path: ["entitlement_rules", index, "targets", targetIndex, "id"]
        });
      }
    } else if (Array.isArray(rule.plan_ids)) {
      for (const [planIndex, planRef] of rule.plan_ids.entries()) {
        if (typeof planRef !== "string" || planRef.length === 0) continue;
        refs.push({
          kind: "plan",
          value: planRef,
          field: `plan_ids.${planIndex}`,
          path: ["entitlement_rules", index, "plan_ids", planIndex]
        });
      }
    } else if (typeof rule.plan_id === "string" && rule.plan_id.length > 0) {
      refs.push({
        kind: "plan",
        value: rule.plan_id,
        field: "plan_id",
        path: ["entitlement_rules", index, "plan_id"]
      });
    }
    for (const ref of refs) {
      const known = namespaceFor(ref.kind);
      if (!known || known.has(ref.value)) continue;
      const label = TARGET_KIND_TABLES[ref.kind]?.label ?? ref.kind;
      findings.push(
        finding2(
          "VAL-PLN-08",
          {
            object_type: "entitlement_rule",
            object_id: id,
            field: ref.field,
            path: ref.path,
            studio: "plans-entitlements"
          },
          {
            message: `Entitlement rule '${id || "unnamed"}' targets ${label} '${ref.value}', which no ${label} declares.`,
            detail: "Rule targets must be the target's unique_handle, not its config id. A target that matches nothing makes the rule apply to no one, so the entitlement it grants is silently absent for every user." + knownHandlesHint(known, `${label} handles`)
          }
        )
      );
    }
  }
  return findings;
}
function checkEntitlementRuleEntitlementRefs(graph) {
  const known = referenceNamespace(graph, "entitlements", "unique_handle");
  if (!known) return [];
  const findings = [];
  for (const [index, rule] of (graph.entitlement_rules ?? []).entries()) {
    const value = rule.entitlement_id;
    if (typeof value !== "string" || value.length === 0 || known.has(value)) continue;
    const id = String(rule.handle ?? rule.id ?? "");
    findings.push(
      finding2(
        "VAL-ENT-01",
        {
          object_type: "entitlement_rule",
          object_id: id,
          field: "entitlement_id",
          path: ["entitlement_rules", index, "entitlement_id"],
          studio: "plans-entitlements"
        },
        {
          message: `Entitlement rule '${id || "unnamed"}' links entitlement '${value}', which no entitlement declares.`,
          detail: "A rule's entitlement reference must be an entitlement's unique_handle, not its config id. A reference that matches nothing means the entitlement it grants or limits is silently absent for every user." + knownHandlesHint(known, "entitlement handles")
        }
      )
    );
  }
  return findings;
}
function payloadSegmentChips(payload, path) {
  const target = isRecord(payload.target) ? payload.target : void 0;
  if (target && Array.isArray(target.segment_chips)) {
    return { fields: ["target", "segment_chips"], path: [...path, "target", "segment_chips"], chips: target.segment_chips };
  }
  if (Array.isArray(payload.target_segment_chips)) {
    return { fields: ["target_segment_chips"], path: [...path, "target_segment_chips"], chips: payload.target_segment_chips };
  }
  return void 0;
}
function checkPayloadSegmentChipRefs(graph) {
  const segments = referenceNamespace(graph, "segments", "handle");
  const plans = referenceNamespace(graph, "plans", "unique_handle");
  if (!segments || !plans) return [];
  const findings = [];
  for (const { payload, path } of placementPayloads(graph)) {
    const chips = payloadSegmentChips(payload, path);
    if (!chips) continue;
    const id = String(payload.payload_id ?? payload.id ?? "");
    for (const [chipIndex, raw] of chips.chips.entries()) {
      if (typeof raw !== "string") continue;
      const value = raw.trim();
      if (!value || segments.has(value) || plans.has(value)) continue;
      findings.push(
        finding2(
          "VAL-PLC-09",
          {
            object_type: "placement_payload",
            object_id: id,
            field: `${chips.fields.join(".")}.${chipIndex}`,
            path: [...chips.path, chipIndex],
            studio: "placements"
          },
          {
            message: `Payload '${id}' targets segment chip '${value}', which matches no segment or plan.`,
            detail: "A chip resolves against segment handles first, then plan handles \u2014 never a config id or a display name. An unresolved chip compiles to a literal no user carries, so the payload can never be shown." + knownHandlesHint(segments, "segment handles")
          }
        )
      );
    }
  }
  return findings;
}
function checkStandalonePayloadPlacementRefs(graph) {
  const known = referenceNamespace(graph, "placements", "handle");
  if (!known) return [];
  const findings = [];
  for (const [index, payload] of (graph.placement_payloads ?? []).entries()) {
    const value = payload.placement_id;
    if (typeof value !== "string" || value.length === 0 || known.has(value)) continue;
    const id = String(payload.payload_id ?? payload.id ?? "");
    findings.push(
      finding2(
        "VAL-PLC-10",
        {
          object_type: "placement_payload",
          object_id: id,
          field: "placement_id",
          path: ["placement_payloads", index, "placement_id"],
          studio: "placements"
        },
        {
          message: `Payload '${id || "unnamed"}' names placement '${value}', which no placement declares.`,
          detail: "A payload's placement reference must be a placement's handle, not its config id. A reference that matches nothing is a standalone payload no placement ever surfaces \u2014 permanently unreachable." + knownHandlesHint(known, "placement handles")
        }
      )
    );
  }
  return findings;
}
function* placementPayloads(graph) {
  const placements = graph.placements ?? [];
  for (const [index, placement] of placements.entries()) {
    if (!Array.isArray(placement.payloads)) continue;
    for (const [payloadIndex, payload] of placement.payloads.entries()) {
      if (isRecord(payload)) yield { payload, placement, category: placement.category, path: ["placements", index, "payloads", payloadIndex], parentFound: true };
    }
  }
  for (const [index, payload] of (graph.placement_payloads ?? []).entries()) {
    const placement = placements.find((row) => typeof row.handle === "string" && row.handle === payload.placement_id) ?? placements.find((row) => typeof row.id === "string" && row.id === payload.placement_id);
    yield { payload, placement, category: placement?.category, path: ["placement_payloads", index], parentFound: placement !== void 0 };
  }
}
var OVERLAY_SLOT = "overlay";
function placementSlotId(placement) {
  const trigger = placement.trigger;
  if (isRecord(trigger) && typeof trigger.slot_id === "string" && trigger.slot_id) return trigger.slot_id;
  return typeof placement.surface_slot_id === "string" && placement.surface_slot_id ? placement.surface_slot_id : void 0;
}
function slotDefaultPayloadTemplates(graph) {
  const byPlacement = /* @__PURE__ */ new Map();
  for (const { payload, placement } of placementPayloads(graph)) {
    if (!placement || placement.slot_default !== true) continue;
    const slotId = placementSlotId(placement);
    const targets = payload.surface_slot_ids;
    if (!slotId || Array.isArray(targets) && targets.length > 0 && !targets.includes(slotId)) continue;
    const templates = Array.isArray(payload.surfaces) ? payload.surfaces.filter(isRecord).map((surface) => surface.template_id) : [payload.surface_template_id];
    const ids = byPlacement.get(placement) ?? /* @__PURE__ */ new Set();
    for (const template of templates) {
      if (typeof template === "string" && template) ids.add(template);
    }
    byPlacement.set(placement, ids);
  }
  return byPlacement;
}
function checkSlotDefaults(graph) {
  const findings = [];
  const acceptedTemplatesBySlot = /* @__PURE__ */ new Map();
  for (const slot of graph.placement_slots ?? graph.surface_slots ?? []) {
    const slotId = slot.surface_slot_handle ?? slot.id;
    if (typeof slotId !== "string" || !slotId) continue;
    const templates = typeof slot.template === "string" && slot.template ? [slot.template] : Array.isArray(slot.surface_template_ids) ? slot.surface_template_ids.filter((id) => typeof id === "string" && id.length > 0) : [];
    if (templates.length > 0) acceptedTemplatesBySlot.set(slotId, templates);
  }
  const templatesByPlacement = slotDefaultPayloadTemplates(graph);
  const bySlot = /* @__PURE__ */ new Map();
  for (const [index, placement] of (graph.placements ?? []).entries()) {
    if (placement.slot_default !== true) continue;
    const id = String(placement.handle ?? placement.id ?? "");
    const slotId = placementSlotId(placement);
    if (!slotId) continue;
    const target = {
      object_type: "placement",
      object_id: id,
      field: "slot_default",
      path: ["placements", index, "slot_default"],
      studio: "placements"
    };
    if (slotId === OVERLAY_SLOT) {
      findings.push(finding2("VAL-PLC-17", target, {
        message: `Placement '${id}' is marked as a slot default on the overlay slot, which has no default: there it does not rank last but competes as an ordinary Fixed placement.`,
        detail: "Clear the slot default, or target an inline slot."
      }));
    } else {
      const slotTemplates = acceptedTemplatesBySlot.get(slotId);
      const templates = templatesByPlacement.get(placement);
      if (slotTemplates && templates?.size) {
        const accepted = new Set(slotTemplates.flatMap(templateIdEquivalents));
        if (![...templates].some((t) => accepted.has(t))) {
          const slotTemplateList = slotTemplates.map((template) => `'${template}'`).join(", ");
          const slotTemplateText = slotTemplates.length === 1 ? `the slot's template ${slotTemplateList}` : `among the slot's templates ${slotTemplateList}`;
          findings.push(finding2("VAL-PLC-17", target, {
            message: `Placement '${id}' is the slot default for '${slotId}', but none of its payload templates is ${slotTemplateText}, so it never shows there.`,
            detail: `Payload templates: ${[...templates].sort().map((t) => `'${t}'`).join(", ")}.`
          }));
        }
      }
    }
    const group = bySlot.get(slotId) ?? [];
    group.push({ index, id });
    bySlot.set(slotId, group);
  }
  for (const [slotId, group] of bySlot) {
    if (group.length < 2) continue;
    for (const { index, id } of group) {
      const others = group.filter((g) => g.index !== index).map((g) => `'${g.id}'`).join(", ");
      findings.push(finding2("VAL-PLC-18", {
        object_type: "placement",
        object_id: id,
        field: "slot_default",
        path: ["placements", index, "slot_default"],
        studio: "placements"
      }, {
        message: `Placement '${id}' is one of ${group.length} slot defaults for slot '${slotId}'; only one can rank last.`,
        detail: `Also the default for '${slotId}': ${others}. Keep one.`
      }));
    }
  }
  return findings;
}
function checkCatchAllGate(graph) {
  if (!Array.isArray(graph.placements)) return [];
  const hasCatchAll = graph.placements.some((placement) => {
    if (typeof placement.category !== "string" || categoryBucket(placement.category) !== 0) return false;
    const trigger = isRecord(placement.trigger) ? placement.trigger : void 0;
    const type = trigger?.type ?? placement.trigger_type;
    const entitlement = trigger?.entitlement_handle ?? trigger?.entitlement_id ?? placement.entitlement_id;
    return type === "entitlement_gate" && entitlement === "all";
  });
  return hasCatchAll ? [] : [finding2("VAL-PLC-21", {
    object_type: "placement",
    field: "placements",
    path: ["placements"],
    studio: "placements"
  })];
}
function checkActionOnlyGates(graph, audit) {
  if (!audit || audit.inventory.coverage !== "complete") return [];
  const { expectedScope, inventory } = audit;
  const { scope, calls, outcomes } = inventory;
  const matchesScope = ["appId", "appRevision", "environment", "playbookVersionId"].every((key) => expectedScope[key].trim().length > 0 && expectedScope[key] === scope[key]);
  if (!matchesScope) return [];
  const action = /* @__PURE__ */ new Set();
  const content = /* @__PURE__ */ new Set();
  for (const call of calls) {
    if (call.kind === "unresolved" || !call.entitlement.trim()) return [];
    (call.kind === "action" ? action : content).add(call.entitlement);
  }
  if (action.size === 0 || outcomes.length === 0) return [];
  const placements = [...(graph.placements ?? []).entries()];
  const payloads = [...placementPayloads(graph)];
  const templates = customTemplates(graph);
  const surfaceTypes = (payload) => {
    const surfaces = payload.surfaces;
    if (!Array.isArray(surfaces) || surfaces.length === 0) {
      return payload.content_link || payload.source_mode === "content_linked" ? [void 0] : [];
    }
    return surfaces.map((surface) => isRecord(surface) && typeof surface.template_id === "string" ? templateComponentType(surface.template_id, templates) : void 0);
  };
  const findings = [];
  const seenOutcomes = /* @__PURE__ */ new Set();
  for (const outcome of outcomes) {
    const outcomeKey = JSON.stringify([
      outcome.outcome,
      outcome.placementId,
      outcome.outcome === "limited" ? outcome.payloadId : null
    ]);
    if (seenOutcomes.has(outcomeKey)) continue;
    seenOutcomes.add(outcomeKey);
    const matches = placements.filter(([, row]) => (row.handle ?? row.id) === outcome.placementId);
    if (matches.length !== 1) continue;
    const [index, placement] = matches[0];
    const trigger = isRecord(placement.trigger) ? placement.trigger : void 0;
    const type = trigger?.type ?? placement.trigger_type;
    const entitlement = trigger?.entitlement_handle ?? trigger?.entitlement_id ?? placement.entitlement_id;
    if (typeof placement.category !== "string" || categoryBucket(placement.category) !== 0 || type !== "entitlement_gate" || typeof entitlement !== "string" || entitlement === "all" || !action.has(entitlement) || content.has(entitlement)) continue;
    const owned = payloads.filter((row) => row.placement === placement);
    if (outcome.outcome === "denied") {
      const components = owned.flatMap((row) => surfaceTypes(row.payload));
      if (components.includes("modal") || components.includes(void 0)) continue;
      findings.push(finding2("VAL-PLC-26", {
        object_type: "placement",
        object_id: outcome.placementId,
        field: "payloads",
        path: ["placements", index, "payloads"],
        studio: "placements"
      }, { message: `Action-only Gate '${outcome.placementId}' has no modal payload for a denial. Add a modal payload.` }));
    } else {
      const reviewed = owned.filter((row) => (row.payload.payload_id ?? row.payload.id) === outcome.payloadId);
      if (reviewed.length !== 1) continue;
      const components = surfaceTypes(reviewed[0].payload);
      if (components.length === 0 || components.includes(void 0) || components.every((component) => component === "toast")) continue;
      findings.push(finding2("VAL-PLC-26", {
        object_type: "placement_payload",
        object_id: outcome.payloadId,
        field: "surfaces",
        path: [...reviewed[0].path, "surfaces"],
        studio: "placements"
      }, { message: `Action-only Gate limited payload '${outcome.payloadId}' uses a non-toast surface. Use a toast for a limited warning.` }));
    }
  }
  return findings;
}
function sortedAudienceSelections(value) {
  if (!Array.isArray(value) || !value.every((selection) => typeof selection === "string")) return value;
  return [...new Set(value)].sort();
}
function overlayMessageAudience(payload) {
  const target = payload.target;
  if (isRecord(target)) {
    const { plan_ids, segment_chips, billing_cadences, ...extra } = target;
    return {
      ...extra,
      plan_ids: sortedAudienceSelections(plan_ids),
      segment_chips: sortedAudienceSelections(segment_chips),
      billing_cadences: sortedAudienceSelections(billing_cadences ?? [])
    };
  }
  return target ?? [
    payload.target_plan_ids ?? [],
    payload.target_segments ?? [],
    payload.target_plan_billing_cadences ?? []
  ].map(sortedAudienceSelections);
}
function checkRepeatedOverlayMessages(graph) {
  const findings = [];
  const templates = customTemplates(graph);
  const storedTemplates = [...templates, ...templates.flatMap((template) => typeof template.handle === "string" && template.handle !== template.id ? [{ ...template, id: template.handle }] : [])];
  const messages = /* @__PURE__ */ new Map();
  for (const { payload, placement, category, path } of placementPayloads(graph)) {
    if (!placement || typeof category === "string" && categoryBucket(category) === 0) continue;
    const storedTemplateId = path[0] === "placement_payloads" && typeof payload.surface_template_id === "string" && ("content_fields" in payload || !Array.isArray(payload.surfaces)) ? payload.surface_template_id : void 0;
    const listedSlots = payload.surface_slot_ids;
    const triggerSlot = placementSlotId(placement);
    const legacyOverlay = storedTemplateId !== void 0 && triggerSlot === "ss_overlay";
    if (Array.isArray(listedSlots) && listedSlots.length > 0 ? !listedSlots.includes(OVERLAY_SLOT) : triggerSlot && triggerSlot !== OVERLAY_SLOT && !legacyOverlay) continue;
    const surfaces = storedTemplateId !== void 0 ? [{ template_id: storedTemplateId, fields: payload.content_fields }] : Array.isArray(payload.surfaces) ? payload.surfaces : [];
    const placedMessages = messages.get(placement) ?? /* @__PURE__ */ new Map();
    messages.set(placement, placedMessages);
    surfaces.forEach((surface, index) => {
      if (!isRecord(surface) || typeof surface.template_id !== "string") return;
      const lane = templateComponentType(surface.template_id, storedTemplateId !== void 0 ? storedTemplates : templates);
      if (lane !== "banner" && lane !== "modal" && lane !== "toast") return;
      const fields = isRecord(surface.fields) ? surface.fields : {};
      const text = [fields.header ?? fields.title, fields.body ?? fields.message].filter((value) => typeof value === "string").map((value) => value.trim()).filter(Boolean);
      const block = isRecord(payload.content_link) ? payload.content_link.message_block_id : void 0;
      if (!text.length && typeof block !== "string") return;
      const key = JSON.stringify([overlayMessageAudience(payload), block, text]);
      const firstLane = placedMessages.get(key);
      if (!firstLane) placedMessages.set(key, lane);
      else if (firstLane !== lane) {
        findings.push(finding2("VAL-PLC-22", {
          object_type: "placement_payload",
          object_id: String(payload.payload_id ?? payload.id ?? ""),
          field: storedTemplateId !== void 0 ? "surface_template_id" : "template_id",
          path: storedTemplateId !== void 0 ? [...path, "surface_template_id"] : [...path, "surfaces", index, "template_id"],
          studio: "placements"
        }));
      }
    });
  }
  return findings;
}
function checkPlacementChains(graph) {
  const placements = graph.placements ?? [];
  const handles = /* @__PURE__ */ new Map();
  for (const placement of placements) {
    const id = typeof placement.id === "string" ? placement.id : void 0;
    if (id) {
      handles.set(id, placement);
      const shortId = id.replace(/^pl_/, "");
      if (!handles.has(shortId)) handles.set(shortId, placement);
    }
    if (typeof placement.handle === "string") handles.set(placement.handle, placement);
  }
  const sources = /* @__PURE__ */ new Map();
  const targets = /* @__PURE__ */ new Set();
  const templates = customTemplates(graph);
  const uiPaths = ctaPathDefinitions(graph);
  const dialogTargets = /* @__PURE__ */ new Set();
  for (const { payload, placement } of placementPayloads(graph)) {
    if (!placement || placement.category !== "fixed" || placementSlotId(placement) !== OVERLAY_SLOT) continue;
    if (Array.isArray(payload.surface_slot_ids) && payload.surface_slot_ids.length > 0 && !payload.surface_slot_ids.includes(OVERLAY_SLOT)) continue;
    const templateIds = Array.isArray(payload.surfaces) && payload.surfaces.length > 0 ? payload.surfaces.filter(isRecord).map((surface) => surface.template_id) : [payload.surface_template_id];
    if (templateIds.some((id) => typeof id === "string" && templateComponentType(id, templates) === "modal")) {
      dialogTargets.add(placement);
    }
  }
  const findings = [];
  for (const { payload, placement, path } of placementPayloads(graph)) {
    if (!placement || !Array.isArray(payload.surfaces)) continue;
    const handle = placement.handle ?? placement.id;
    if (typeof handle !== "string") continue;
    for (const [surfaceIndex, surface] of payload.surfaces.entries()) {
      if (!isRecord(surface) || typeof surface.template_id !== "string") continue;
      const componentType = templateComponentType(surface.template_id, templates);
      if (!isInAppComponentType(componentType)) continue;
      const ctas = resolveCtas(authoredSurfaceCtas(surface), { componentType, uiPaths });
      if (ctas.length === 0) continue;
      const moment = normalizeEventType(`${handle}_cta_clicked`);
      const reached = sources.get(moment) ?? /* @__PURE__ */ new Set();
      sources.set(moment, reached);
      for (const cta of ctas) {
        if (cta.path.type !== "open_rt_placement") continue;
        const targetHandle = cta.path.placement_handle;
        const target = typeof targetHandle === "string" ? handles.get(targetHandle) : void 0;
        if (!target || target === placement || !dialogTargets.has(target)) {
          findings.push(finding2("VAL-PLC-25", {
            object_type: "placement_payload",
            object_id: String(payload.payload_id ?? payload.id ?? ""),
            field: "ctas",
            path: [...path, "surfaces", surfaceIndex, "ctas"],
            studio: "placements"
          }, { detail: !target ? "The button does not name an existing placement." : "The target must be a separate Fixed placement with a modal payload eligible for the overlay." }));
        }
        if (!target) continue;
        reached.add(target);
        targets.add(target);
      }
    }
  }
  return findings.concat(placements.flatMap((placement, index) => {
    const target = {
      object_type: "placement",
      object_id: String(placement.id ?? placement.handle ?? ""),
      field: "moment",
      path: ["placements", index, "moment"],
      studio: "placements"
    };
    const moment = placement.moment;
    if (!isRecord(moment) || moment.type !== "named") {
      return targets.has(placement) ? [finding2("VAL-PLC-23", target)] : [];
    }
    if (!Array.isArray(moment.names)) return [];
    return moment.names.flatMap((name, nameIndex) => {
      const reached = typeof name === "string" ? sources.get(name) : void 0;
      return reached && !reached.has(placement) ? [finding2("VAL-PLC-24", {
        ...target,
        path: [...target.path, "names", nameIndex]
      }, { detail: `No CTA that emits '${name}' targets this placement.` })] : [];
    });
  }));
}
function hasScheduledConversionQualifier(placement) {
  const trigger = isRecord(placement.trigger) ? placement.trigger : void 0;
  const triggerType = trigger ? trigger.type : placement.trigger_type;
  const slot = trigger ? trigger.slot_id : placement.surface_slot_id;
  if ((triggerType === "surface_render" || !trigger && triggerType == null) && typeof slot === "string" && slot) {
    return placement.qualifier == null || placement.qualifier === "none_always_on";
  }
  const qualifier = trigger ? trigger.qualifier : placement.qualifier;
  return (triggerType === "qualifier" || !trigger && triggerType == null) && typeof qualifier === "string" && isQualifierValidForCategory(qualifier, "other_conversion");
}
function checkEmailChannelSlots(graph) {
  const slots = graph.placement_slots ?? graph.surface_slots ?? [];
  const templates = customTemplates(graph);
  const emailSlots = /* @__PURE__ */ new Map();
  const findings = [];
  const invalidQualifiers = /* @__PURE__ */ new Set();
  for (const [index, slot] of slots.entries()) {
    const slotHandle = slot.surface_slot_handle ?? slot.id;
    if (slot.channel == null || typeof slotHandle !== "string") continue;
    const parsed = PlaybookEmailChannelSlotSchema.safeParse(slot.channel);
    const target = { object_type: "placement_slot", object_id: String(slot.id ?? slotHandle), studio: "placements" };
    if (!parsed.success) {
      findings.push(finding2("VAL-PLC-CHANNEL-01", {
        ...target,
        field: "channel",
        path: ["placement_slots", index, "channel"]
      }));
      emailSlots.set(slotHandle, { templates: [], valid: false });
      continue;
    }
    const accepted = parsed.data.template_ids.filter((id) => templateComponentType(id, templates) === "email");
    const valid = slot.surface_type === "email" && accepted.length === parsed.data.template_ids.length;
    if (!valid) {
      findings.push(finding2("VAL-PLC-CHANNEL-02", {
        ...target,
        field: "channel.template_ids",
        path: ["placement_slots", index, "channel", "template_ids"]
      }));
    }
    emailSlots.set(slotHandle, { templates: accepted, valid });
  }
  for (const { payload, placement, path } of placementPayloads(graph)) {
    const authoredDelivery = payload.email_delivery != null;
    if (emailSlots.size === 0 && !authoredDelivery) continue;
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    const surfaceTemplates = surfaces.flatMap((surface) => isRecord(surface) && typeof surface.template_id === "string" ? [surface.template_id] : []);
    const slots2 = Array.isArray(payload.surface_slot_ids) ? payload.surface_slot_ids.filter((slot) => typeof slot === "string") : [];
    const legacySlot = placement && placementSlotId(placement);
    const targetSlots = slots2.length > 0 ? slots2 : legacySlot ? [legacySlot] : [];
    const hasEmailSurface = surfaceTemplates.some((id) => templateComponentType(id, templates) === "email");
    const channelSlots = targetSlots.filter((id) => emailSlots.has(id));
    if (!authoredDelivery && channelSlots.length === 0) continue;
    if (channelSlots.length > 0 && placement?.category === "other_conversion" && !hasScheduledConversionQualifier(placement)) {
      invalidQualifiers.add(placement);
    }
    const target = {
      object_type: "placement_payload",
      object_id: String(payload.payload_id ?? payload.id ?? ""),
      studio: "placements",
      path: [...path, "surface_slot_ids"],
      field: "surface_slot_ids"
    };
    const incompatibleTarget = !channelSlots.length || targetSlots.some((id) => {
      const accepted = emailSlots.get(id)?.templates;
      if (!accepted) return authoredDelivery || hasEmailSurface;
      return surfaceTemplates.length === 0 || surfaceTemplates.some((template) => !accepted.includes(template));
    });
    if (incompatibleTarget) findings.push(finding2("VAL-PLC-CHANNEL-02", target));
    const validDelivery = channelSlots.length > 0 && PlacementEmailDeliverySchema.safeParse(payload.email_delivery).success;
    if (channelSlots.length && !validDelivery) {
      findings.push(finding2("VAL-PLC-CHANNEL-04", { ...target, path: [...path, "email_delivery"], field: "email_delivery" }));
    }
    const cap = isRecord(payload.caps) ? payload.caps.max_per_period : void 0;
    const validCap = isRecord(cap) && typeof cap.count === "number" && Number.isInteger(cap.count) && cap.count >= 1 && ["day", "week", "month", "lifetime"].includes(String(cap.period));
    if (channelSlots.length && !validCap) {
      findings.push(finding2("VAL-PLC-CHANNEL-03", {
        ...target,
        path: [...path, "caps", "max_per_period"],
        field: "caps.max_per_period"
      }));
    }
    if (placement && validDelivery && validCap && !incompatibleTarget && !invalidQualifiers.has(placement) && channelSlots.every((id) => emailSlots.get(id)?.valid === true)) {
      const moment = PlacementMomentSchema.safeParse(placement.moment);
      if (moment.success && moment.data.type === "named") {
        const payloadName = String(payload.name ?? payload.handle ?? payload.payload_id ?? payload.id ?? "Email");
        const placementName = String(placement.name ?? placement.handle ?? placement.id ?? "placement");
        findings.push(finding2("VAL-PLC-CHANNEL-06", target, {
          message: `Scheduled email '${payloadName}' will not send on its schedule. '${placementName}' waits for a named app moment.`
        }));
      }
    }
  }
  for (const [index, placement] of (graph.placements ?? []).entries()) {
    if (!invalidQualifiers.has(placement)) continue;
    const qualifierPath = isRecord(placement.trigger) ? ["trigger", "qualifier"] : ["qualifier"];
    findings.push(finding2("VAL-PLC-CHANNEL-05", {
      object_type: "placement",
      object_id: String(placement.id ?? placement.handle ?? ""),
      studio: "placements",
      field: qualifierPath.join("."),
      path: ["placements", index, ...qualifierPath]
    }));
  }
  return findings;
}
function checkPlacementAuthoring(graph) {
  const findings = [];
  const uiPaths = ctaPathDefinitions(graph);
  const templates = customTemplates(graph);
  const plans = graph.plans;
  const plansKnown = Array.isArray(plans) && plans.every((plan) => typeof plan.unique_handle === "string" && plan.unique_handle.length > 0);
  const planHandles = new Set((plans ?? []).map((plan) => plan.unique_handle));
  if (Array.isArray(plans) && plans.length > 0 && !plansKnown) {
    findings.push(finding2("VAL-PLC-07-SKIPPED", {
      object_type: "plan",
      studio: "placements"
    }, {
      detail: "Every plan row needs a non-empty unique_handle for VAL-PLC-07 to run against this Playbook. A DB-shape row that spells the identifier `handle` does not satisfy it."
    }));
  }
  for (const { payload, placement, category, path, parentFound } of placementPayloads(graph)) {
    const id = String(payload.payload_id ?? payload.id ?? "");
    const triggerSlot = placement && placementSlotId(placement);
    const slots = payload.surface_slot_ids;
    if (triggerSlot && Array.isArray(slots) && slots.length > 0 && slots.every((slot) => typeof slot === "string") && !slots.includes(triggerSlot)) {
      findings.push(finding2("VAL-PLC-19", {
        object_type: "placement_payload",
        object_id: id,
        field: "surface_slot_ids",
        studio: "placements",
        path: [...path, "surface_slot_ids"]
      }, {
        message: `Payload '${id}' excludes its placement's trigger slot '${triggerSlot}'. The payload slot list wins. Add that slot to the list or change the trigger slot.`
      }));
    }
    if (!parentFound) {
      findings.push(finding2("VAL-PLC-06-SKIPPED", {
        object_type: "placement_payload",
        object_id: id,
        field: "placement_id",
        studio: "placements"
      }, {
        message: `Payload '${id}' names a placement_id that matches no configured placement, so VAL-PLC-06's cap/cooldown check could not run for it.`,
        detail: "Fix placement_id (or add the placement it should reference) to restore the cap check for Access Gate and Fixed placements."
      }));
    }
    const bucket = typeof category === "string" ? categoryBucket(category) : 99;
    if (bucket === 0 || bucket === 1) {
      const caps = isRecord(payload.caps) ? payload.caps : {};
      const capCount = isRecord(caps.max_per_period) ? caps.max_per_period.count : void 0;
      const settings = [
        { fields: ["caps", "max_per_period"], value: capCount },
        { fields: ["caps", "cooldown_days"], value: bucket === 0 ? caps.cooldown_days : void 0 },
        { fields: ["max_per_period"], value: payload.max_per_period },
        { fields: ["cooldown_after_dismiss_days"], value: bucket === 0 ? payload.cooldown_after_dismiss_days : void 0 },
        { fields: ["remind_later_minutes"], value: bucket === 0 ? payload.remind_later_minutes : void 0 }
      ];
      for (const { fields, value } of settings) {
        if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) continue;
        const field = fields.join(".");
        findings.push(finding2("VAL-PLC-06", {
          object_type: "placement_payload",
          object_id: id,
          field,
          path: [...path, ...fields],
          studio: "placements"
        }, {
          message: `Payload '${id}' sets ${field}, which is ignored for ${bucket === 0 ? "Access Gate" : "Fixed"} placements. Remove the setting; these placements remain eligible on the next trigger.`
        }));
      }
    }
    if (bucket === 1) {
      const caps = isRecord(payload.caps) ? payload.caps : {};
      const namedMoment2 = isRecord(placement?.moment) && placement.moment.type === "named";
      const cooldown = caps.cooldown_days ?? payload.cooldown_after_dismiss_days ?? (namedMoment2 ? 0 : 7);
      const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
      if (cooldown === 0 && surfaces.some((surface) => {
        if (!isRecord(surface) || typeof surface.template_id !== "string") return false;
        const componentType = templateComponentType(surface.template_id, templates);
        const fields = isRecord(surface.fields) ? surface.fields : {};
        const modalType = typeof fields.modal_type === "string" ? fields.modal_type : fields.style;
        const blockingModal = surface.template_id === "modal_blocking" || typeof modalType === "string" && modalType.toLowerCase() === "blocking";
        if (!namedMoment2 && componentType === "modal" && !blockingModal) return true;
        return isInAppComponentType(componentType) && resolveCtas(authoredSurfaceCtas(surface), { componentType, uiPaths }).some((cta) => cta.path.type === "dismiss" || cta.role === "dismiss");
      })) {
        findings.push(finding2("VAL-PLC-20", {
          object_type: "placement_payload",
          object_id: id,
          studio: "placements",
          path
        }));
      }
    }
    const target = isRecord(payload.target) ? payload.target : {};
    const targetFields = Array.isArray(target.plan_ids) ? ["target", "plan_ids"] : ["target_plan_ids"];
    const planIds = Array.isArray(target.plan_ids) ? target.plan_ids : payload.target_plan_ids;
    if (!plansKnown || !Array.isArray(planIds) || planIds.length === 0 || !planIds.every((value) => typeof value === "string") || planIds.some((value) => planHandles.has(value))) continue;
    findings.push(finding2("VAL-PLC-07", {
      object_type: "placement_payload",
      object_id: id,
      field: targetFields.join("."),
      path: [...path, ...targetFields],
      studio: "placements"
    }, {
      message: `Payload '${id}' targets no configured plan. Use an existing plan's unique_handle or clear the plan filter to target all plans.`,
      detail: `None of these references matches a configured plan: ${planIds.join(", ")}. This checks the authored catalog, not arbitrary or missing user context.`
    }));
  }
  return findings;
}
function checkLimitRuleEnforcement(graph) {
  const findings = [];
  const CAP_FIELDS = ["limit_value", "allowance_value", "included_count"];
  for (const rule of graph.entitlement_rules ?? []) {
    if (rule.enforcement !== void 0 && rule.enforcement !== null) continue;
    const cappedField = CAP_FIELDS.find((f) => typeof rule[f] === "number" && Number.isFinite(rule[f]));
    if (!cappedField) continue;
    const id = String(rule.handle ?? rule.id ?? "");
    const name = String(rule.name ?? id);
    findings.push(
      finding2(
        "VAL-PLN-07",
        { object_type: "entitlement_rule", object_id: id, field: "enforcement", studio: "plans-entitlements" },
        {
          message: `Limit rule '${name}' sets no enforcement \u2014 at the cap it blocks by default. Set enforcement explicitly (hard_block, block_with_upsell, degrade, allow_overage) if that isn't the intent.`
        }
      )
    );
  }
  return findings;
}
function surfaceCtas(surface) {
  if (!surface || typeof surface !== "object") return 0;
  const ctas = surface.ctas;
  return Array.isArray(ctas) ? ctas.length : 0;
}
function checkPayloadCtaOverflow(graph) {
  const findings = [];
  const flag = (payloadId, count, objectType) => {
    findings.push(
      finding2("VAL-PLC-05", { object_type: objectType, object_id: payloadId, field: "ctas", studio: "placements" }, {
        message: `Payload '${payloadId}' authors ${count} CTAs, but the decision output carries at most 5 \u2014 the sixth and later CTAs are dropped at resolution.`
      })
    );
  };
  for (const placement of graph.placements ?? []) {
    const payloads = Array.isArray(placement.payloads) ? placement.payloads : [];
    for (const payload of payloads) {
      const payloadId = String(payload.id ?? placement.id ?? "");
      const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
      for (const surface of surfaces) {
        const count = surfaceCtas(surface);
        if (count > 5) flag(payloadId, count, "placement_payload");
      }
    }
  }
  for (const payload of graph.placement_payloads ?? []) {
    const payloadId = String(payload.payload_id ?? payload.id ?? "");
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    for (const surface of surfaces) {
      const count = surfaceCtas(surface);
      if (count > 5) flag(payloadId, count, "placement_payload");
    }
  }
  return findings;
}
function checkPayloadTemplateRefs(graph) {
  const known = new Set(Object.keys(BUILT_IN_TEMPLATE_COMPONENT_TYPES));
  for (const template of graph.surface_templates ?? []) {
    if (typeof template.id !== "string" || !template.id) return [];
    known.add(template.id);
  }
  const findings = [];
  const check = (payloadId, surfaces, path) => {
    if (!Array.isArray(surfaces)) return;
    surfaces.forEach((surface, index) => {
      if (!isRecord(surface) || typeof surface.template_id !== "string") return;
      if (known.has(surface.template_id)) return;
      findings.push(finding2("VAL-PLC-11", {
        object_type: "placement_payload",
        object_id: payloadId,
        field: "template_id",
        path: [...path, "surfaces", index, "template_id"],
        studio: "placements"
      }, {
        message: `Payload '${payloadId}' uses surface template '${surface.template_id}', which is neither built in nor defined in surface_templates. SDKs skip this payload.`,
        detail: "Use a built-in template id, or add a surface_templates entry with this id and a surface_type."
      }));
    });
  };
  (graph.placements ?? []).forEach((placement, placementIndex) => {
    const payloads = Array.isArray(placement.payloads) ? placement.payloads : [];
    payloads.forEach((payload, payloadIndex) => {
      if (!isRecord(payload)) return;
      check(String(payload.id ?? placement.id ?? ""), payload.surfaces, ["placements", placementIndex, "payloads", payloadIndex]);
    });
  });
  (graph.placement_payloads ?? []).forEach((payload, index) => {
    check(String(payload.payload_id ?? payload.id ?? ""), payload.surfaces, ["placement_payloads", index]);
  });
  return findings;
}
function customTemplates(graph) {
  return [...graph.surface_templates ?? [], ...graph.templates ?? []];
}
function ctaPathDefinitions(graph) {
  if (!Array.isArray(graph.content_ui_paths)) return void 0;
  return graph.content_ui_paths.flatMap((row) => typeof row.name === "string" ? [{
    name: row.name,
    ...typeof row.action_type === "string" ? { action_type: row.action_type } : {},
    ...typeof row.role === "string" ? { role: row.role } : {}
  }] : []);
}
function messageBlockContents(block) {
  const contents = [];
  if (isRecord(block.default_content)) contents.push({ content: block.default_content, path: ["default_content"] });
  if (Array.isArray(block.segment_overrides)) {
    block.segment_overrides.forEach((override, index) => {
      if (isRecord(override) && isRecord(override.content)) {
        contents.push({ content: override.content, path: ["segment_overrides", index, "content"] });
      }
    });
  }
  return contents;
}
function checkCtaAuthoring(graph) {
  const findings = [];
  const templates = customTemplates(graph);
  const uiPaths = ctaPathDefinitions(graph);
  for (const { payload, path } of placementPayloads(graph)) {
    const id = String(payload.payload_id ?? payload.id ?? "");
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    surfaces.forEach((surface, index) => {
      if (!isRecord(surface) || typeof surface.template_id !== "string" || !surfaceAuthorsCtas(surface)) return;
      const componentType = templateComponentType(surface.template_id, templates);
      const issues = ctaAuthoringIssues(authoredSurfaceCtas(surface), surface.template_id, componentType, uiPaths);
      for (const issue of issues) {
        findings.push(finding2("VAL-PLC-13", {
          object_type: "placement_payload",
          object_id: id,
          field: "ctas",
          path: [...path, "surfaces", index, "ctas", issue.index, issue.field],
          studio: "placements"
        }, {
          message: `Payload '${id}': ${issue.message}`
        }));
      }
    });
  }
  (graph.message_blocks ?? []).forEach((block, blockIndex) => {
    if (typeof block.surface_template_id !== "string") return;
    const blockId = String(block.block_id ?? block.id ?? "");
    const componentType = templateComponentType(block.surface_template_id, templates);
    for (const { content, path } of messageBlockContents(block)) {
      if (!blockAuthorsCtas(content)) continue;
      const authored = content.ctas.flatMap((raw) => isRecord(raw) && typeof raw.label === "string" ? [{
        label: raw.label,
        ...typeof raw.role === "string" && raw.role ? { role: raw.role } : {},
        ...typeof raw.emphasis === "string" && raw.emphasis ? { emphasis: raw.emphasis } : {}
      }] : []);
      for (const issue of ctaAuthoringIssues(authored, block.surface_template_id, componentType, uiPaths)) {
        findings.push(finding2("VAL-PLC-13", {
          object_type: "message_block",
          object_id: blockId,
          field: "ctas",
          path: ["message_blocks", blockIndex, ...path, "ctas", issue.index, issue.field],
          studio: "content"
        }, {
          message: `Message block '${blockId}': ${issue.message}`
        }));
      }
    }
  });
  return findings;
}
function checkRetentionContinue(graph) {
  const findings = [];
  const uiPaths = ctaPathDefinitions(graph);
  const templates = customTemplates(graph);
  for (const { payload, category, path, parentFound } of placementPayloads(graph)) {
    if (!parentFound || category !== "retention") continue;
    const id = String(payload.payload_id ?? payload.id ?? "");
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    surfaces.forEach((surface, index) => {
      if (!isRecord(surface) || typeof surface.template_id !== "string") return;
      const componentType = templateComponentType(surface.template_id, templates);
      if (!isInAppComponentType(componentType)) return;
      const authored = authoredSurfaceCtas(surface);
      if (authored.length === 0) return;
      const resolved = resolveCtas(authored, { componentType, uiPaths });
      const hasContinue = resolved.some((c) => c.role === "continue");
      if (hasContinue) return;
      findings.push(finding2("VAL-PLC-12", {
        object_type: "placement_payload",
        object_id: id,
        field: "ctas",
        path: [...path, "surfaces", index, "ctas"],
        studio: "placements"
      }, {
        message: `Retention payload '${id}' has no CTA with role "continue". A retention payload on an in-app template must let the user proceed.`,
        detail: 'Add a CTA with role "continue" to this surface.'
      }));
    });
  }
  return findings;
}
function checkGateDismiss(graph) {
  const findings = [];
  const uiPaths = ctaPathDefinitions(graph);
  const templates = customTemplates(graph);
  for (const { payload, category, path, parentFound } of placementPayloads(graph)) {
    if (!parentFound || category !== "gated") continue;
    const id = String(payload.payload_id ?? payload.id ?? "");
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    surfaces.forEach((surface, index) => {
      if (!isRecord(surface) || typeof surface.template_id !== "string") return;
      const componentType = templateComponentType(surface.template_id, templates);
      const authored = authoredSurfaceCtas(surface);
      const resolved = resolveCtas(authored, { componentType, uiPaths });
      const dismissIdx = resolved.findIndex((c) => c.role === "dismiss");
      if (dismissIdx === -1) return;
      findings.push(finding2("VAL-PLC-14", {
        object_type: "placement_payload",
        object_id: id,
        field: "ctas",
        path: [...path, "surfaces", index, "ctas", dismissIdx],
        studio: "placements"
      }, {
        message: `Gated payload '${id}' has a CTA with role "dismiss". Gates must not have a dismiss button.`,
        detail: 'Remove the dismiss role or change it to "not_now".'
      }));
    });
  }
  return findings;
}
function checkMixedCtaShapes(graph) {
  const findings = [];
  for (const { payload, path } of placementPayloads(graph)) {
    const id = String(payload.payload_id ?? payload.id ?? "");
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    surfaces.forEach((surface, index) => {
      if (!isRecord(surface)) return;
      if (surfaceAuthorsCtas(surface) && surfaceAuthorsLegacyLabel(surface)) {
        findings.push(finding2("VAL-PLC-15", {
          object_type: "placement_payload",
          object_id: id,
          field: "ctas",
          path: [...path, "surfaces", index],
          studio: "placements"
        }, {
          message: `Payload '${id}' surface authors both ctas and legacy fields.cta_label; ctas takes precedence.`,
          detail: "Remove the legacy fields.cta_label or migrate it into ctas."
        }));
      }
    });
  }
  (graph.message_blocks ?? []).forEach((block, blockIndex) => {
    const blockId = String(block.block_id ?? block.id ?? "");
    for (const { content, path } of messageBlockContents(block)) {
      if (!blockAuthorsCtas(content) || !blockAuthorsLegacyLabels(content)) continue;
      findings.push(finding2("VAL-PLC-15", {
        object_type: "message_block",
        object_id: blockId,
        field: "ctas",
        path: ["message_blocks", blockIndex, ...path],
        studio: "content"
      }, {
        message: `Message block '${blockId}' authors both ctas and legacy cta_label/secondary_cta_label; ctas takes precedence.`,
        detail: "Remove the legacy labels or migrate them into ctas."
      }));
    }
  });
  return findings;
}
function rowKeys(row) {
  return [row.unique_handle, row.handle, row.id].filter((key) => typeof key === "string" && key.length > 0);
}
function multiSizeAddonKeys(graph) {
  const addons = graph.addons ?? [];
  const counts = /* @__PURE__ */ new Map();
  const multi = /* @__PURE__ */ new Map();
  for (const variation of graph.addon_variations ?? []) {
    if (variation.is_current === false) continue;
    if (String(variation.visibility ?? "public") !== "public") continue;
    const parentRef = variation.addon_id ?? variation.addon_handle;
    if (typeof parentRef !== "string" || parentRef === "") continue;
    const addon = addons.find((row) => rowKeys(row).includes(parentRef));
    const parentKeys = addon ? rowKeys(addon) : [parentRef];
    const parent = parentKeys[0];
    const segment = variation.segment_id ?? variation.segment_handle ?? "_default";
    const key = JSON.stringify([String(variation.tenant_id ?? ""), parent, String(variation.billing_period ?? ""), String(segment)]);
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    if (count > 1) for (const k of parentKeys) multi.set(k, parent);
  }
  return multi;
}
function checkMultiSizeAddonCheckout(graph) {
  const multi = multiSizeAddonKeys(graph);
  if (multi.size === 0) return [];
  const variationKeys = new Set((graph.addon_variations ?? []).flatMap(rowKeys));
  const findings = [];
  for (const { payload, path } of placementPayloads(graph)) {
    const id = String(payload.payload_id ?? payload.id ?? "");
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    surfaces.forEach((surface, surfaceIndex) => {
      if (!isRecord(surface) || !Array.isArray(surface.ctas)) return;
      surface.ctas.forEach((cta, ctaIndex) => {
        if (!isRecord(cta) || cta.path !== "open_checkout" || !isRecord(cta.config)) return;
        const purchase = cta.config.purchase;
        if (typeof purchase !== "string" || variationKeys.has(purchase)) return;
        const addon = multi.get(purchase);
        if (addon === void 0) return;
        const label = typeof cta.label === "string" ? cta.label : "";
        findings.push(finding2("VAL-PLC-16", {
          object_type: "placement_payload",
          object_id: id,
          field: "ctas",
          path: [...path, "surfaces", surfaceIndex, "ctas", ctaIndex, "config", "purchase"],
          studio: "placements"
        }, {
          message: `Payload '${id}': CTA ${ctaIndex + 1} ("${label}") opens checkout for add-on '${purchase}', which sells several sizes; set purchase to the variation handle of the size it offers.`,
          detail: `Add-on '${addon}' has more than one Public variation in one billing period and segment, so the button cannot tell which size to sell.`
        }));
      });
    });
  }
  return findings;
}
function checkTrialRuleWidestAudience(graph) {
  const findings = [];
  for (const rule of graph.free_trial_rules ?? []) {
    const planId = rule.plan_id;
    const segmentId = rule.segment_id;
    const planUnset = planId === null || planId === void 0 || planId === "";
    const segmentUnset = segmentId === null || segmentId === void 0 || segmentId === "";
    if (!planUnset || !segmentUnset) continue;
    const ruleId = String(rule.handle ?? rule.id ?? "");
    findings.push(
      finding2("VAL-TRL-04", { object_type: "free_trial_rule", object_id: ruleId, studio: "trials" }, {
        message: `Trial rule '${ruleId || "unnamed"}' targets every user on every plan (no plan, no segment). Confirm the widest possible audience is intended.`
      })
    );
  }
  return findings;
}
var ID_HANDLE_PARITY_TABLES = [
  { table: "plans", handleField: "unique_handle", objectType: "plan" },
  { table: "addons", handleField: "unique_handle", objectType: "addon" },
  { table: "entitlements", handleField: "unique_handle", objectType: "entitlement" },
  { table: "segments", handleField: "handle", objectType: "segment" }
];
function checkIdHandleParity(graph) {
  const findings = [];
  for (const { table, handleField, objectType } of ID_HANDLE_PARITY_TABLES) {
    for (const row of graph[table] ?? []) {
      const id = typeof row.id === "string" ? row.id : "";
      if (!id) continue;
      const handleRaw = row[handleField];
      const handle = typeof handleRaw === "string" ? handleRaw : void 0;
      if (handle === id) continue;
      findings.push({
        code: "VAL-ID-01",
        severity: "error_draft",
        targetRef: {
          object_type: objectType,
          object_id: id,
          field: handleField,
          studio: "plans-entitlements"
        },
        message: handle === void 0 ? `${objectType} '${id}' has no ${handleField} \u2014 its id and handle must match before the plan-120 identity collapse.` : `${objectType} '${id}' has a diverging ${handleField} ('${handle}') \u2014 id and handle must match before the plan-120 identity collapse.`,
        detail: "Plan 120 collapses the config id and handle into a single identifier. Converge them (id === handle) so the redundant one can be dropped losslessly."
      });
    }
  }
  return findings;
}
function checkSegmentExperimentRefs(graph) {
  const segments = graph.segments;
  if (!segments?.length) return [];
  const knownHandles = /* @__PURE__ */ new Set();
  for (const exp of graph.experiments ?? []) {
    const handle = typeof exp.handle === "string" ? exp.handle : "";
    if (handle) knownHandles.add(handle);
  }
  const findings = [];
  for (const segment of segments) {
    const ref = segment.experiment_handle;
    if (typeof ref !== "string" || ref.length === 0) continue;
    if (knownHandles.has(ref)) continue;
    const segmentId = String(segment.handle ?? segment.id ?? "");
    findings.push(
      finding2(
        "VAL-SEG-01",
        { object_type: "segment", object_id: segmentId, field: "experiment_handle", studio: "targeting" },
        {
          message: `Segment '${segmentId}' enrols users into experiment '${ref}', which no experiment declares.`,
          detail: "`experiment_handle` must be an experiment's handle, not its id. A reference that matches nothing never enrols anyone, so the experiment appears live and silently collects no traffic."
        }
      )
    );
  }
  return findings;
}
function checkReservedSegmentHandles(graph) {
  const findings = [];
  for (const table of ["segments", "segment_values"]) {
    for (const [index, segment] of (graph[table] ?? []).entries()) {
      const handle = segment.handle;
      if (typeof handle !== "string" || !isReservedSegmentHandle(handle)) continue;
      if (table === "segments" && isGeneratedBuiltinSegment(segment)) continue;
      findings.push(
        finding2(
          "VAL-SEG-02",
          {
            object_type: "segment",
            object_id: handle,
            field: "handle",
            path: [table, index, "handle"],
            studio: "targeting"
          },
          {
            message: `Segment '${handle}' uses the reserved '${BUILTIN_SEGMENT_HANDLE_PREFIX}' handle prefix.`,
            detail: `Handles starting with '${BUILTIN_SEGMENT_HANDLE_PREFIX}' are reserved for RevTurbine's built-in segments, which are generated at export. Rename the segment; to target a built-in value, select it from the built-in dimension instead.`
          }
        )
      );
    }
  }
  return findings;
}
var HANDLE_UNIQUENESS_COLLECTIONS = [
  { table: "plans", handleFields: ["unique_handle", "handle"], objectType: "plan", studio: "plans-entitlements" },
  { table: "addons", handleFields: ["unique_handle", "handle"], objectType: "addon", studio: "plans-entitlements" },
  {
    table: "entitlements",
    handleFields: ["unique_handle", "handle"],
    objectType: "entitlement",
    studio: "plans-entitlements"
  },
  {
    table: "segments",
    handleFields: ["handle"],
    objectType: "segment",
    studio: "targeting",
    exempt: (row) => isGeneratedBuiltinSegment(row)
  },
  { table: "segment_values", handleFields: ["handle"], objectType: "segment", studio: "targeting" },
  { table: "seat_types", handleFields: ["handle"], objectType: "seat_type", studio: "plans-entitlements" }
];
function checkHandleUniqueness(graph) {
  const findings = [];
  for (const { table, handleFields, objectType, studio, exempt } of HANDLE_UNIQUENESS_COLLECTIONS) {
    const rows = graph[table];
    if (!rows?.length) continue;
    const seen = /* @__PURE__ */ new Set();
    for (const [index, row] of rows.entries()) {
      if (row.is_current === false) continue;
      if (exempt?.(row)) continue;
      const field = firstStringField(row, handleFields);
      if (!field) continue;
      const tenant = String(row.tenant_id ?? "");
      const environment = String(row.environment_id ?? "");
      const key = `${tenant}::${environment}::${field.value}`;
      if (!seen.has(key)) {
        seen.add(key);
        continue;
      }
      const id = String(row.id ?? field.value);
      findings.push(
        finding2(
          "VAL-UNI-01",
          {
            object_type: objectType,
            object_id: id,
            field: field.field,
            path: [table, index, field.field],
            studio
          },
          {
            detail: `Handle '${field.value}' is used by more than one ${objectType} \u2014 handles must be unique within a ${objectType} collection.`
          }
        )
      );
    }
  }
  return findings;
}
function checkExperimentMetricRefs(graph, knownMetricIds) {
  if (!knownMetricIds) return [];
  const findings = [];
  for (const experiment of graph.experiments ?? []) {
    const experimentId = String(experiment.handle ?? experiment.id ?? "");
    const fields = [
      ["primary_metric", experiment.primary_metric],
      ["secondary_metrics", experiment.secondary_metrics],
      ["guardrail_metrics", experiment.guardrail_metrics]
    ];
    for (const [field, raw] of fields) {
      const values = Array.isArray(raw) ? raw : [raw];
      for (const value of new Set(values.filter((item) => typeof item === "string" && item.length > 0))) {
        if (knownMetricIds.has(value)) continue;
        findings.push(
          finding2(
            "VAL-EXP-01",
            { object_type: "experiment", object_id: experimentId, field, studio: "optimization" },
            { message: `Experiment '${experimentId}' references metric '${value}', which the active Semantic Catalog does not declare.` }
          )
        );
      }
    }
  }
  return findings;
}
function finding2(catalogId, target, opts = {}) {
  const entry = getCatalogEntry(catalogId);
  const severity = entry?.severity ?? "warning";
  return {
    code: catalogId,
    severity,
    targetRef: target,
    message: opts.message ?? entry?.message ?? catalogId,
    ...entry?.specRef ? { specRef: entry.specRef } : {},
    ...opts.detail ? { detail: opts.detail } : {}
  };
}
function checkRuleOverlaps(graph) {
  const rules = graph.entitlement_rules;
  if (!rules?.length) return [];
  const segmentDimensions = /* @__PURE__ */ new Map();
  for (const seg of graph.segments ?? []) {
    const segId = String(seg.handle ?? seg.id ?? "");
    if (segId) segmentDimensions.set(segId, classifySegment(seg).dimensionKey);
  }
  const sigs = [];
  for (const rule of rules) {
    const id = String(rule.handle ?? rule.id ?? "");
    const entitlementId = typeof rule.entitlement_id === "string" ? rule.entitlement_id : "";
    const targetIds = /* @__PURE__ */ new Set();
    if (Array.isArray(rule.targets)) {
      for (const t of rule.targets) {
        if (t && typeof t === "object") {
          const obj = t;
          if (typeof obj.id === "string") {
            const kind = typeof obj.kind === "string" ? obj.kind : "plan";
            targetIds.add(`${kind}:${obj.id}`);
          }
        }
      }
    } else if (Array.isArray(rule.plan_ids)) {
      for (const pid of rule.plan_ids) {
        if (typeof pid === "string") targetIds.add(`plan:${pid}`);
      }
    } else if (rule.plan_id !== void 0 && rule.plan_id !== null) {
      targetIds.add(`plan:${String(rule.plan_id)}`);
    }
    const segmentIds = Array.isArray(rule.segment_ids) ? rule.segment_ids.filter((s) => typeof s === "string") : [];
    const segmentPairs = /* @__PURE__ */ new Set();
    for (const segId of segmentIds) {
      const dim = segmentDimensions.get(segId) ?? "";
      segmentPairs.add(`${dim}::${segId}`);
    }
    sigs.push({
      rule,
      id,
      entitlementId,
      targetIds,
      segmentPairs,
      matchesAllSegments: segmentIds.length === 0
    });
  }
  const overlapping = /* @__PURE__ */ new Set();
  for (let i = 0; i < sigs.length; i++) {
    for (let j = i + 1; j < sigs.length; j++) {
      const a = sigs[i];
      const b = sigs[j];
      if (!a.entitlementId || a.entitlementId !== b.entitlementId) continue;
      let sharedTarget = false;
      for (const t of a.targetIds) {
        if (b.targetIds.has(t)) {
          sharedTarget = true;
          break;
        }
      }
      if (!sharedTarget) continue;
      let overlaps = false;
      if (a.matchesAllSegments || b.matchesAllSegments) {
        overlaps = true;
      } else {
        for (const pair of a.segmentPairs) {
          if (b.segmentPairs.has(pair)) {
            overlaps = true;
            break;
          }
        }
      }
      if (overlaps) {
        overlapping.add(i);
        overlapping.add(j);
      }
    }
  }
  const findings = [];
  for (const idx of overlapping) {
    const sig = sigs[idx];
    const name = String(sig.rule.name ?? sig.id);
    findings.push(
      finding2(
        "VAL-PLN-05",
        {
          object_type: "entitlement_rule",
          object_id: sig.id,
          studio: "plans-entitlements"
        },
        {
          message: `Entitlement rule '${name}' overlaps another rule for the same entitlement on a shared target and segment \u2014 only one will apply.`,
          detail: "Ordinary overlapping grants use the most permissive value; purchased seat, usage and recurring credit allowances add to it (plans-entitlements-studio-ui.md \xA72.3.2). Adjust the segment selection if this is unintended."
        }
      )
    );
  }
  return findings;
}
function checkPublicVariationCollisions(graph) {
  return [
    ...collectPublicCollisions(graph.plan_variations, "plan_variation", "plan_id"),
    ...collectPublicCollisions(graph.addon_variations, "addon_variation", "addon_id", graph.entitlement_rules)
  ];
}
function checkPaidStripeLinks(graph, connection) {
  if (connection === void 0) return [];
  const findings = [];
  const studio = "plans-entitlements";
  for (const [collection, objectType, parentLabel, parentFields] of [
    ["plan_variations", "plan_variation", "plan", ["plan_handle", "plan_id"]],
    ["addon_variations", "addon_variation", "add-on", ["addon_handle", "addon_id"]]
  ]) {
    for (const row of graph[collection] ?? []) {
      if (row.is_current === false || row.is_deleted === true || row.active === false) continue;
      if (row.price_source === "clerk") continue;
      const amount = row.price_amount;
      const paidAmount = (typeof amount === "number" || typeof amount === "string") && Number(amount) > 0;
      if (!paidAmount && row.pricing_model !== "tiered") continue;
      if (connection === "disconnected") {
        return [finding2("VAL-PLN-09", { studio })];
      }
      if (typeof row.stripe_price_id === "string" && row.stripe_price_id.trim() !== "") continue;
      const handle = firstStringField(row, ["handle", "id"])?.value;
      const parent = firstStringField(row, parentFields)?.value;
      const priceLabel = handle ? `Price '${handle}'` : "A price";
      const parentName = parent ? `the ${parentLabel} '${parent}'` : `its ${parentLabel}`;
      findings.push(finding2("VAL-PLN-09", {
        object_type: objectType,
        object_id: handle,
        field: "stripe_price_id",
        studio
      }, {
        message: `${priceLabel} on ${parentName} has no Stripe price linked. Link it so RevTurbine can match Stripe subscriptions and purchases.`
      }));
    }
  }
  return findings;
}
var GRANT_VALUE_FIELDS = [
  "allowance_value",
  "limit_value",
  "included_count",
  "tier_value",
  "rate_value",
  "enabled"
];
function ruleGrantAmount(rule) {
  const oneTime = rule.one_time_grant ?? rule.initial_grant;
  if (oneTime != null) return JSON.stringify(oneTime);
  for (const field of GRANT_VALUE_FIELDS) {
    if (rule[field] != null) return JSON.stringify(rule[field]);
  }
  return "null";
}
function addonVariationGrantSignature(variation, rules) {
  const keys = [variation.handle, variation.unique_handle, variation.anchor_id, variation.id].filter((key) => typeof key === "string" && key.length > 0);
  if (!keys.length || !rules?.length) return "";
  const pairs = /* @__PURE__ */ new Set();
  for (const rule of rules) {
    const targets = Array.isArray(rule.targets) ? rule.targets : [];
    const targetsVariation = targets.some((target) => isRecord(target) && target.kind === "addon_variation" && typeof target.id === "string" && keys.includes(target.id));
    if (!targetsVariation) continue;
    pairs.add(`${String(rule.entitlement_id ?? "")}=${ruleGrantAmount(rule)}`);
  }
  return [...pairs].sort().join("|");
}
function collectPublicCollisions(rows, objectType, parentField, entitlementRules) {
  if (!rows?.length) return [];
  const parentHandleField = parentField === "plan_id" ? "plan_handle" : "addon_handle";
  const isAddon = parentField === "addon_id";
  const publicByTuple = /* @__PURE__ */ new Map();
  for (const row of rows) {
    if (row.is_current === false) continue;
    if (String(row.visibility ?? "public") !== "public") continue;
    const parentRef = row[parentField] ?? row[parentHandleField];
    if (parentRef == null || String(parentRef) === "") continue;
    const segmentRef = row.segment_id ?? row.segment_handle;
    const tenant = String(row.tenant_id ?? "");
    const parent = String(parentRef);
    const period = String(row.billing_period ?? "");
    const segment = segmentRef == null ? "_default" : String(segmentRef);
    const signature = isAddon ? addonVariationGrantSignature(row, entitlementRules) : "";
    const key = JSON.stringify([tenant, parent, period, segment, signature]);
    const id = String(row.handle ?? row.id ?? "");
    const bucket = publicByTuple.get(key);
    if (bucket) bucket.ids.push(id);
    else publicByTuple.set(key, { ids: [id], parent, period, segment });
  }
  const findings = [];
  for (const bucket of publicByTuple.values()) {
    if (bucket.ids.length < 2) continue;
    const allIds = [...bucket.ids].sort();
    const segmentLabel = bucket.segment === "_default" ? "no segment" : `segment ${bucket.segment}`;
    const parentLabel = parentField === "plan_id" ? "plan" : "add-on";
    for (const id of bucket.ids) {
      findings.push(
        finding2(
          "VAL-PLN-06",
          {
            object_type: objectType,
            object_id: id,
            field: "visibility",
            studio: "plans-entitlements"
          },
          {
            message: isAddon ? `Variation '${id}' is one of ${bucket.ids.length} marked Public for the same ${parentLabel}, billing period '${bucket.period}', and ${segmentLabel}, and they grant the same amounts \u2014 several sizes may be Public, but sizes must differ in what they grant.` : `Variation '${id}' is one of ${bucket.ids.length} marked Public for the same ${parentLabel}, billing period '${bucket.period}', and ${segmentLabel} \u2014 only one may be Public.`,
            detail: isAddon ? `Change what the entitlement rules grant one of [${allIds.join(", ")}], or set all but one to Unlisted or Legacy before deploying.` : `Set all but one of [${allIds.join(", ")}] to Unlisted or Legacy before deploying.`
          }
        )
      );
    }
  }
  return findings;
}

// scaffold/src/core/validation/zod-adapter.ts
function fieldLabel(path) {
  if (!path || path.length === 0) return "This value";
  return String(path[path.length - 1]);
}
function messageForZodIssue(issue) {
  const field = fieldLabel(issue.path);
  switch (issue.code) {
    case "invalid_type":
      return issue.input === void 0 ? `${field} is required.` : `${field} must be a ${issue.expected ?? "valid value"}.`;
    case "invalid_value": {
      const values = (issue.values ?? []).filter(
        (v) => ["string", "number", "boolean"].includes(typeof v)
      );
      return values.length > 0 ? `${field} must be one of: ${values.map((v) => `'${String(v)}'`).join(", ")}.` : `${field} must be one of the allowed values.`;
    }
    case "invalid_format":
      return `${field} isn't in a valid format.`;
    case "too_small":
      return `${field} is too small.`;
    case "too_big":
      return `${field} is too large.`;
    case "unrecognized_keys":
      return `${field} isn't a recognized setting.`;
    default:
      return issue.message ?? `${field} is invalid.`;
  }
}
function targetRefForIssue(issue, basePath) {
  const path = [...basePath, ...issue.path ?? []].map(
    (seg) => typeof seg === "number" ? seg : String(seg)
  );
  return { path };
}
function zodErrorToFindings(error, opts = {}) {
  const basePath = opts.basePath ?? [];
  return error.issues.map((issue) => ({
    code: issue.code ?? "invalid",
    severity: "error_draft",
    targetRef: targetRefForIssue(issue, basePath),
    message: messageForZodIssue(issue),
    ...opts.specRef ? { specRef: opts.specRef } : {}
  }));
}

// scaffold/src/core/validation/evaluate.ts
function spotlights(finding3, focus) {
  if (!focus) return false;
  const { object_type, object_id } = finding3.targetRef;
  if (focus.object_id != null && object_id !== focus.object_id) return false;
  if (focus.object_type != null && object_type !== focus.object_type) return false;
  return focus.object_id != null || focus.object_type != null;
}
function evaluate(graph, opts = {}) {
  const findings = [];
  if (opts.structuralErrors) {
    const errors = Array.isArray(opts.structuralErrors) ? opts.structuralErrors : [opts.structuralErrors];
    for (const error of errors) findings.push(...zodErrorToFindings(error));
  }
  findings.push(...runSemanticRules(graph, opts));
  if (!opts.focus) return findings;
  return findings.map((f) => spotlights(f, opts.focus) ? { ...f, spotlight: true } : f);
}

// scaffold/src/config/models/schema.ts
import { z as z17 } from "zod";

// scaffold/src/trials/models/schema.ts
import { z as z13 } from "zod";

// scaffold/src/core/storage-scope.ts
import { z as z12 } from "zod";
var storageOnly = { ...DataClassification.Operational, ...ServerOnly, readOnly: true };
var StoredEnvironmentIdField = z12.string().min(1).max(255).default("production").meta(storageOnly);
var BillingScopeKeyField = z12.string().regex(/^(production|env1:[0-9a-f]{64})$/).default("production").meta(storageOnly);

// scaffold/src/trials/models/schema.ts
var { Unrestricted: Unrestricted5 } = DataClassification;
var { Persisted: Persisted4, Transient: Transient5 } = SchemaPersistence;
var { Internal: Internal4 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS3 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PENDING_PLAYBOOK_SDK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: true
});
var TrialStatusSchema = z13.enum(["not_started", "active", "expired", "converted", "cancelled"]).meta(
  { id: "TrialStatus", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var TrialLimitTypeSchema = z13.enum(["time", "usage"]).meta(
  { id: "TrialLimitType", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var FreeTrialRuleCoreFieldsSchema = z13.object({
  name: NameField.meta(Unrestricted5),
  handle: HandleField.meta(Unrestricted5),
  // plan_id null = "All plans" — see plans-entitlements-studio-ui.md §2.4.1.
  plan_id: z13.string().nullable().optional().meta(Unrestricted5),
  segment_id: z13.string().nullable().optional().meta(Unrestricted5),
  // Defaults to 'time' so every pre-existing rule keeps its current
  // duration-based semantics. Set to 'usage' to scope the trial by
  // consumption of `usage_entitlement_handle` up to
  // `usage_limit_value`; the time fields below are then ignored.
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted5),
  // Time-based: rule is skipped at runtime when null/blank. The
  // Default Trial Length global was removed (no fallback exists).
  duration_days: z13.number().int().min(1).max(365).nullable().optional().meta(Unrestricted5),
  grace_period_days: z13.number().int().min(0).default(0).meta(Unrestricted5),
  // Usage-based: the entitlement whose consumption gates the trial,
  // and the cap. Both required when `trial_limit_type === 'usage'`;
  // otherwise ignored. Cross-field validation is done at the API
  // boundary (web app's POST handler) rather than here so partial
  // drafts stay round-trippable.
  usage_entitlement_handle: z13.string().min(1).optional().meta(Unrestricted5),
  usage_limit_value: z13.number().int().min(1).optional().meta(Unrestricted5),
  require_payment_method: z13.boolean().default(false).meta(Unrestricted5),
  auto_convert: z13.boolean().default(true).meta(Unrestricted5),
  /**
   * Post-trial destination plans. At end of trial the control plane
   * places the user on either:
   *   - `convert_to_plan_id` — typically a PAID plan; the user must
   *     already have a payment method on file (require_payment_method
   *     usually implies this). Used when `auto_convert: true` AND
   *     the user has met any conversion preconditions.
   *   - `fallback_plan_id` — typically a FREE plan (the company's
   *     Free tier or equivalent "no plan"). Used when the user did
   *     not convert (auto_convert: false, missing payment method,
   *     declined upsell, etc.). When unset the user reverts to
   *     "no plan" / pre-trial state.
   */
  convert_to_plan_id: z13.string().optional().meta(Unrestricted5),
  fallback_plan_id: z13.string().optional().meta(Unrestricted5),
  limit_per_customer: z13.number().int().min(1).default(1).meta(Unrestricted5),
  is_active: z13.boolean().default(true).meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
});
var FreeTrialRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z13.string().min(1).meta({ ...Unrestricted5, readOnly: true })
}).merge(FreeTrialRuleCoreFieldsSchema).meta(
  { id: "FreeTrialRule", "x-revturbine-schema-persistence": Persisted4, "x-revturbine-schema-exposure": Internal4, ...PLAYBOOK_SDK_FACETS3, ...namedIdentity() }
);
var FreeTrialRuleAnchorSchema = makeAnchor("FreeTrialRuleAnchor");
var ReverseTrialStartPolicySchema = z13.enum(["signup", "first_premium_access", "manual"]).meta(
  { id: "ReverseTrialStartPolicy", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var ReverseTrialRuleCoreFieldsSchema = z13.object({
  name: NameField.meta(Unrestricted5),
  handle: HandleField.meta(Unrestricted5),
  premium_plan_id: z13.string().min(1).meta(Unrestricted5),
  fallback_plan_id: z13.string().min(1).meta(Unrestricted5),
  segment_id: z13.string().nullable().optional().meta(Unrestricted5),
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted5),
  duration_days: z13.number().int().min(1).max(365).nullable().optional().meta(Unrestricted5),
  usage_entitlement_handle: z13.string().min(1).optional().meta(Unrestricted5),
  usage_limit_value: z13.number().int().min(1).optional().meta(Unrestricted5),
  start_policy: ReverseTrialStartPolicySchema.default("signup").meta(Unrestricted5),
  show_upgrade_prompt_at_day: z13.number().int().min(0).optional().meta(Unrestricted5),
  entitlements_during_trial: z13.array(z13.string()).default([]).meta(Unrestricted5),
  is_active: z13.boolean().default(true).meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
});
var ReverseTrialRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z13.string().min(1).meta({ ...Unrestricted5, readOnly: true })
}).merge(ReverseTrialRuleCoreFieldsSchema).meta(
  { id: "ReverseTrialRule", "x-revturbine-schema-persistence": Persisted4, "x-revturbine-schema-exposure": Internal4, ...PLAYBOOK_SDK_FACETS3, ...namedIdentity() }
);
var ReverseTrialRuleAnchorSchema = makeAnchor("ReverseTrialRuleAnchor");
var TrialLimitPolicySchema = z13.enum(["1_per_lifetime", "1_per_plan", "1_per_year", "unlimited"]).meta(
  { id: "TrialLimitPolicy", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var TrialEligibilityScopeSchema = z13.enum(["per_customer", "per_email_domain"]).meta(
  { id: "TrialEligibilityScope", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var FreeTrialSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  trial_limit_policy: TrialLimitPolicySchema.default("1_per_lifetime").meta(Unrestricted5),
  eligibility_scope: TrialEligibilityScopeSchema.default("per_customer").meta(Unrestricted5)
}).meta(
  { id: "FreeTrialSettings", "x-revturbine-schema-persistence": Persisted4, "x-revturbine-schema-exposure": Internal4, ...PENDING_PLAYBOOK_SDK_FACETS }
);
var ReverseTrialSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  trial_limit_policy: TrialLimitPolicySchema.default("1_per_lifetime").meta(Unrestricted5),
  eligibility_scope: TrialEligibilityScopeSchema.default("per_customer").meta(Unrestricted5)
}).meta(
  { id: "ReverseTrialSettings", "x-revturbine-schema-persistence": Persisted4, "x-revturbine-schema-exposure": Internal4, ...PENDING_PLAYBOOK_SDK_FACETS }
);
var TrialInstanceSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  environment_id: StoredEnvironmentIdField,
  customer_id: z13.string().min(1).meta(Unrestricted5),
  rule_id: z13.string().min(1).meta(Unrestricted5),
  rule_type: z13.enum(["free_trial", "reverse_trial"]).meta(Unrestricted5),
  plan_id: z13.string().min(1).meta(Unrestricted5),
  status: TrialStatusSchema.default("active").meta(Unrestricted5),
  started_at: z13.string().datetime().meta({ ...Unrestricted5, readOnly: true }),
  /**
   * Time-based expiry. Required for time-based trials; null for
   * pure usage-based trials (which expire when consumption crosses
   * `usage_limit_value` regardless of clock time).
   */
  expires_at: z13.string().datetime().nullable().optional().meta(Unrestricted5),
  /**
   * Snapshot of the rule's `trial_limit_type` at the moment the
   * instance was created. Persisted so subsequent changes to the
   * rule's mode don't retroactively alter the user's trial
   * semantics. Defaults to 'time' for backward compatibility with
   * pre-existing instances.
   */
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted5),
  /**
   * Snapshot of the rule's `usage_entitlement_handle` for
   * usage-based trials. Server queries the user's current
   * consumption of this entitlement to derive
   * `UserTrialStatus.usage_consumed` at read time.
   */
  usage_entitlement_handle: z13.string().min(1).optional().meta(Unrestricted5),
  /**
   * Snapshot of the rule's `usage_limit_value`. Persisted so
   * mid-trial limit changes on the rule don't shrink/expand a
   * user's in-flight trial.
   */
  usage_limit_value: z13.number().int().min(1).optional().meta(Unrestricted5),
  converted_at: NullableDatetimeField.meta(Unrestricted5),
  cancelled_at: NullableDatetimeField.meta(Unrestricted5),
  /**
   * Stable identity of the trial EPISODE this row represents
   * (BL-0247 / plan 276 TASK-12). A customer can run more than one
   * trial, and a subscription can re-enter `trialing`, so the
   * (customer, subscription) pair does not name an occurrence. The
   * billing lane already discriminates an episode by the Stripe
   * subscription id plus its `trial_start`; this column persists
   * that same discriminator so a fact about one episode can be
   * written to exactly that episode's row.
   *
   * Nullable: rows created before the column existed, and rows
   * created by paths that have no Stripe evidence to mint an id
   * from, carry NULL. NULL means "this episode has no first-class
   * identity", never "episode zero" — and Postgres treats NULLs as
   * distinct, so the composite UNIQUE below does not collapse them.
   */
  trial_episode_id: z13.string().min(1).nullable().optional().meta(Unrestricted5),
  /**
   * The Stripe subscription this episode belongs to — the binding
   * that lets a Stripe fact resolve one episode without guessing
   * (BL-0245 carried this in `metadata.stripe_subscription_id`).
   * Nullable because a trial need not originate from Stripe at all.
   */
  stripe_subscription_id: z13.string().min(1).nullable().optional().meta(Unrestricted5),
  /**
   * The EVIDENCED end of the episode: the moment a provider fact
   * said the trial actually stopped. Distinct from `expires_at`,
   * which is the SCHEDULED end and must stay distinguishable
   * (plan 276 R-1 — no clock authority; an elapsed `expires_at`
   * with no fact behind it is not an end). Null until a fact
   * proves one.
   */
  actual_end_at: NullableDatetimeField.meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
}).meta(
  { id: "TrialInstance", "x-revturbine-schema-persistence": Persisted4, "x-revturbine-schema-exposure": Internal4 }
);
var trialPaths = {
  "/api/free-trial-rule-anchors": {
    get: operation({
      operationId: "listFreeTrialRuleAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List free trial rule anchors (identity registry)",
      tags: ["trials"],
      responses: {
        "200": { description: "Free trial rule anchor list", content: { "application/json": { schema: ListEnvelope(FreeTrialRuleAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "free-trial-rule-anchors", persistence: { table: "freeTrialRules", mode: "list" } }
    })
  },
  "/api/trials/free-rules": {
    get: operation({
      operationId: "listFreeTrialRules",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List free trial rules",
      tags: ["trials"],
      responses: { "200": { description: "Free trial rule list", content: { "application/json": { schema: ListEnvelope(FreeTrialRuleSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createFreeTrialRule",
      summary: "Create free trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: FreeTrialRuleSchema } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: FreeTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "create" } }
    })
  },
  "/api/trials/free-rules/{ruleId}": {
    get: operation({
      operationId: "getFreeTrialRule",
      requestParams: { path: z13.object({ ruleId: z13.string() }) },
      summary: "Get free trial rule",
      tags: ["trials"],
      responses: { "200": { description: "Free trial rule", content: { "application/json": { schema: FreeTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateFreeTrialRule",
      requestParams: { path: z13.object({ ruleId: z13.string() }) },
      summary: "Update free trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: FreeTrialRuleSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: FreeTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteFreeTrialRule",
      requestParams: { path: z13.object({ ruleId: z13.string() }) },
      summary: "Delete free trial rule",
      tags: ["trials"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "delete" } }
    })
  },
  "/api/reverse-trial-rule-anchors": {
    get: operation({
      operationId: "listReverseTrialRuleAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List reverse trial rule anchors (identity registry)",
      tags: ["trials"],
      responses: {
        "200": { description: "Reverse trial rule anchor list", content: { "application/json": { schema: ListEnvelope(ReverseTrialRuleAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rule-anchors", persistence: { table: "reverseTrialRules", mode: "list" } }
    })
  },
  "/api/trials/reverse-rules": {
    get: operation({
      operationId: "listReverseTrialRules",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List reverse trial rules",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial rule list", content: { "application/json": { schema: ListEnvelope(ReverseTrialRuleSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createReverseTrialRule",
      summary: "Create reverse trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: ReverseTrialRuleSchema } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: ReverseTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "create" } }
    })
  },
  "/api/trials/reverse-rules/{ruleId}": {
    get: operation({
      operationId: "getReverseTrialRule",
      requestParams: { path: z13.object({ ruleId: z13.string() }) },
      summary: "Get reverse trial rule",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial rule", content: { "application/json": { schema: ReverseTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateReverseTrialRule",
      requestParams: { path: z13.object({ ruleId: z13.string() }) },
      summary: "Update reverse trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: ReverseTrialRuleSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: ReverseTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteReverseTrialRule",
      requestParams: { path: z13.object({ ruleId: z13.string() }) },
      summary: "Delete reverse trial rule",
      tags: ["trials"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "delete" } }
    })
  },
  "/api/trials/free-settings": {
    get: operation({
      operationId: "listFreeTrialSettings",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List free trial settings (one row per tenant)",
      tags: ["trials"],
      responses: { "200": { description: "Free trial settings list", content: { "application/json": { schema: ListEnvelope(FreeTrialSettingsSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "free-trial-settings", persistence: { table: "freeTrialSettings", mode: "list" } }
    }),
    post: operation({
      operationId: "createFreeTrialSettings",
      summary: "Create free trial settings",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: FreeTrialSettingsSchema } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: FreeTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "free-trial-settings", persistence: { table: "freeTrialSettings", mode: "create" } }
    })
  },
  "/api/trials/free-settings/{settingsId}": {
    get: operation({
      operationId: "getFreeTrialSettings",
      requestParams: { path: z13.object({ settingsId: z13.string() }) },
      summary: "Get free trial settings",
      tags: ["trials"],
      responses: { "200": { description: "Free trial settings", content: { "application/json": { schema: FreeTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "free-trial-settings", persistence: { table: "freeTrialSettings", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateFreeTrialSettings",
      requestParams: { path: z13.object({ settingsId: z13.string() }) },
      summary: "Update free trial settings",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: FreeTrialSettingsSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: FreeTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "free-trial-settings", persistence: { table: "freeTrialSettings", mode: "update" } }
    })
  },
  "/api/trials/reverse-settings": {
    get: operation({
      operationId: "listReverseTrialSettings",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List reverse trial settings (one row per tenant)",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial settings list", content: { "application/json": { schema: ListEnvelope(ReverseTrialSettingsSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-settings", persistence: { table: "reverseTrialSettings", mode: "list" } }
    }),
    post: operation({
      operationId: "createReverseTrialSettings",
      summary: "Create reverse trial settings",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: ReverseTrialSettingsSchema } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: ReverseTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-settings", persistence: { table: "reverseTrialSettings", mode: "create" } }
    })
  },
  "/api/trials/reverse-settings/{settingsId}": {
    get: operation({
      operationId: "getReverseTrialSettings",
      requestParams: { path: z13.object({ settingsId: z13.string() }) },
      summary: "Get reverse trial settings",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial settings", content: { "application/json": { schema: ReverseTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-settings", persistence: { table: "reverseTrialSettings", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateReverseTrialSettings",
      requestParams: { path: z13.object({ settingsId: z13.string() }) },
      summary: "Update reverse trial settings",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: ReverseTrialSettingsSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: ReverseTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-settings", persistence: { table: "reverseTrialSettings", mode: "update" } }
    })
  },
  "/api/trials/instances": {
    get: operation({
      operationId: "listTrialInstances",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List trial instances",
      tags: ["trials"],
      responses: { "200": { description: "Trial instance list", content: { "application/json": { schema: ListEnvelope(TrialInstanceSchema) } } } },
      // One row per trial EPISODE (BL-0247 / plan 276 TASK-12). This is the
      // ON CONFLICT target the Stripe binding writer upserts against, so a
      // re-delivered `customer.subscription.*` event updates the episode it
      // already created instead of minting a duplicate. NULL episode ids are
      // distinct in Postgres, so pre-existing and non-Stripe rows are unaffected.
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "list", uniqueBy: ["tenant_id", "customer_id", "trial_episode_id"], additionalUniqueBy: [["tenant_id", "environment_id", "customer_id", "trial_episode_id"]] } }
    })
  },
  "/api/trials/instances/{instanceId}": {
    get: operation({
      operationId: "getTrialInstance",
      requestParams: { path: z13.object({ instanceId: z13.string() }) },
      summary: "Get trial instance",
      tags: ["trials"],
      responses: { "200": { description: "Trial instance", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "get" } }
    })
  },
  "/api/trials/instances/{instanceId}/cancel": {
    post: operation({
      operationId: "cancelTrialInstance",
      requestParams: { path: z13.object({ instanceId: z13.string() }) },
      summary: "Cancel an active trial",
      tags: ["trials"],
      responses: { "200": { description: "Cancelled", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "update" } }
    })
  },
  "/api/trials/instances/{instanceId}/convert": {
    post: operation({
      operationId: "convertTrialInstance",
      requestParams: { path: z13.object({ instanceId: z13.string() }) },
      summary: "Convert trial to paid subscription",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: z13.object({ plan_id: z13.string().optional() }) } } },
      responses: { "200": { description: "Converted", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "update" } }
    })
  }
};

// scaffold/src/plans/models/schema.ts
import { z as z16 } from "zod";

// scaffold/src/core/content-digest.ts
import { z as z14 } from "zod";
var sha256HexField = z14.string().regex(/^[a-f0-9]{64}$/, "sha256 must be 64-char lowercase hex");

// scaffold/src/core/environment/http-contract.ts
import { z as z15 } from "zod";
var errorBody = z15.object({
  error: z15.string(),
  details: z15.unknown().optional(),
  "x-request-id": z15.string()
});
var headers = {
  "x-request-id": {
    description: "Correlation ID, also present in the JSON response body.",
    required: true,
    // Response Header Objects take an OpenAPI schema, not a Zod instance.
    schema: { type: "string" }
  }
};
function environmentBodyResponses(body, description) {
  return {
    "200": {
      description,
      headers,
      content: { "application/json": { schema: body } }
    },
    default: {
      description: "Error (4xx or 5xx)",
      headers,
      content: { "application/json": { schema: errorBody } }
    }
  };
}

// scaffold/src/plans/models/schema.ts
var { Unrestricted: Unrestricted6, Financial } = DataClassification;
var { Persisted: Persisted5, Transient: Transient6 } = SchemaPersistence;
var { External: External5 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS4 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PLAYBOOK_AUTHORING_FACETS = schemaFacets(SchemaContext.Playbook, { sdkInput: false });
var BILLING_FACETS = schemaFacets(SchemaContext.Billing, { sdkInput: false });
var PlanVisibilitySchema = z16.enum(["public", "unlisted", "legacy"]).meta(
  {
    id: "PlanVisibility",
    "x-revturbine-schema-persistence": Transient6,
    "x-revturbine-schema-exposure": External5
  }
);
var PricingModelSchema = z16.enum(["flat", "per_unit", "tiered", "metered"]).meta(
  {
    id: "PricingModel",
    "x-revturbine-schema-persistence": Transient6,
    "x-revturbine-schema-exposure": External5
  }
);
var PriceSourceSchema = z16.enum(["stripe", "static", "clerk"]).meta(
  {
    id: "PriceSource",
    "x-revturbine-schema-persistence": Transient6,
    "x-revturbine-schema-exposure": External5
  }
);
function isValidClerkPlanVariation(value) {
  return value.price_source !== "clerk" || !value.stripe_price_id && (value.billing_period === "monthly" || value.billing_period === "annual");
}
var PlanSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  name: NameField.meta(Unrestricted6),
  handle: HandleField.meta(Unrestricted6),
  tier_position: z16.number().int().min(0).default(0).meta(Unrestricted6),
  sort_order: z16.number().int().default(0).meta(Unrestricted6),
  // Plan-level visibility default (plan 91 Part B). Distinct from the
  // per-variation `PlanVariationSchema.visibility`: a free/custom tier with no
  // priced variation can still be unlisted/legacy. Persisted so it round-trips
  // (plan 146 found it was declared on the portable config but had no column).
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted6),
  metadata: MetadataField.meta(Unrestricted6)
}).meta(
  {
    id: "Plan",
    "x-revturbine-schema-persistence": Persisted5,
    "x-revturbine-schema-exposure": External5,
    ...PLAYBOOK_SDK_FACETS4,
    ...namedIdentity()
  }
);
var PlanAnchorSchema = makeAnchor("PlanAnchor");
var PlanVariationSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted6, readOnly: true }),
  plan_id: z16.string().min(1).meta(Unrestricted6),
  billing_period: z16.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted6),
  segment_id: z16.string().nullable().default(null).meta(Unrestricted6),
  price_amount: z16.number().min(0).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted6),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted6),
  // Soft reference → StripePrice.stripe_price_id (the backend Stripe-price mirror).
  // No DB foreign key: stripe_price_id lives on the append-only version tables and
  // a hard FK would block plan-122 price-deletion sync (plan 118 FK decision, devkit #472).
  stripe_price_id: z16.string().optional().meta(Unrestricted6),
  price_source: PriceSourceSchema.default("static").meta(Unrestricted6)
}).refine(isValidClerkPlanVariation, { message: "Clerk variations require monthly or annual billing and no Stripe price ID.", path: ["price_source"] }).meta(
  {
    id: "PlanVariation",
    "x-revturbine-schema-persistence": Persisted5,
    "x-revturbine-schema-exposure": External5,
    ...BILLING_FACETS,
    ...mintedIdentity()
  }
);
var PlanVariationAnchorSchema = makeAnchor("PlanVariationAnchor");
var AddOnSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  name: NameField.meta(Unrestricted6),
  handle: HandleField.meta(Unrestricted6),
  sort_order: z16.number().int().default(0).meta(Unrestricted6),
  // Add-on visibility default — same rationale as PlanSchema (plan 91 Part B);
  // metadata, not price, so it lives on the add-on independent of variations.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted6),
  metadata: MetadataField.meta(Unrestricted6)
}).meta(
  {
    id: "AddOn",
    "x-revturbine-schema-persistence": Persisted5,
    "x-revturbine-schema-exposure": External5,
    ...PLAYBOOK_AUTHORING_FACETS,
    ...namedIdentity()
  }
);
var AddOnAnchorSchema = makeAnchor("AddOnAnchor");
var AddOnVariationSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted6, readOnly: true }),
  addon_id: z16.string().min(1).meta(Unrestricted6),
  // 'one_time' is first-class — Stripe one-time Prices (credit packs,
  // expansion packages) bind here without coercion to 'custom'.
  billing_period: z16.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted6),
  segment_id: z16.string().nullable().default(null).meta(Unrestricted6),
  price_amount: z16.number().min(0).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted6),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted6),
  // Soft reference → StripePrice.stripe_price_id (the backend Stripe-price mirror).
  // No DB foreign key: stripe_price_id lives on the append-only version tables and
  // a hard FK would block plan-122 price-deletion sync (plan 118 FK decision, devkit #472).
  stripe_price_id: z16.string().optional().meta(Unrestricted6),
  price_source: PriceSourceSchema.exclude(["clerk"]).default("static").meta(Unrestricted6)
}).meta(
  {
    id: "AddOnVariation",
    "x-revturbine-schema-persistence": Persisted5,
    "x-revturbine-schema-exposure": External5,
    ...BILLING_FACETS,
    ...mintedIdentity()
  }
);
var AddOnVariationAnchorSchema = makeAnchor("AddOnVariationAnchor");
var StripePriceBillingPeriodSchema = z16.enum(["monthly", "annual", "one_time", "custom"]).meta({
  id: "StripePriceBillingPeriod",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": External5
});
var StripePriceSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  stripe_price_id: z16.string().min(1).meta(Unrestricted6),
  stripe_product_id: z16.string().min(1).meta(Unrestricted6),
  billing_period: StripePriceBillingPeriodSchema.meta(Unrestricted6),
  unit_amount_cents: z16.number().int().min(0).nullable().default(null).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted6),
  nickname: z16.string().nullable().default(null).meta(Unrestricted6),
  // Placeholder/seed price (demo or pre-integration tenants) vs a real
  // Stripe-synced mirror row. Migration backfills existing seed rows to true.
  is_mock: z16.boolean().default(false).meta(Unrestricted6),
  // Timestamp of the last successful sync from Stripe; null for rows that were
  // never sourced from a real Stripe Price (seeds/mocks).
  last_updated_from_stripe: NullableDatetimeField.meta(Unrestricted6)
}).meta({
  id: "StripePrice",
  "x-revturbine-schema-persistence": Persisted5,
  "x-revturbine-schema-exposure": External5,
  ...BILLING_FACETS
});
var PlanWriteSchema = toWritableSchema(PlanSchema);
var PlanVariationWriteSchema = toWritableSchema(PlanVariationSchema);
var AddOnWriteSchema = toWritableSchema(AddOnSchema);
var AddOnVariationWriteSchema = toWritableSchema(AddOnVariationSchema);
var StripePriceWriteSchema = toWritableSchema(StripePriceSchema);
var FamilyRowReferenceSchema = z16.strictObject({
  anchor_id: PlanSchema.shape.anchor_id.meta({ ...Unrestricted6, readOnly: false }),
  expected_revision: z16.strictObject({
    id: IdField.shape.id.meta({ ...Unrestricted6, readOnly: false }),
    updated_at: TimestampFields.shape.updated_at.meta({ ...Unrestricted6, readOnly: false }),
    digest: sha256HexField.meta({ ...Unrestricted6, description: "SHA-256 of the observed version row, supplied by the server." })
  })
});
function familyPatchSchema(schema) {
  const fields = Object.entries(schema.shape).map(([key, field]) => [
    key,
    z16.optional(field instanceof z16.ZodDefault ? field.removeDefault() : field)
  ]);
  return z16.strictObject(Object.fromEntries(fields));
}
function familySaveSchema(kind, parentCreate, parentWrite, variationCreate, variationWrite) {
  return z16.strictObject({
    kind: z16.literal(kind),
    parent: z16.discriminatedUnion("action", [
      z16.strictObject({ action: z16.literal("create"), body: parentCreate.strict() }),
      FamilyRowReferenceSchema.extend({ action: z16.literal("update"), body: familyPatchSchema(parentWrite) })
    ]),
    variations: z16.strictObject({
      create: z16.array(variationCreate.strict()),
      update: z16.array(FamilyRowReferenceSchema.extend({ body: familyPatchSchema(variationWrite) })),
      remove: z16.array(FamilyRowReferenceSchema)
    })
  });
}
var PlanFamilySaveRequestSchema = z16.discriminatedUnion("kind", [
  familySaveSchema(
    "plan",
    toCreateSchema(PlanSchema),
    PlanWriteSchema,
    toCreateSchema(PlanVariationSchema).omit({ plan_id: true }),
    PlanVariationWriteSchema.omit({ plan_id: true }).extend({ stripe_price_id: PlanVariationSchema.shape.stripe_price_id.nullable() })
  ),
  familySaveSchema(
    "addon",
    toCreateSchema(AddOnSchema),
    AddOnWriteSchema,
    toCreateSchema(AddOnVariationSchema).omit({ addon_id: true }),
    AddOnVariationWriteSchema.omit({ addon_id: true }).extend({ stripe_price_id: AddOnVariationSchema.shape.stripe_price_id.nullable() })
  )
]).superRefine(({ parent, variations }, context) => {
  const claimed = /* @__PURE__ */ new Set();
  for (const action of ["update", "remove"]) {
    variations[action].forEach(({ anchor_id }, index) => {
      if (parent.action === "create") {
        context.addIssue({
          code: "custom",
          path: ["variations", action, index],
          message: "A new family cannot edit existing variations."
        });
      } else if (claimed.has(anchor_id)) {
        context.addIssue({
          code: "custom",
          path: ["variations", action, index, "anchor_id"],
          message: "A variation may be edited or removed only once per save."
        });
      }
      claimed.add(anchor_id);
    });
  }
}).meta({
  id: "PlanFamilySaveRequest",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var PlanFamilySaveReceiptSchema = z16.object({
  kind: z16.enum(["plan", "addon"]),
  anchor_id: PlanSchema.shape.anchor_id
}).meta({
  id: "PlanFamilySaveReceipt",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var PlanFamilyKindSchema = z16.enum(["plan", "addon"]);
var PlanFamilyReadPathSchema = z16.object({
  kind: PlanFamilyKindSchema,
  anchorId: FamilyRowReferenceSchema.shape.anchor_id
}).meta({
  id: "PlanFamilyReadPath",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var PlanFamilyReadQuerySchema = z16.object({
  environment_id: ProductKeyEnvironmentIdSchema.optional(),
  playbook_version_id: IdField.shape.id.optional()
}).meta({
  id: "PlanFamilyReadQuery",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
function familyVersionSchema(body) {
  return FamilyRowReferenceSchema.extend({ body });
}
function familyReadSchema(kind, parent, variation) {
  return z16.object({
    kind: z16.literal(kind),
    draft_id: IdField.shape.id.nullable(),
    parent: familyVersionSchema(parent),
    variations: z16.array(familyVersionSchema(variation))
  });
}
var PlanFamilyReadResponseSchema = z16.object({
  item: z16.discriminatedUnion("kind", [
    familyReadSchema(
      "plan",
      PlanWriteSchema,
      z16.object({
        ...PlanVariationWriteSchema.omit({ plan_id: true }).shape,
        handle: HandleField,
        stripe_price_id: PlanVariationSchema.shape.stripe_price_id.nullable()
      })
    ),
    familyReadSchema(
      "addon",
      AddOnWriteSchema,
      z16.object({
        ...AddOnVariationWriteSchema.omit({ addon_id: true }).shape,
        handle: HandleField,
        stripe_price_id: AddOnVariationSchema.shape.stripe_price_id.nullable()
      })
    )
  ]),
  "x-request-id": z16.string()
}).meta({
  id: "PlanFamilyReadResponse",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var planFamilySavePaths = {
  "/api/plan-families/{kind}/{anchorId}": {
    get: operation({
      operationId: "getPlanFamilyForEditing",
      summary: "Read the effective price family and revisions for editing",
      description: "Send explicit field changes and the returned revision tokens to save. The variation handle is display-only.",
      tags: ["plans"],
      requestParams: { path: PlanFamilyReadPathSchema, query: PlanFamilyReadQuerySchema },
      responses: environmentBodyResponses(PlanFamilyReadResponseSchema, "Effective price family"),
      "x-revturbine-operation": { exposure: "internal", resource: "plan-family-save" }
    })
  },
  "/api/plan-family-save": {
    post: operation({
      operationId: "savePlanFamily",
      summary: "Save a plan or add-on and its price changes as one family",
      description: "Existing variations are removed only by the remove action.",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: PlanFamilySaveRequestSchema } } },
      responses: {
        "200": { description: "Saved family identity", content: { "application/json": { schema: PlanFamilySaveReceiptSchema } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "plan-family-save" }
    })
  }
};
var planPaths = {
  "/api/plan-anchors": {
    get: operation({
      operationId: "listPlanAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List plan anchors (identity registry)",
      tags: ["plans"],
      responses: {
        "200": { description: "Plan anchor list", content: { "application/json": { schema: ListEnvelope(PlanAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "plan-anchors", persistence: { table: "plans", mode: "list" } }
    })
  },
  "/api/plans": {
    get: operation({
      operationId: "listPlans",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List plans",
      tags: ["plans"],
      responses: {
        "200": { description: "Plan list response", content: { "application/json": { schema: ListEnvelope(PlanSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "external", resource: "plans", persistence: { table: "planVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPlan",
      summary: "Create plan",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(PlanSchema) } } },
      responses: {
        "201": { description: "Created plan", content: { "application/json": { schema: PlanSchema } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "external", resource: "plans", persistence: { table: "planVersions", mode: "create" } }
    })
  },
  "/api/plans/{planId}": {
    get: operation({
      operationId: "getPlan",
      requestParams: { path: z16.object({ planId: z16.string() }) },
      summary: "Get plan by ID",
      tags: ["plans"],
      responses: {
        "200": { description: "Plan detail", content: { "application/json": { schema: PlanSchema } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "external", resource: "plans", persistence: { table: "planVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updatePlan",
      requestParams: { path: z16.object({ planId: z16.string() }) },
      summary: "Update plan",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: PlanWriteSchema } } },
      responses: {
        "200": { description: "Updated plan", content: { "application/json": { schema: PlanSchema } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "external", resource: "plans", persistence: { table: "planVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlan",
      requestParams: { path: z16.object({ planId: z16.string() }) },
      summary: "Delete plan",
      tags: ["plans"],
      responses: {
        "204": { description: "Plan deleted" },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "external", resource: "plans", persistence: { table: "planVersions", mode: "delete" } }
    })
  },
  "/api/plans/reorder": {
    post: operation({
      operationId: "reorderPlans",
      summary: "Reorder plans",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: z16.object({ ids: z16.array(z16.string()) }) } } },
      responses: { "200": { description: "Reordered" } },
      "x-revturbine-operation": { exposure: "external", resource: "plans", persistence: { table: "planVersions", mode: "reorder" } }
    })
  },
  "/api/plan-variation-anchors": {
    get: operation({
      operationId: "listPlanVariationAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List plan variation anchors (identity registry)",
      tags: ["plans"],
      responses: {
        "200": { description: "Plan variation anchor list", content: { "application/json": { schema: ListEnvelope(PlanVariationAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "plan-variation-anchors", persistence: { table: "planVariations", mode: "list" } }
    })
  },
  "/api/plans/{planId}/variations": {
    get: operation({
      operationId: "listPlanVariations",
      requestParams: { path: z16.object({ planId: z16.string() }), query: ListQueryParamsSchema },
      summary: "List plan variations",
      tags: ["plans"],
      responses: { "200": { description: "Plan variations", content: { "application/json": { schema: ListEnvelope(PlanVariationSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPlanVariation",
      requestParams: { path: z16.object({ planId: z16.string() }) },
      summary: "Create plan variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(PlanVariationSchema) } } },
      responses: { "201": { description: "Created plan variation", content: { "application/json": { schema: PlanVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "create" } }
    })
  },
  "/api/plan-variations/{variationId}": {
    get: operation({
      operationId: "getPlanVariation",
      requestParams: { path: z16.object({ variationId: z16.string() }) },
      summary: "Get plan variation by ID",
      tags: ["plans"],
      responses: { "200": { description: "Plan variation detail", content: { "application/json": { schema: PlanVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updatePlanVariation",
      requestParams: { path: z16.object({ variationId: z16.string() }) },
      summary: "Update plan variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: PlanVariationWriteSchema } } },
      responses: { "200": { description: "Updated plan variation", content: { "application/json": { schema: PlanVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlanVariation",
      requestParams: { path: z16.object({ variationId: z16.string() }) },
      summary: "Delete plan variation",
      tags: ["plans"],
      responses: { "204": { description: "Plan variation deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "delete" } }
    })
  },
  "/api/addon-anchors": {
    get: operation({
      operationId: "listAddOnAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List add-on anchors (identity registry)",
      tags: ["plans"],
      responses: {
        "200": { description: "Add-on anchor list", content: { "application/json": { schema: ListEnvelope(AddOnAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "addon-anchors", persistence: { table: "addons", mode: "list" } }
    })
  },
  "/api/addons": {
    get: operation({
      operationId: "listAddOns",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List add-ons",
      tags: ["plans"],
      responses: { "200": { description: "Add-on list", content: { "application/json": { schema: ListEnvelope(AddOnSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createAddOn",
      summary: "Create add-on",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(AddOnSchema) } } },
      responses: { "201": { description: "Created add-on", content: { "application/json": { schema: AddOnSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "create" } }
    })
  },
  "/api/addons/{addonId}": {
    get: operation({
      operationId: "getAddOn",
      requestParams: { path: z16.object({ addonId: z16.string() }) },
      summary: "Get add-on by ID",
      tags: ["plans"],
      responses: { "200": { description: "Add-on detail", content: { "application/json": { schema: AddOnSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateAddOn",
      requestParams: { path: z16.object({ addonId: z16.string() }) },
      summary: "Update add-on",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: AddOnWriteSchema } } },
      responses: { "200": { description: "Updated add-on", content: { "application/json": { schema: AddOnSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteAddOn",
      requestParams: { path: z16.object({ addonId: z16.string() }) },
      summary: "Delete add-on",
      tags: ["plans"],
      responses: { "204": { description: "Add-on deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "delete" } }
    })
  },
  "/api/addon-variation-anchors": {
    get: operation({
      operationId: "listAddOnVariationAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List add-on variation anchors (identity registry)",
      tags: ["plans"],
      responses: {
        "200": { description: "Add-on variation anchor list", content: { "application/json": { schema: ListEnvelope(AddOnVariationAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "addon-variation-anchors", persistence: { table: "addonVariations", mode: "list" } }
    })
  },
  "/api/addons/{addonId}/variations": {
    get: operation({
      operationId: "listAddOnVariations",
      requestParams: { path: z16.object({ addonId: z16.string() }), query: ListQueryParamsSchema },
      summary: "List add-on variations",
      tags: ["plans"],
      responses: { "200": { description: "Add-on variations", content: { "application/json": { schema: ListEnvelope(AddOnVariationSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createAddOnVariation",
      requestParams: { path: z16.object({ addonId: z16.string() }) },
      summary: "Create add-on variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(AddOnVariationSchema) } } },
      responses: { "201": { description: "Created variation", content: { "application/json": { schema: AddOnVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "create" } }
    })
  },
  "/api/addon-variations/{variationId}": {
    get: operation({
      operationId: "getAddOnVariation",
      requestParams: { path: z16.object({ variationId: z16.string() }) },
      summary: "Get add-on variation by ID",
      tags: ["plans"],
      responses: { "200": { description: "Add-on variation detail", content: { "application/json": { schema: AddOnVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateAddOnVariation",
      requestParams: { path: z16.object({ variationId: z16.string() }) },
      summary: "Update add-on variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: AddOnVariationWriteSchema } } },
      responses: { "200": { description: "Updated variation", content: { "application/json": { schema: AddOnVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteAddOnVariation",
      requestParams: { path: z16.object({ variationId: z16.string() }) },
      summary: "Delete add-on variation",
      tags: ["plans"],
      responses: { "204": { description: "Variation deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "delete" } }
    })
  },
  "/api/stripe-prices": {
    get: operation({
      operationId: "listStripePrices",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List Stripe prices",
      tags: ["plans"],
      responses: { "200": { description: "Stripe price list", content: { "application/json": { schema: ListEnvelope(StripePriceSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "list" } }
    }),
    post: operation({
      operationId: "createStripePrice",
      summary: "Create Stripe price",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(StripePriceSchema) } } },
      responses: { "201": { description: "Created Stripe price", content: { "application/json": { schema: StripePriceSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "create" } }
    })
  },
  "/api/stripe-prices/{id}": {
    get: operation({
      operationId: "getStripePrice",
      requestParams: { path: z16.object({ id: z16.string() }) },
      summary: "Get Stripe price by ID",
      tags: ["plans"],
      responses: { "200": { description: "Stripe price detail", content: { "application/json": { schema: StripePriceSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateStripePrice",
      requestParams: { path: z16.object({ id: z16.string() }) },
      summary: "Update Stripe price",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: StripePriceWriteSchema } } },
      responses: { "200": { description: "Updated Stripe price", content: { "application/json": { schema: StripePriceSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteStripePrice",
      requestParams: { path: z16.object({ id: z16.string() }) },
      summary: "Delete Stripe price",
      tags: ["plans"],
      responses: { "204": { description: "Stripe price deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "delete" } }
    })
  }
};

// scaffold/src/config/models/schema.ts
var { Unrestricted: Unrestricted7 } = DataClassification;
var { Persisted: Persisted6, Transient: Transient7 } = SchemaPersistence;
var { Internal: Internal5, External: External6 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS5 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PLAYBOOK_AUTHORING_FACETS2 = schemaFacets(SchemaContext.Playbook, { sdkInput: false });
var PENDING_PLAYBOOK_FACETS3 = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false
});
var PENDING_PLAYBOOK_SDK_FACETS2 = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: true
});
var TRANSIENT_PLAYBOOK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false
});
var PLAYBOOK_VERSION_HEADER_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: true,
  source: SchemaSource.CodeConstant
});
var PLAYBOOK_PROVENANCE_HEADER_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: true,
  source: SchemaSource.Runtime
});
var PLAYBOOK_TARGET_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false,
  source: SchemaSource.Runtime
});
var BILLING_FACETS2 = schemaFacets(SchemaContext.Billing, { sdkInput: false });
var METERING_FACETS = schemaFacets(SchemaContext.Metering, { sdkInput: false });
var LEGACY_BRANDING_FACETS = schemaFacets(SchemaContext.Branding, {
  inConfig: true,
  sdkInput: true
});
var BRANDING_FACETS = schemaFacets(SchemaContext.Branding, { sdkInput: false });
var PLAYBOOK_FORMAT_VERSION = "1.0.0";
var SeatTypeSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z17.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  name: NameField.meta(Unrestricted7),
  handle: HandleField.meta(Unrestricted7),
  description: DescriptionField.meta(Unrestricted7),
  is_default: z17.boolean().default(false).meta(Unrestricted7),
  /**
   * Buyer Role (plans-entitlements-studio-ui.md §2.6.1): whether a user
   * holding this seat type can purchase, upgrade or manage billing. Drives
   * the built-in Buyer Role segment dimension (plan 279): a user's resolved
   * seat type delivers `buyer_role = buyer` when this is true and
   * `non_buyer` when false. Authored with the seat-based entitlement as
   * Playbook configuration (D-36); never a per-user value.
   */
  is_buyer: z17.boolean().default(false).meta(Unrestricted7),
  entitlement_ids: z17.array(z17.string()).default([]).meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "SeatType", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_FACETS3, ...namedIdentity() }
);
var SeatTypeAnchorSchema = makeAnchor("SeatTypeAnchor");
var PERSONALIZATION_TOKEN_FALLBACK_MAX_LENGTH = 200;
var PersonalizationTokenSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z17.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta(Unrestricted7),
  label: z17.string().min(1).meta(Unrestricted7),
  description: z17.string().nullable().default(null).meta(Unrestricted7),
  category: z17.enum(["user", "plan", "usage", "trial", "billing", "promotion", "custom"]).meta(Unrestricted7),
  data_source: z17.string().nullable().default(null).meta(Unrestricted7),
  example_value: z17.string().nullable().default(null).meta(Unrestricted7),
  value_map: z17.record(z17.string(), z17.string()).default({}).meta(Unrestricted7),
  format: z17.enum(["string", "number", "currency", "percentage", "date"]).nullable().default(null).meta(Unrestricted7),
  /**
   * What a message shows when this variable has no usable value: missing, or
   * older than its freshness window (ST-11960). `null` (the default) is
   * WITHHOLD: the message is not shown or sent. A string is shown in the
   * variable's place. Plain text; the renderer escapes it like any value.
   */
  fallback: z17.string().max(PERSONALIZATION_TOKEN_FALLBACK_MAX_LENGTH).nullable().default(null).meta(Unrestricted7),
  /**
   * The oldest a server-held value may be and still fill this variable, in
   * seconds (ST-1818). It tightens the slot's own freshness window, never
   * loosens it: the stricter window applies. `null` (the default) is the
   * slot's window alone.
   */
  max_age_seconds: z17.number().int().positive().nullable().default(null).meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "PersonalizationToken", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_FACETS3, ...namedIdentity() }
);
var PersonalizationTokenAnchorSchema = makeAnchor("PersonalizationTokenAnchor");
var ObjectiveSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z17.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta(Unrestricted7),
  name: NameField.meta(Unrestricted7),
  description: DescriptionField.meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "Objective", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PLAYBOOK_AUTHORING_FACETS2, ...namedIdentity() }
);
var ObjectiveAnchorSchema = makeAnchor("ObjectiveAnchor");
var OnboardingStateSchema = z17.enum(["not_started", "started", "details_submitted", "charges_enabled", "activated", "deauthorized"]).meta({ id: "OnboardingState", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 });
var StripeIntegrationConfigSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted7, readOnly: true }),
  stripe_account_id: z17.string().min(1).meta(Unrestricted7),
  live_mode: z17.boolean().default(false).meta(Unrestricted7),
  /** Funnel state for the Connect onboarding pipeline. */
  onboarding_state: OnboardingStateSchema.default("not_started").meta({ ...Unrestricted7, readOnly: true }),
  /** Connect onboarding status — tracks whether hosted onboarding is complete. */
  onboarding_complete: z17.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  /** Whether the connected account can process charges (read from Stripe). */
  charges_enabled: z17.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  /** Whether the connected account has details submitted (read from Stripe). */
  details_submitted: z17.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  /** Whether the connected account can receive payouts (read from Stripe). */
  payouts_enabled: z17.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  webhook_secret_set: z17.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  sync_products: z17.boolean().default(true).meta(Unrestricted7),
  sync_prices: z17.boolean().default(true).meta(Unrestricted7),
  sync_subscriptions: z17.boolean().default(true).meta(Unrestricted7),
  sync_invoices: z17.boolean().default(false).meta(Unrestricted7),
  default_currency: z17.string().length(3).default("USD").meta(Unrestricted7),
  tax_behavior: z17.enum(["inclusive", "exclusive", "unspecified"]).default("unspecified").meta(Unrestricted7),
  /** ISO timestamp of the last successful full data sync from Stripe. */
  last_sync_at: z17.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "StripeIntegrationConfig", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...BILLING_FACETS2, ...mintedIdentity() }
);
var BrandingConfigSchema = z17.object({
  theme: z17.record(z17.string(), z17.unknown()).optional().meta(Unrestricted7),
  workspace_name: z17.string().optional().meta(Unrestricted7),
  logo_url: z17.string().optional().meta(Unrestricted7),
  support_email: z17.string().optional().meta(Unrestricted7)
}).meta(
  {
    id: "BrandingConfig",
    "x-revturbine-schema-persistence": Transient7,
    "x-revturbine-schema-exposure": External6,
    ...BRANDING_FACETS
  }
);
var MeteringConfigSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted7, readOnly: true }),
  entitlement_id: z17.string().min(1).meta(Unrestricted7),
  meter_key: z17.string().min(1).max(100).meta(Unrestricted7),
  aggregation_type: z17.enum(["sum", "count", "max", "last_value"]).default("sum").meta(Unrestricted7),
  reset_period: z17.enum(["none", "daily", "weekly", "monthly", "yearly"]).default("monthly").meta(Unrestricted7),
  stripe_meter_id: z17.string().nullable().default(null).meta(Unrestricted7),
  is_active: z17.boolean().default(true).meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "MeteringConfig", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...METERING_FACETS, ...mintedIdentity() }
);
var EnforcementActionSchema = z17.enum(["block", "warn", "downgrade", "throttle", "notify_admin", "custom"]).meta(
  { id: "EnforcementAction", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var UsageEnforcementSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z17.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted7, readOnly: true }),
  entitlement_id: z17.string().min(1).meta(Unrestricted7),
  soft_limit_percent: z17.number().min(0).max(100).default(80).meta(Unrestricted7),
  hard_limit_percent: z17.number().min(0).max(100).default(100).meta(Unrestricted7),
  soft_limit_action: EnforcementActionSchema.default("warn").meta(Unrestricted7),
  hard_limit_action: EnforcementActionSchema.default("block").meta(Unrestricted7),
  grace_period_hours: z17.number().int().min(0).default(0).meta(Unrestricted7),
  notification_channels: z17.array(z17.enum(["email", "in_app", "webhook"])).default(["in_app"]).meta(Unrestricted7),
  is_active: z17.boolean().default(true).meta(Unrestricted7)
}).meta(
  { id: "UsageEnforcementSettings", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_SDK_FACETS2, ...mintedIdentity() }
);
var UsageEnforcementSettingsAnchorSchema = makeAnchor("UsageEnforcementSettingsAnchor");
var PlacementSettingsCapRuleGroupItemSchema = z17.object({
  kind: z17.enum(["template", "slot"]).meta(Unrestricted7),
  id: z17.string().min(1).meta(Unrestricted7),
  label: z17.string().min(1).optional().meta(Unrestricted7)
}).meta(
  { id: "PlacementSettingsCapRuleGroupItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementSettingsCapRuleSchema = z17.object({
  id: z17.string().min(1).meta(Unrestricted7),
  group: z17.array(PlacementSettingsCapRuleGroupItemSchema).min(1).meta(Unrestricted7),
  cap: z17.object({
    count: z17.number().int().min(1).meta(Unrestricted7),
    period: z17.enum(["session", "day", "week", "month"]).meta(Unrestricted7)
  }).meta(Unrestricted7)
}).meta(
  { id: "PlacementSettingsCapRule", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementTestModeSchema = z17.enum(["off", "test_users", "all_traffic"]).meta(
  { id: "PlacementTestMode", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementSettingsCapStateSchema = z17.object({
  capRules: z17.array(PlacementSettingsCapRuleSchema).default([]).meta(Unrestricted7),
  sessionCooldownMinutes: z17.number().int().min(0).default(30).meta(Unrestricted7),
  // Tenant-level default remind-me-later (defer) window, in minutes. A
  // per-payload `remind_later_minutes` overrides it when set (plan 167 REQ-6,
  // Q-3). Rides in this global_frequency_cap jsonb wrapper — no column/`.fbs`.
  remindLaterMinutes: z17.number().int().min(0).default(60).meta(Unrestricted7),
  testMode: PlacementTestModeSchema.default("off").meta(Unrestricted7)
}).meta(
  { id: "PlacementSettingsCapState", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z17.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted7, readOnly: true }),
  global_frequency_cap: PlacementSettingsCapStateSchema.nullable().default(null).meta(Unrestricted7),
  // Legacy companion column kept for migration continuity. The new
  // wrapper-object encoding above carries period information per
  // cap rule; this column is always null in v0.1.20+ writes.
  global_frequency_cap_period: z17.enum(["hour", "day", "week", "month", "session"]).nullable().default(null).meta(Unrestricted7),
  suppress_for_paid: z17.boolean().default(false).meta(Unrestricted7),
  suppress_for_trial: z17.boolean().default(false).meta(Unrestricted7),
  // `default_dismiss_cooldown_hours` removed (plan 167 Q-2): the dismiss
  // cooldown is defined per-payload in days (`cooldown_after_dismiss_days`).
  allow_stacking: z17.boolean().default(false).meta(Unrestricted7),
  priority_collision_strategy: z17.enum(["highest_priority", "most_recent", "random"]).default("highest_priority").meta(Unrestricted7)
}).meta(
  { id: "PlacementSettings", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_SDK_FACETS2, ...mintedIdentity() }
);
var PlacementSettingsAnchorSchema = makeAnchor("PlacementSettingsAnchor");
var SegmentModeSchema = z17.enum(SEGMENT_MODES).meta(
  { id: "SegmentMode", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigSegmentsItemPredicatesItemSchema = z17.object({
  field: z17.string().min(1).meta(Unrestricted7),
  operator: z17.enum(["eq", "neq", "gt", "lt", "gte", "lte", "contains", "in"]).meta(Unrestricted7),
  value: z17.string().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSegmentsItemPredicatesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigSegmentsItemSchema = z17.object({
  // Plan 120 TASK-4: the config carries the handle as its sole logical
  // identifier — the redundant config-level `id` is dropped. The physical
  // UUID primary key stays in the persisted (Drizzle) row, never the config.
  name: z17.string().min(1).meta(Unrestricted7),
  handle: z17.string().min(1).meta(Unrestricted7),
  predicates: z17.array(RevTurbineConfigSegmentsItemPredicatesItemSchema).optional().meta(Unrestricted7),
  // Dimension this segment belongs to (plan #39 REQ-28 / Route A). Optional
  // for back-compat: pre-plan-39 RevTurbineConfigs and segments not yet
  // categorised lack it. The entitlement-rule evaluator uses this to
  // apply intra-dimension OR + cross-dimension AND per spec §2.5; when
  // missing across all of a rule's segment_ids, the evaluator falls
  // back to flat-OR (legacy single-segment behaviour).
  // ST-1391: for a single-field basic segment the evaluator derives the
  // dimension from the predicate field and this stored id is ignored (the
  // payload producer rewrites it to the derived key); it is read only for
  // multi-field or advanced segments.
  dimension_id: z17.string().optional().meta(Unrestricted7),
  // Experiment enrollment carries the canonical, version-stable handle.
  experiment_handle: z17.string().min(1).optional().meta(Unrestricted7),
  // ST-1391: `basic` (eq/in only; same-field predicates OR, fields AND; the
  // dimension is the single predicate field) or `advanced` (flat AND).
  // Optional for now — absent infers from the operators (see
  // `classifySegment`); a follow-up makes it required.
  mode: SegmentModeSchema.optional().meta(Unrestricted7)
}).superRefine((segment, ctx) => {
  for (const violation of basicModeViolations(segment)) {
    ctx.addIssue({
      code: "custom",
      message: `A basic segment may only use the eq and in operators; predicate ${violation.index} uses "${violation.operator}". Set mode to "advanced" or change the operator.`,
      path: ["predicates", violation.index, "operator"]
    });
  }
}).meta(
  { id: "RevTurbineConfigSegmentsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlansItemSchema = z17.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z17.string().min(1).meta(Unrestricted7),
  name: z17.string().min(1).meta(Unrestricted7),
  tier_position: z17.number().int().min(0).default(0).meta(Unrestricted7),
  sort_order: z17.number().int().min(0).default(0).meta(Unrestricted7),
  // Plan-level visibility (to_do/91 Part B). Lives on the plan, not a
  // priced variation, so a free/custom tier with no variation can still be
  // marked unlisted/legacy and round-trip. Variations may still carry their
  // own visibility for per-price overrides; this is the plan's default.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlansItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigAddonsItemSchema = z17.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z17.string().min(1).meta(Unrestricted7),
  name: z17.string().min(1).meta(Unrestricted7),
  sort_order: z17.number().int().min(0).default(0).meta(Unrestricted7),
  // Add-on visibility (to_do/91 Part B) — same rationale as plans: metadata,
  // not price, so it lives in the config independent of addon_variations.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigAddonsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlanVariationsItemSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  plan_handle: z17.string().min(1).meta(Unrestricted7),
  billing_period: z17.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted7),
  segment_handle: z17.string().nullable().default(null).meta(Unrestricted7),
  price_amount: z17.number().min(0).meta(Unrestricted7),
  currency: CurrencySchema.meta(Unrestricted7),
  pricing_model: PricingModelSchema.meta(Unrestricted7),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7),
  stripe_price_id: z17.string().nullable().default(null).meta(Unrestricted7),
  price_source: PriceSourceSchema.meta(Unrestricted7)
}).refine(isValidClerkPlanVariation, { message: "Clerk variations require monthly or annual billing and no Stripe price ID.", path: ["price_source"] }).meta(
  { id: "RevTurbineConfigPlanVariationsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigAddonVariationsItemSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  addon_handle: z17.string().min(1).meta(Unrestricted7),
  billing_period: z17.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted7),
  segment_handle: z17.string().nullable().default(null).meta(Unrestricted7),
  price_amount: z17.number().min(0).meta(Unrestricted7),
  currency: CurrencySchema.meta(Unrestricted7),
  pricing_model: PricingModelSchema.meta(Unrestricted7),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7),
  stripe_price_id: z17.string().nullable().default(null).meta(Unrestricted7),
  price_source: PriceSourceSchema.exclude(["clerk"]).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigAddonVariationsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var PlaybookEnvironmentPriceLinkSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  stripe_price_id: z17.string().min(1).meta(Unrestricted7),
  note: z17.string().max(500).optional().meta(Unrestricted7)
}).meta(
  { id: "PlaybookEnvironmentPriceLink", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var PlaybookEnvironmentConfigSchema = z17.object({
  price_links: z17.object({
    plan_variations: z17.array(PlaybookEnvironmentPriceLinkSchema).optional().meta(Unrestricted7),
    addon_variations: z17.array(PlaybookEnvironmentPriceLinkSchema).optional().meta(Unrestricted7)
  }).optional().meta(Unrestricted7)
}).meta(
  { id: "PlaybookEnvironmentConfig", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var RevTurbineConfigSeatTypesItemSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  name: z17.string().min(1).meta(Unrestricted7),
  description: z17.string().nullable().default(null).meta(Unrestricted7),
  is_default: z17.boolean().default(false).meta(Unrestricted7),
  /** Buyer Role — see `SeatTypeSchema.is_buyer`. Carried for Playbook round-trip; not lowered into the bundle. */
  is_buyer: z17.boolean().default(false).meta(Unrestricted7),
  entitlement_handles: z17.array(z17.string()).default([]).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSeatTypesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigEnforcementDefaultsItemSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  entitlement_handle: z17.string().nullable().default(null).meta(Unrestricted7),
  soft_limit_percent: z17.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  hard_limit_percent: z17.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  soft_limit_action: z17.string().meta(Unrestricted7),
  hard_limit_action: z17.string().meta(Unrestricted7),
  grace_period_hours: z17.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  notification_channels: z17.array(z17.string()).default([]).meta(Unrestricted7),
  is_active: z17.boolean().default(true).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigEnforcementDefaultsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlacementSettingsItemSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  global_frequency_cap: PlacementSettingsCapStateSchema.nullable().default(null).meta(Unrestricted7),
  global_frequency_cap_period: z17.enum(["hour", "day", "week", "month", "session"]).nullable().default(null).meta(Unrestricted7),
  suppress_for_paid: z17.boolean().default(false).meta(Unrestricted7),
  suppress_for_trial: z17.boolean().default(false).meta(Unrestricted7),
  // `default_dismiss_cooldown_hours` removed (plan 167 Q-2).
  allow_stacking: z17.boolean().default(false).meta(Unrestricted7),
  priority_collision_strategy: z17.string().nullable().default(null).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlacementSettingsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigSegmentDimensionsItemSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  name: z17.string().min(1).meta(Unrestricted7),
  category: z17.string().nullable().default(null).meta(Unrestricted7),
  visibility_toggle: z17.boolean().default(true).meta(Unrestricted7),
  source_type: z17.string().nullable().default(null).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSegmentDimensionsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigMeterBindingsItemSchema = z17.object({
  handle: z17.string().min(1).meta(Unrestricted7),
  entitlement_handle: z17.string().min(1).meta(Unrestricted7),
  meter_handle: z17.string().min(1).meta(Unrestricted7),
  limit: z17.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  reset_period: z17.string().nullable().default(null).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigMeterBindingsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigEntitlementsItemSchema = z17.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z17.string().min(1).refine((handle) => handle !== "all", { message: "The handle all is reserved for the catch-all Access Gate." }).meta(Unrestricted7),
  name: z17.string().min(1).meta(Unrestricted7),
  type: EntitlementTypeSchema.meta(Unrestricted7),
  unit: z17.string().optional().meta(Unrestricted7),
  // Ordered tier ladder for a `capability_tier` entitlement — projection of
  // the authored `EntitlementSchema.tier_definitions` (plan 138 TASK-4).
  // ARRAY ORDER IS THE RANK: the `entitlement_gate.tier_threshold` placement
  // trigger fires when the user's current tier ranks below the threshold tier
  // on this ladder. `name`/`description` are UI-helper denormalizations (plan
  // 118); the runtime gate reads only the ordered `handle`s.
  tier_definitions: z17.array(z17.object({
    name: z17.string(),
    handle: z17.string(),
    description: z17.string().optional()
  })).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigEntitlementsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigEntitlementRulesItemSchema = z17.object({
  id: z17.string().min(1).meta(Unrestricted7),
  entitlement_id: z17.string().min(1).meta(Unrestricted7),
  targets: z17.array(EntitlementRuleTargetSchema).min(1).meta(Unrestricted7),
  // Plan #39 REQ-1: multi-segment scoping per spec §2.5. Empty array
  // means "match all users" (replaces the singular `segment_id` field
  // and its 'all'/null sentinels).
  segment_ids: z17.array(z17.string()).default([]).meta(Unrestricted7),
  // ── Derived denormalizations from the parent entitlement (plan 147, OQ-6).
  // Resolved via `entitlement_id` on export; ignored on import (the entitlement
  // is authoritative). `readOnly` → excluded from round-trip obligations: they
  // are computed, not authored, so requiring a sentinel to preserve them would
  // test derivation rather than authoring fidelity.
  kind: EntitlementTypeSchema.optional().meta({ ...Unrestricted7, readOnly: true }),
  unit: z17.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  tier_name: z17.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  tier_description: z17.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  // ── Flat per-rule fields (plan 147, OQ-6) — single-sourced from the persisted
  // `EntitlementRuleSchema` under its canonical names (REQ-1/REQ-2), replacing
  // the deleted nested `type_fields` union. Null-stripped on export. The
  // evaluated subset lowers into `TypeFieldsIR`; the persisted-not-evaluated
  // fields (`amount_cents`/`currency`/`rate_value`/`period_scope`/…) round-trip
  // via web import/export for content rendering (OQ-7), not the bundle.
  ...EntitlementRuleSchema.pick({
    enabled: true,
    limit_value: true,
    enforcement: true,
    tier_value: true,
    period_scope: true,
    included_count: true,
    seat_type_id: true,
    one_time_grant: true,
    allowance_value: true,
    rollover_enabled: true,
    max_balance: true,
    reset_period: true,
    max_seats: true,
    rate_value: true,
    amount_cents: true,
    currency: true
  }).shape,
  current_usage: z17.number().default(0).meta(Unrestricted7),
  /** How usage is partitioned across the identity hierarchy. */
  allocation: UsageAllocationSchema.optional().meta(Unrestricted7),
  /** Optional business objective, by `objectives[].handle` (VAL-OBJ-01). Config-only. */
  objective: ObjectiveField.meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigEntitlementRulesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigSlotConfigsItemSchema = z17.object({
  slot_id: z17.string().min(1).meta(Unrestricted7),
  active: z17.boolean().meta(Unrestricted7),
  triggers: z17.array(z17.string()).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSlotConfigsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlacementSlotsItemSchema = z17.object({
  id: z17.string().min(1).meta(Unrestricted7),
  label: z17.string().min(1).meta(Unrestricted7),
  description: z17.string().meta(Unrestricted7),
  surface_type: z17.string().meta(Unrestricted7),
  slot_kind: SurfaceSlotKindSchema.optional().meta(Unrestricted7),
  /**
   * Optional (ST-9990): the placement this entry names for the slot. It is a
   * reference, not the slot's owner: a slot is defined by the customer's app
   * and discovered, and it shows whichever placements target it (a
   * `surface_render` trigger, a payload's `surface_slot_ids`, or a compatible
   * template). An entry without it is a plain reference to the slot.
   */
  placement_handle: z17.string().min(1).optional().meta(Unrestricted7),
  template: z17.string().optional().meta(Unrestricted7),
  /** Omitted on in-app slots and on legacy files. */
  channel: PlaybookEmailChannelSlotSchema.optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlacementSlotsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigSurfaceTemplatesItemFieldsItemSchema = z17.object({
  name: z17.string().min(1).meta(Unrestricted7),
  type: z17.string().optional().meta(Unrestricted7),
  required: z17.boolean().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSurfaceTemplatesItemFieldsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigSurfaceTemplatesItemSchema = z17.object({
  id: z17.string().min(1).meta(Unrestricted7),
  surface_type: z17.string().meta(Unrestricted7),
  fields: z17.array(RevTurbineConfigSurfaceTemplatesItemFieldsItemSchema).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSurfaceTemplatesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigUiPathActionTypeSchema = z17.enum([
  "open_checkout_modal",
  "navigate_to_plans",
  "open_upgrade_modal",
  "open_placement",
  "book_demo",
  "open_feature_tour",
  "extend_trial",
  "switch_billing_period",
  "custom_url",
  "custom",
  "dismiss",
  // Additional client-side action types (aligned with CtaPathTypeSchema)
  "contact_sales",
  "complete_onboarding",
  "invite_teammate",
  "refer_friend",
  "verify_work_email",
  "update_payment_method",
  "enable_auto_renewal",
  "manage_subscription",
  // Authored `snooze` resolves through to the SDK's remind-later path
  // (plan 167 windows); previously it fell through as an invalid type
  // (plan 174 TASK-6 / Q-5, spec-check F-65a).
  "snooze"
]).meta(
  { id: "RevTurbineConfigUiPathActionType", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var ContentUiPathSchema = z17.object({
  name: z17.string().min(1).meta(Unrestricted7),
  action_type: RevTurbineConfigUiPathActionTypeSchema.meta(Unrestricted7),
  plan_handle: z17.string().optional().meta(Unrestricted7),
  promotion_id: z17.string().optional().meta(Unrestricted7),
  placement_handle: z17.string().optional().meta(Unrestricted7),
  url: z17.string().optional().meta(Unrestricted7),
  tour_id: z17.string().optional().meta(Unrestricted7),
  target_billing_period: z17.enum(["monthly", "annual"]).optional().meta(Unrestricted7),
  description: z17.string().optional().meta(Unrestricted7),
  /** Default semantic role for buttons that use this path (ST-1425 REQ-2). */
  role: z17.string().optional().meta(Unrestricted7)
}).meta(
  { id: "ContentUiPath", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var ContentPromotionSchema = z17.object({
  id: z17.string().meta(Unrestricted7),
  name: z17.string().meta(Unrestricted7),
  discount: z17.string().meta(Unrestricted7),
  type: z17.string().meta(Unrestricted7),
  status: z17.string().meta(Unrestricted7)
}).meta(
  { id: "ContentPromotion", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPersonalizationTokensItemSchema = z17.object({
  token: z17.string().regex(/^[a-z][a-z0-9_]*$/).meta(Unrestricted7),
  label: z17.string().min(1).meta(Unrestricted7),
  description: z17.string().optional().meta(Unrestricted7),
  category: z17.enum(["user", "plan", "usage", "trial", "billing", "promotion", "custom"]).meta(Unrestricted7),
  data_source: z17.string().optional().meta(Unrestricted7),
  example_value: z17.string().optional().meta(Unrestricted7),
  value_map: z17.record(z17.string(), z17.string()).optional().meta(Unrestricted7),
  format: z17.enum(["string", "number", "currency", "percentage", "date"]).optional().meta(Unrestricted7),
  /**
   * Shown in the variable's place when it has no usable value (ST-11960).
   * Absent is WITHHOLD: the message is not shown or sent. Absent on every
   * existing Playbook, whose bytes and content address do not change.
   */
  fallback: z17.string().max(PERSONALIZATION_TOKEN_FALLBACK_MAX_LENGTH).optional().meta(Unrestricted7),
  /**
   * The oldest a server-held value may be and still fill this variable, in
   * seconds (ST-1818); the stricter of this and the slot's window applies.
   * Absent is the slot's window alone.
   */
  max_age_seconds: z17.number().int().positive().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPersonalizationTokensItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigObjectivesItemSchema = z17.object({
  handle: HandleField.meta(Unrestricted7),
  name: NameField.meta(Unrestricted7),
  description: DescriptionField.meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigObjectivesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var MessageBlockContentSchema = z17.object({
  header: z17.string().optional().meta(Unrestricted7),
  body: z17.string().optional().meta(Unrestricted7),
  /** @deprecated Use ctas. Kept for compatibility (ST-1425 D-11). */
  cta_label: z17.string().optional().meta(Unrestricted7),
  /** @deprecated Use ctas. Kept for compatibility (ST-1425 D-11). */
  secondary_cta_label: z17.string().optional().meta(Unrestricted7),
  /** Message-block CTA overrides by index (ST-1425 REQ-19 b). */
  ctas: z17.array(z17.object({
    label: z17.string(),
    role: z17.string().optional(),
    emphasis: z17.string().optional()
  })).optional().meta(Unrestricted7)
}).catchall(z17.unknown()).meta(
  { id: "MessageBlockContent", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var MessageBlockSchema = z17.object({
  block_id: z17.string().min(1).meta(Unrestricted7),
  tenant_id: z17.string().min(1).meta(Unrestricted7),
  name: z17.string().min(1).meta(Unrestricted7),
  surface_template_id: z17.string().optional().meta(Unrestricted7),
  default_content: MessageBlockContentSchema.meta(Unrestricted7),
  segment_overrides: z17.array(z17.object({
    segment_value_id: z17.string(),
    content: MessageBlockContentSchema
  })).optional().meta(Unrestricted7),
  child_blocks: z17.array(z17.object({
    slot: z17.string(),
    block_id: z17.string()
  })).optional().meta(Unrestricted7),
  tokens_used: z17.array(z17.string()).optional().meta(Unrestricted7),
  status: z17.enum(["draft", "active", "archived"]).meta(Unrestricted7),
  created_at: z17.string().datetime().meta({ ...Unrestricted7, readOnly: true }),
  updated_at: z17.string().datetime().meta({ ...Unrestricted7, readOnly: true })
}).meta(
  { id: "MessageBlock", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigStudioCtaConfigSchema = z17.object({
  label: z17.string().meta(Unrestricted7),
  path: CtaActionTypeSchema.meta(Unrestricted7),
  config: z17.record(z17.string(), z17.string()).optional().meta(Unrestricted7),
  /** Semantic role; overrides the path default (ST-1425 REQ-2). */
  role: z17.string().optional().meta(Unrestricted7),
  /** Visual emphasis; overrides the derived default (ST-1425 REQ-4). */
  emphasis: z17.string().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioCtaConfig", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadSurfaceSchema = z17.object({
  template_id: z17.string().min(1).meta(Unrestricted7),
  fields: z17.record(z17.string(), z17.string()).meta(Unrestricted7),
  ctas: z17.array(RevTurbineConfigStudioCtaConfigSchema).meta(Unrestricted7)
}).superRefine((surface, ctx) => {
  const issues = ctaAuthoringIssues(surface.ctas, surface.template_id, templateComponentType(surface.template_id), void 0);
  issues.forEach((issue) => {
    ctx.addIssue({
      code: z17.ZodIssueCode.custom,
      message: issue.message,
      path: ["ctas", issue.index, issue.field],
      params: { code: "VAL-PLC-13" }
    });
  });
}).meta(
  { id: "RevTurbineConfigStudioPayloadSurface", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadTargetSchema = z17.object({
  plan_ids: z17.array(z17.string()).meta(Unrestricted7),
  // Billing-cadence dimension of the Plan Filter (spec §3.1.1 Target).
  // Empty/absent = no cadence filter. Optional so pre-plan-76 exports parse.
  billing_cadences: z17.array(z17.string()).optional().meta(Unrestricted7),
  segment_chips: z17.array(z17.string()).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioPayloadTarget", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPeriodCapSchema = z17.object({
  count: z17.number().int().min(1).meta(Unrestricted7),
  period: PayloadCapPeriodSchema.meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPeriodCap", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadCapsSchema = z17.object({
  max_per_period: RevTurbineConfigPeriodCapSchema.optional().meta(Unrestricted7),
  cooldown_days: z17.number().int().min(0).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioPayloadCaps", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadSchema = z17.object({
  id: z17.string().min(1).meta(Unrestricted7),
  target: RevTurbineConfigStudioPayloadTargetSchema.meta(Unrestricted7),
  surfaces: z17.array(RevTurbineConfigStudioPayloadSurfaceSchema).meta(Unrestricted7),
  caps: RevTurbineConfigStudioPayloadCapsSchema.optional().meta(Unrestricted7),
  email_delivery: PlacementEmailDeliverySchema.optional().meta(Unrestricted7),
  // Optional slot targeting (spec §3.1.1): empty/absent = any compatible slot.
  surface_slot_ids: z17.array(z17.string()).optional().meta(Unrestricted7),
  // Per-payload remind-me-later override (minutes); absent = inherit tenant default (plan 167 Q-3).
  remind_later_minutes: z17.number().int().min(0).nullable().optional().meta(Unrestricted7),
  created_at: z17.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  recommendation_strategy: z17.enum(["next_tier_up", "best_value", "custom"]).optional().default("next_tier_up").meta(Unrestricted7),
  recommendation_plan_override: z17.string().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioPayload", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPlacementTriggerSchema = z17.discriminatedUnion("type", [
  z17.object({ type: z17.literal("surface_render"), slot_id: z17.string().min(1) }),
  z17.object({ type: z17.literal("entitlement_gate"), entitlement_handle: z17.string().min(1), tier_threshold: z17.string().optional() }),
  z17.object({ type: z17.literal("usage_threshold"), entitlement_handle: z17.string().min(1), threshold_percent: ThresholdPercentField }),
  z17.object({ type: z17.literal("credit_threshold"), entitlement_handle: z17.string().min(1), threshold_percent: ThresholdPercentField }),
  z17.object({ type: z17.literal("seat_threshold"), entitlement_handle: z17.string().min(1), threshold_percent: ThresholdPercentField }),
  z17.object({ type: z17.literal("trial_started"), trial_type: z17.enum(["free", "reverse"]).optional() }),
  z17.object({ type: z17.literal("trial_progress"), progress_percent: z17.number().min(1).max(100) }),
  z17.object({ type: z17.literal("trial_ending"), days_before_end: z17.number().int().min(0) }),
  z17.object({ type: z17.literal("trial_ended") }),
  z17.object({ type: z17.literal("trial_converted") }),
  z17.object({ type: z17.literal("qualifier"), qualifier: z17.string().min(1) })
]).meta(
  { id: "RevTurbineConfigPlacementTrigger", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPlacementCategorySchema = z17.enum(["fixed", "gated", "usage_credit_seat", "trials", "other_conversion", "retention"]).meta(
  { id: "RevTurbineConfigPlacementCategory", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPlacementItemSchema = z17.object({
  id: z17.string().min(1).meta(Unrestricted7),
  name: z17.string().min(1).meta(Unrestricted7),
  category: RevTurbineConfigPlacementCategorySchema.meta(Unrestricted7),
  qualifier: PlacementQualifierSchema.optional().meta(Unrestricted7),
  moment: PlacementMomentSchema.optional().meta(Unrestricted7),
  trigger: RevTurbineConfigPlacementTriggerSchema.meta(Unrestricted7),
  payloads: z17.array(RevTurbineConfigStudioPayloadSchema).meta(Unrestricted7),
  order: z17.number().int().min(0).meta(Unrestricted7),
  /** Optional business objective, by `objectives[].handle` (VAL-OBJ-01). Config-only. */
  objective: ObjectiveField.meta(Unrestricted7),
  /**
   * Slot default (ST-9991; placement-decision-rules.md §4.2): a Fixed
   * placement the PM marks as the default for its inline slot. It ranks
   * LAST in an inline slot, after every other eligible candidate whatever
   * its tier, so it shows only when nothing else qualifies. The
   * `overlay` slot has no default: a placement marked as one there does
   * not rank last but competes as an ordinary Fixed placement. Absent = false. Validation: VAL-PLC-17, VAL-PLC-18.
   */
  slot_default: z17.boolean().optional().meta(Unrestricted7)
}).superRefine((placement, ctx) => {
  if (placement.qualifier !== void 0) {
    const expected = placement.trigger.type === "surface_render" ? "none_always_on" : placement.trigger.type === "qualifier" ? placement.trigger.qualifier : placement.trigger.type;
    if (placement.qualifier !== expected) ctx.addIssue({
      code: "custom",
      path: ["qualifier"],
      message: "The qualifier must match its configured condition."
    });
  }
  if (placement.category === "gated" && placement.moment !== void 0) {
    ctx.addIssue({ code: "custom", path: ["moment"], message: "Access Gates respond to an access attempt and have no moment setting." });
  }
  if (placement.category === "fixed" && placement.moment && placement.trigger.type !== "surface_render") {
    ctx.addIssue({ code: "custom", path: ["trigger"], message: "A Fixed placement requires its target slot." });
  }
}).meta(
  { id: "RevTurbineConfigPlacementItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlacementPayloadItemSchema = z17.object({
  payload_id: z17.string().min(1).meta(Unrestricted7),
  placement_id: z17.string().min(1).meta(Unrestricted7),
  target: RevTurbineConfigStudioPayloadTargetSchema.meta(Unrestricted7),
  caps: RevTurbineConfigStudioPayloadCapsSchema.optional().meta(Unrestricted7),
  email_delivery: PlacementEmailDeliverySchema.optional().meta(Unrestricted7),
  // Per-payload remind-me-later override (minutes); absent = inherit tenant default (plan 167 Q-3).
  remind_later_minutes: z17.number().int().min(0).nullable().optional().meta(Unrestricted7),
  created_at: z17.string().meta({ ...Unrestricted7, readOnly: true }),
  updated_at: z17.string().datetime().optional().meta({ ...Unrestricted7, readOnly: true }),
  source_mode: z17.enum(["inline", "content_linked"]).meta(Unrestricted7),
  surfaces: z17.array(RevTurbineConfigStudioPayloadSurfaceSchema).optional().meta(Unrestricted7),
  // Optional slot targeting (spec §3.1.1): empty/absent = any compatible slot.
  surface_slot_ids: z17.array(z17.string()).optional().meta(Unrestricted7),
  content_link: z17.object({
    message_block_id: z17.string().optional(),
    ui_path_id: z17.string().optional(),
    promotion_id: z17.string().optional(),
    content_payload_id: z17.string().optional()
  }).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlacementPayloadItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigExtensionRulesItemSchema = z17.object({
  kind: z17.string().min(1).meta(Unrestricted7),
  must_understand: z17.boolean().optional().meta(Unrestricted7),
  schema_version: z17.number().int().nonnegative().meta(Unrestricted7),
  config: z17.unknown().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigExtensionRulesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigFreeTrialRuleItemSchema = IdField.merge(FreeTrialRuleCoreFieldsSchema).meta(
  { id: "RevTurbineConfigFreeTrialRuleItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PENDING_PLAYBOOK_FACETS3 }
);
var RevTurbineConfigReverseTrialRuleItemSchema = IdField.merge(ReverseTrialRuleCoreFieldsSchema).meta(
  { id: "RevTurbineConfigReverseTrialRuleItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PENDING_PLAYBOOK_FACETS3 }
);
var PlaybookBodySchema = z17.object({
  plans: z17.array(RevTurbineConfigPlansItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  // Optional for back-compat: pre-plan-88 configs (and the live export until web
  // adopts the new @revt-eng/schema) omit it. Add-on definitions only; pricing
  // (addon_variations) stays in the Stripe layer, like plan_variations.
  addons: z17.array(RevTurbineConfigAddonsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  entitlements: z17.array(RevTurbineConfigEntitlementsItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  entitlement_rules: z17.array(RevTurbineConfigEntitlementRulesItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  segments: z17.array(RevTurbineConfigSegmentsItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  content_ui_paths: z17.array(ContentUiPathSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  slot_configs: z17.array(RevTurbineConfigSlotConfigsItemSchema).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_SDK_FACETS5,
    ...schemaDeprecation({
      since: "0.1.117",
      replacement: "SDK-local activation/trigger state",
      removeAfter: "one compatibility window",
      reason: "Slot activation moved to SDK-local state (plan 118 TASK-6); no longer a Playbook authoring input."
    })
  }),
  content_overrides: z17.record(z17.string(), z17.record(z17.string(), z17.string())).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_SDK_FACETS5,
    ...schemaDeprecation({
      since: "0.1.117",
      replacement: "Message Block / Placement Payload content",
      removeAfter: "one compatibility window",
      reason: "Content overrides moved to Message Block / Payload content (plan 118 TASK-6); no longer a Playbook authoring input."
    })
  }),
  theme: z17.record(z17.string(), z17.unknown()).optional().meta({
    ...Unrestricted7,
    ...LEGACY_BRANDING_FACETS,
    ...schemaDeprecation({
      since: "0.1.111",
      replacement: "SDK branding argument",
      removeAfter: "one compatibility window",
      reason: "Branding is independently owned and is not Playbook strategy."
    })
  }),
  placement_slots: z17.array(RevTurbineConfigPlacementSlotsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  message_blocks: z17.array(MessageBlockSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  placement_payloads: z17.array(RevTurbineConfigPlacementPayloadItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  placements: z17.array(RevTurbineConfigPlacementItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  content_promotions: z17.array(ContentPromotionSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  personalization_tokens: z17.array(RevTurbineConfigPersonalizationTokensItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  surface_templates: z17.array(RevTurbineConfigSurfaceTemplatesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  /**
   * Free + reverse trial rule configurations (plan 43). Optional so
   * pre-trial-runtime configs continue to parse. /api/config/import
   * applies these to the tenant's free_trial_rules / reverse_trial_rules
   * tables; /api/config/export reads them out for round-trip.
   */
  free_trial_rules: z17.array(RevTurbineConfigFreeTrialRuleItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_AUTHORING_FACETS2 }),
  reverse_trial_rules: z17.array(RevTurbineConfigReverseTrialRuleItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_AUTHORING_FACETS2 }),
  /**
   * Business objectives (BL-0176 / BL-0178, ruling D-15). Optional so every
   * Playbook authored before objectives existed still parses. Placements and
   * entitlement rules reference an entry by `handle` through their optional
   * `objective` field. Authoring-only: no runtime decision reads it, so it is
   * not an SDK input and never lowers into the IR.
   */
  objectives: z17.array(RevTurbineConfigObjectivesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_AUTHORING_FACETS2 }),
  // Plan / add-on variation prices carried by handle (plan 118 TASK-16). These
  // live on the legacy schema (not just the canonical Playbook body) so that a
  // legacy `version`-shaped config — the shape the demo-data configs and the
  // pre-sales/CLI upload flow still use — can carry variation prices through
  // normalization instead of having them stripped. Pending until web
  // import/export activates them (TASK-21).
  plan_variations: z17.array(RevTurbineConfigPlanVariationsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  addon_variations: z17.array(RevTurbineConfigAddonVariationsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  /**
   * Per-environment configuration keyed by environment name. Transient
   * (environments.md ruling 22, DEC-11684): environment config is managed
   * outside the Playbook, and a file carries it only as needed. It is never
   * stored as Playbook content and never in a compiled bundle.
   */
  environments: z17.record(z17.string(), PlaybookEnvironmentConfigSchema).optional().meta({
    ...Unrestricted7,
    ...TRANSIENT_PLAYBOOK_FACETS,
    ...schemaTransient({
      since: "0.1.564",
      reason: "Environment config is managed outside the Playbook; a Playbook file carries it only as needed."
    })
  }),
  /**
   * Tagged-opaque rule entries (Phase 3 / strategy 2). Each entry is
   * dispatched to the corresponding `RuleAuthoringModule.kind` at
   * compile time; unknown kinds are skipped silently so authoring can
   * stage new kinds before the runtime catches up.
   */
  extension_rules: z17.array(RevTurbineConfigExtensionRulesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  // Authored-config projections carried as active SDK inputs (plan 118
  // TASK-13/18). Declared here (not only on PlaybookBody) so the Bundle
  // compiler — which lowers the legacy `RevTurbineConfig` view — reads them
  // with proper types. Projected into the RuleBundle; see core/bundle.
  seat_types: z17.array(RevTurbineConfigSeatTypesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  enforcement_defaults: z17.array(RevTurbineConfigEnforcementDefaultsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  placement_settings: z17.array(RevTurbineConfigPlacementSettingsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  segment_dimensions: z17.array(RevTurbineConfigSegmentDimensionsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  meter_bindings: z17.array(RevTurbineConfigMeterBindingsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  experiments: z17.array(z17.unknown()).max(0).optional().meta({
    ...Unrestricted7,
    ...PENDING_PLAYBOOK_FACETS3
  }),
  // Reserved like `experiments` above: claim the key now, ship the
  // semantics later. A Playbook will eventually pin the Signal Catalog
  // version its targeting was interpreted under, so a decision stays
  // reproducible after the event taxonomy moves on. Reserving costs one
  // schema change; adding a top-level Playbook key after the fact costs a
  // second breaking cascade through the IR, the CLI, demo data, and every
  // SDK port.
  //
  // Empty-object-only until a consumer exists — `.strict()` rejects a
  // populated `{ id, version }` rather than letting it round-trip as
  // config nothing reads. Catalog *definitions* stay server-side and must
  // never reach the browser Playbook; only the reference will live here.
  signal_catalog: z17.object({}).strict().optional().meta({
    ...Unrestricted7,
    ...PENDING_PLAYBOOK_FACETS3
  })
}).meta(
  {
    id: "PlaybookBody",
    "x-revturbine-schema-persistence": Transient7,
    "x-revturbine-schema-exposure": External6,
    ...PLAYBOOK_SDK_FACETS5
  }
);
var PlaybookHeaderSchema = z17.object({
  artifact_type: z17.literal("playbook").meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  format_version: z17.literal(PLAYBOOK_FORMAT_VERSION).meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  playbook_handle: z17.string().min(1).default("default").meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS
  }),
  playbook_version_id: z17.string().nullable().default(null).meta({
    ...Unrestricted7,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS,
    readOnly: true
  }),
  // Origin target identity (plan 131 TASK-10). Optional so a hand-authored /
  // legacy `export-config.json` (which carries no target) parses unchanged —
  // the plan 147 TASK-1 header reconciliation: the one config schema must
  // absorb legacy files that predate target stamping. Stamped by the server
  // on export when present.
  tenant_id: z17.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  environment_id: z17.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  project_id: z17.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  exported_at: z17.string().datetime().optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS,
    readOnly: true
  }),
  schema_version: z17.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  bundle_schema_version: z17.number().int().nonnegative().optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  // Plan 177 TASK-3: the writer's declaration of the oldest reader
  // `SCHEMA_VERSION` that can correctly evaluate this payload. A runtime
  // refuses the payload when this floor exceeds the version it supports,
  // instead of partially applying config it cannot fully parse. Stamped by
  // the payload producer (`buildPlaybookPayload`); absent on hand-authored
  // configs, where readers treat the floor as `bundle_schema_version`.
  bundle_min_readable_schema_version: z17.number().int().nonnegative().optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  })
}).meta(
  {
    id: "PlaybookHeader",
    "x-revturbine-schema-persistence": Transient7,
    "x-revturbine-schema-exposure": External6,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS
  }
);
var PlaybookObjectSchema = PlaybookHeaderSchema.extend(PlaybookBodySchema.shape).meta(
  {
    "x-revturbine-schema-persistence": Transient7,
    "x-revturbine-schema-exposure": External6,
    ...PLAYBOOK_SDK_FACETS5
  }
);
function isRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function normalizeConfigHeaderInput(input) {
  if (!isRecord2(input)) return input;
  const next = { ...input };
  if (!("artifact_type" in next)) {
    next.artifact_type = "playbook";
  }
  if ("version" in next) {
    if (!("format_version" in next)) next.format_version = next.version;
    delete next.version;
  }
  if ("change_set_id" in next) {
    if (!("playbook_version_id" in next)) next.playbook_version_id = next.change_set_id;
    delete next.change_set_id;
  }
  if (Array.isArray(next.entitlement_rules)) {
    const rules = next.entitlement_rules;
    const normalized = rules.map(normalizeEntitlementRuleAliases);
    if (normalized.some((rule, index) => rule !== rules[index])) next.entitlement_rules = normalized;
  }
  return next;
}
function validatePurchasedConfiguration(config, ctx) {
  for (const issue of purchasedConfigurationIssues({
    entitlements: config.entitlements,
    entitlement_rules: config.entitlement_rules,
    addons: config.addons ?? [],
    addon_variations: config.addon_variations ?? [],
    plan_variations: config.plan_variations ?? [],
    segments: config.segments
  })) ctx.addIssue({ code: "custom", path: ["entitlement_rules"], message: issue.message });
}
function validateCatchAllGate(config, ctx) {
  let found = false;
  config.placements?.forEach((placement, index) => {
    if (placement.trigger.type !== "entitlement_gate" || placement.trigger.entitlement_handle !== "all") return;
    if (found || placement.category !== "gated") ctx.addIssue({
      code: "custom",
      path: ["placements", index, "trigger", "entitlement_handle"],
      message: "Only one Access Gate can use the reserved entitlement handle all."
    });
    found = true;
  });
}
var PlaybookSchema = z17.preprocess(normalizeConfigHeaderInput, PlaybookObjectSchema).superRefine(validatePurchasedConfiguration).superRefine(validateCatchAllGate).meta({
  id: "Playbook",
  "x-revturbine-schema-persistence": Transient7,
  "x-revturbine-schema-exposure": External6,
  ...PLAYBOOK_SDK_FACETS5
});
var PlaybookStrictSchema = z17.preprocess(normalizeConfigHeaderInput, PlaybookObjectSchema.strict()).superRefine(validatePurchasedConfiguration).superRefine(validateCatchAllGate).meta({
  id: "PlaybookStrict",
  "x-revturbine-schema-persistence": Transient7,
  "x-revturbine-schema-exposure": External6,
  ...PLAYBOOK_SDK_FACETS5
});
var configPaths = {
  "/api/seat-type-anchors": {
    get: operation({
      operationId: "listSeatTypeAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List seat type anchors (identity registry)",
      tags: ["config"],
      responses: {
        "200": { description: "Seat type anchor list", content: { "application/json": { schema: ListEnvelope(SeatTypeAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "seat-type-anchors", persistence: { table: "seatTypes", mode: "list" } }
    })
  },
  "/api/config/seat-types": {
    get: operation({
      operationId: "listSeatTypes",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List seat types",
      tags: ["config"],
      responses: { "200": { description: "Seat type list", content: { "application/json": { schema: ListEnvelope(SeatTypeSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "seat-types", persistence: { table: "seatTypeVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createSeatType",
      summary: "Create seat type",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(SeatTypeSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: SeatTypeSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "seat-types", persistence: { table: "seatTypeVersions", mode: "create" } }
    })
  },
  "/api/config/seat-types/{id}": {
    patch: operation({
      operationId: "updateSeatType",
      requestParams: { path: z17.object({ id: z17.string() }) },
      summary: "Update seat type",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: SeatTypeSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: SeatTypeSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "seat-types", persistence: { table: "seatTypeVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteSeatType",
      requestParams: { path: z17.object({ id: z17.string() }) },
      summary: "Delete seat type",
      tags: ["config"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "internal", resource: "seat-types", persistence: { table: "seatTypeVersions", mode: "delete" } }
    })
  },
  "/api/personalization-token-anchors": {
    get: operation({
      operationId: "listPersonalizationTokenAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List personalization token anchors (identity registry)",
      tags: ["config"],
      responses: {
        "200": { description: "Personalization token anchor list", content: { "application/json": { schema: ListEnvelope(PersonalizationTokenAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "personalization-token-anchors", persistence: { table: "personalizationTokens", mode: "list" } }
    })
  },
  "/api/config/personalization-tokens": {
    get: operation({
      operationId: "listPersonalizationTokens",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List personalization tokens",
      tags: ["config"],
      responses: { "200": { description: "Personalization token list", content: { "application/json": { schema: ListEnvelope(PersonalizationTokenSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "personalization-tokens", persistence: { table: "personalizationTokenVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPersonalizationToken",
      summary: "Create personalization token",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(PersonalizationTokenSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: PersonalizationTokenSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "personalization-tokens", persistence: { table: "personalizationTokenVersions", mode: "create" } }
    })
  },
  "/api/config/personalization-tokens/{id}": {
    patch: operation({
      operationId: "updatePersonalizationToken",
      requestParams: { path: z17.object({ id: z17.string() }) },
      summary: "Update personalization token",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: PersonalizationTokenSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: PersonalizationTokenSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "personalization-tokens", persistence: { table: "personalizationTokenVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePersonalizationToken",
      requestParams: { path: z17.object({ id: z17.string() }) },
      summary: "Delete personalization token",
      tags: ["config"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "internal", resource: "personalization-tokens", persistence: { table: "personalizationTokenVersions", mode: "delete" } }
    })
  },
  "/api/objective-anchors": {
    get: operation({
      operationId: "listObjectiveAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List objective anchors (identity registry)",
      tags: ["config"],
      responses: {
        "200": { description: "Objective anchor list", content: { "application/json": { schema: ListEnvelope(ObjectiveAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "objective-anchors", persistence: { table: "objectives", mode: "list" } }
    })
  },
  "/api/config/objectives": {
    get: operation({
      operationId: "listObjectives",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List objectives",
      tags: ["config"],
      responses: { "200": { description: "Objective list", content: { "application/json": { schema: ListEnvelope(ObjectiveSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "objectives", persistence: { table: "objectiveVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createObjective",
      summary: "Create objective",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(ObjectiveSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: ObjectiveSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "objectives", persistence: { table: "objectiveVersions", mode: "create" } }
    })
  },
  "/api/config/objectives/{id}": {
    patch: operation({
      operationId: "updateObjective",
      requestParams: { path: z17.object({ id: z17.string() }) },
      summary: "Update objective",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: ObjectiveSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: ObjectiveSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "objectives", persistence: { table: "objectiveVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteObjective",
      requestParams: { path: z17.object({ id: z17.string() }) },
      summary: "Delete objective",
      tags: ["config"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "internal", resource: "objectives", persistence: { table: "objectiveVersions", mode: "delete" } }
    })
  },
  "/api/config/stripe": {
    get: operation({
      operationId: "getStripeIntegrationConfig",
      summary: "Get Stripe integration configuration",
      tags: ["config"],
      responses: { "200": { description: "Stripe config", content: { "application/json": { schema: StripeIntegrationConfigSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "stripe-config", persistence: { table: "stripeIntegrationConfig", mode: "get" } }
    }),
    put: operation({
      operationId: "upsertStripeIntegrationConfig",
      summary: "Create or update Stripe integration config",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: toWritableSchema(StripeIntegrationConfigSchema) } } },
      responses: { "200": { description: "Saved", content: { "application/json": { schema: StripeIntegrationConfigSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "stripe-config", persistence: { table: "stripeIntegrationConfig", mode: "upsert" } }
    })
  },
  "/api/config/metering": {
    get: operation({
      operationId: "listMeteringConfigs",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List metering configurations",
      tags: ["config"],
      responses: { "200": { description: "Metering config list", content: { "application/json": { schema: ListEnvelope(MeteringConfigSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "metering-config", persistence: { table: "meteringConfigs", mode: "list" } }
    }),
    post: operation({
      operationId: "createMeteringConfig",
      summary: "Create metering configuration",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(MeteringConfigSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: MeteringConfigSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "metering-config", persistence: { table: "meteringConfigs", mode: "create" } }
    })
  },
  "/api/config/metering/{meteringId}": {
    patch: operation({
      operationId: "updateMeteringConfig",
      requestParams: { path: z17.object({ meteringId: z17.string() }) },
      summary: "Update metering configuration",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: MeteringConfigSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: MeteringConfigSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "metering-config", persistence: { table: "meteringConfigs", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteMeteringConfig",
      requestParams: { path: z17.object({ meteringId: z17.string() }) },
      summary: "Delete metering configuration",
      tags: ["config"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "internal", resource: "metering-config", persistence: { table: "meteringConfigs", mode: "delete" } }
    })
  },
  "/api/usage-enforcement-setting-anchors": {
    get: operation({
      operationId: "listUsageEnforcementSettingsAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List usage enforcement setting anchors (identity registry)",
      tags: ["config"],
      responses: {
        "200": { description: "Usage enforcement setting anchor list", content: { "application/json": { schema: ListEnvelope(UsageEnforcementSettingsAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "usage-enforcement-setting-anchors", persistence: { table: "usageEnforcementSettings", mode: "list" } }
    })
  },
  "/api/config/usage-enforcement": {
    get: operation({
      operationId: "listUsageEnforcementSettings",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List usage enforcement settings",
      tags: ["config"],
      responses: { "200": { description: "Enforcement settings", content: { "application/json": { schema: ListEnvelope(UsageEnforcementSettingsSchema) } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "usage-enforcement", persistence: { table: "usageEnforcementSettingVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createUsageEnforcementSettings",
      summary: "Create usage enforcement settings",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(UsageEnforcementSettingsSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: UsageEnforcementSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "usage-enforcement", persistence: { table: "usageEnforcementSettingVersions", mode: "create" } }
    })
  },
  "/api/config/usage-enforcement/{settingsId}": {
    patch: operation({
      operationId: "updateUsageEnforcementSettings",
      requestParams: { path: z17.object({ settingsId: z17.string() }) },
      summary: "Update usage enforcement settings",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: UsageEnforcementSettingsSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: UsageEnforcementSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "usage-enforcement", persistence: { table: "usageEnforcementSettingVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteUsageEnforcementSettings",
      requestParams: { path: z17.object({ settingsId: z17.string() }) },
      summary: "Delete usage enforcement settings",
      tags: ["config"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "internal", resource: "usage-enforcement", persistence: { table: "usageEnforcementSettingVersions", mode: "delete" } }
    })
  },
  "/api/placement-setting-anchors": {
    get: operation({
      operationId: "listPlacementSettingsAnchors",
      requestParams: { query: ListQueryParamsSchema },
      summary: "List placement setting anchors (identity registry)",
      tags: ["config"],
      responses: {
        "200": { description: "Placement setting anchor list", content: { "application/json": { schema: ListEnvelope(PlacementSettingsAnchorSchema) } } },
        default: { description: "Error response", content: { "application/json": { schema: ErrorEnvelope } } }
      },
      "x-revturbine-operation": { exposure: "internal", resource: "placement-setting-anchors", persistence: { table: "placementSettings", mode: "list" } }
    })
  },
  "/api/config/placement-settings": {
    get: operation({
      operationId: "getPlacementSettings",
      summary: "Get global placement settings",
      tags: ["config"],
      responses: { "200": { description: "Placement settings", content: { "application/json": { schema: PlacementSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "placement-settings", persistence: { table: "placementSettingVersions", mode: "get" } }
    }),
    put: operation({
      operationId: "upsertPlacementSettings",
      summary: "Create or update global placement settings",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: toWritableSchema(PlacementSettingsSchema) } } },
      responses: { "200": { description: "Saved", content: { "application/json": { schema: PlacementSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "placement-settings", persistence: { table: "placementSettingVersions", mode: "upsert" } }
    })
  }
};

// scaffold/src/core/validation/deprecation-repair.ts
var DEPRECATED_FIELD_REPAIR_CODE = "VAL-DEP-01";
function isRecord3(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function readShape(schema) {
  const shape = schema.shape;
  if (shape && typeof shape === "object") {
    return shape;
  }
  return void 0;
}
function repairFinding(field, deprecation) {
  return {
    code: DEPRECATED_FIELD_REPAIR_CODE,
    severity: "warning",
    targetRef: { field, path: [field] },
    message: `Deprecated field '${field}' was removed from the config so it stays valid. ${deprecation.reason} Use ${deprecation.replacement} instead (the field is scheduled for removal after ${deprecation.removeAfter}).`,
    specRef: "config-validation.md deprecation repair (plan 147 REQ-4, AC-3)",
    detail: `Field deprecated since ${deprecation.since}. The config was repaired by absorbing (removing) this field rather than being rejected for carrying it; supply '${deprecation.replacement}' through its current owner instead.`
  };
}
function repairDeprecatedFields(config, schema = PlaybookObjectSchema) {
  if (!isRecord3(config)) return { config, findings: [] };
  const shape = readShape(schema);
  if (!shape) return { config, findings: [] };
  const findings = [];
  let repaired;
  for (const [field, fieldSchema] of Object.entries(shape)) {
    const deprecation = getSchemaDeprecation(fieldSchema);
    if (!deprecation) continue;
    if (!Object.prototype.hasOwnProperty.call(config, field)) continue;
    repaired ??= { ...config };
    delete repaired[field];
    findings.push(repairFinding(field, deprecation));
  }
  if (schema === PlaybookObjectSchema && Array.isArray(config.entitlement_rules)) {
    const rules = config.entitlement_rules;
    const legacy = checkLegacyOneTimeGrant({ entitlement_rules: rules.map((rule) => isRecord3(rule) ? rule : {}) });
    if (legacy.length > 0) {
      findings.push(...legacy);
      repaired ??= { ...config };
      repaired.entitlement_rules = rules.map(normalizeEntitlementRuleAliases);
    }
  }
  return { config: repaired ?? config, findings };
}

// scaffold/src/core/validation/unknown-fields.ts
var LEGACY_ROOT_ALIASES = /* @__PURE__ */ new Set(["version", "change_set_id"]);
function isLegacyItemAlias(path, key) {
  return key === LEGACY_ONE_TIME_GRANT_FIELD && path.length === 2 && path[0] === "entitlement_rules" && typeof path[1] === "number";
}
function isRecord4(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function walk(raw, parsed, path, out) {
  if (raw === parsed) return;
  if (Array.isArray(raw)) {
    if (!Array.isArray(parsed)) return;
    const length = Math.min(raw.length, parsed.length);
    for (let index = 0; index < length; index += 1) walk(raw[index], parsed[index], [...path, index], out);
    return;
  }
  if (!isRecord4(raw) || !isRecord4(parsed)) return;
  for (const key of Object.keys(raw)) {
    if (Object.prototype.hasOwnProperty.call(parsed, key)) {
      walk(raw[key], parsed[key], [...path, key], out);
    } else if (!(path.length === 0 && LEGACY_ROOT_ALIASES.has(key)) && !isLegacyItemAlias(path, key)) {
      out.push({ path: [...path, key], key });
    }
  }
}
function collectUnknownFields(raw, schema = PlaybookSchema) {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return [];
  const out = [];
  walk(raw, parsed.data, [], out);
  return out;
}
var IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
function formatFieldPath(path) {
  let text = "";
  for (const segment of path) {
    if (typeof segment === "number") text += `[${segment}]`;
    else if (IDENTIFIER.test(segment)) text += text === "" ? segment : `.${segment}`;
    else text += `[${JSON.stringify(segment)}]`;
  }
  return text;
}

// scaffold/src/core/validation/catalog-drift.ts
var REFINE_RULE_CODES = [];
var RENAMED_SEVERITIES = ["error_publish"];
function checkCatalogDrift(ownedCodes = [...SEMANTIC_RULE_CODES, ...REFINE_RULE_CODES], catalogIds = listCatalogIds(), severityOptions = SeveritySchema.options, catalogSeverities = listCatalogIds().map(
  (id) => ({ id, severity: CATALOG[id].severity })
)) {
  const issues = [];
  const catalogSet = new Set(catalogIds);
  const ownedSet = new Set(ownedCodes);
  for (const code of ownedCodes) {
    if (!catalogSet.has(code)) {
      issues.push({
        severity: "error",
        code,
        message: `rule code "${code}" has no catalog entry`
      });
    }
  }
  for (const id of catalogIds) {
    if (!ownedSet.has(id)) {
      issues.push({
        severity: "error",
        code: id,
        message: `catalog id "${id}" is orphaned \u2014 no rule or refine emits it`
      });
    }
  }
  const severitySet = new Set(severityOptions);
  for (const old of RENAMED_SEVERITIES) {
    if (severitySet.has(old)) {
      issues.push({
        severity: "error",
        code: old,
        message: `severity "${old}" was renamed (plan 104 \u2192 error_launch) but still appears in SeveritySchema`
      });
    }
  }
  for (const { id, severity } of catalogSeverities) {
    if (!severitySet.has(severity)) {
      issues.push({
        severity: "error",
        code: id,
        message: `catalog entry "${id}" uses unknown severity "${severity}" (renamed or invalid)`
      });
    }
  }
  return issues;
}
function assertCatalogInSync() {
  const issues = checkCatalogDrift();
  if (issues.length === 0) return;
  throw new Error(
    `Catalog drift detected:
${issues.map((i) => `  - ${i.message}`).join("\n")}`
  );
}

// scaffold/src/core/validation/error-map.ts
import { z as z18 } from "zod";
function installValidationErrorMap() {
  z18.config({
    customError: (issue) => messageForZodIssue(issue)
  });
}
export {
  CATALOG,
  CallSiteSchema,
  DEPRECATED_FIELD_REPAIR_CODE,
  REFINE_RULE_CODES,
  SEMANTIC_RULE_CODES,
  SeveritySchema,
  TargetRefSchema,
  ValidationFindingSchema,
  assertCatalogInSync,
  checkCatalogDrift,
  checkEnvironmentPriceLinks,
  checkIdHandleParity,
  checkLegacyOneTimeGrant,
  checkPaidStripeLinks,
  collectUnknownFields,
  disposition,
  evaluate,
  formatFieldPath,
  getCatalogEntry,
  installValidationErrorMap,
  listCatalogIds,
  messageForZodIssue,
  repairDeprecatedFields,
  runSemanticRules,
  zodErrorToFindings
};
