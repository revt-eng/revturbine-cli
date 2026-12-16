// GENERATED — do not edit by hand.
// Vendored ExportedConfigSchema snapshot bundled from @revt-eng/schema@0.1.565
// Canonical Playbook and feedback schemas. Regenerate with:
//   node scripts/generate-schema-snapshot.mjs


// scaffold/src/core/common.ts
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

// scaffold/src/core/common.ts
var { Unrestricted } = DataClassification;
var { Transient, Persisted } = SchemaPersistence;
var { Internal, External } = SchemaExposure;
var PaginationParamsSchema = z2.object({
  page: z2.coerce.number().int().min(1).default(1).meta(Unrestricted),
  per_page: z2.coerce.number().int().min(1).max(100).default(25).meta(Unrestricted)
}).meta(
  {
    id: "PaginationParams",
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": External
  }
);
var TimestampFields = z2.object({
  created_at: z2.string().datetime().meta({ ...Unrestricted, readOnly: true }),
  updated_at: z2.string().datetime().meta({ ...Unrestricted, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": External
  }
);
var IdField = z2.object({
  id: z2.string().min(1).meta({ ...Unrestricted, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": External
  }
);
var TenantIdField = z2.object({
  tenant_id: z2.string().min(1, "tenant_id is required").meta({ ...Unrestricted, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": Internal
  }
);
var BillingCadenceSchema = z2.enum([
  "monthly",
  "annual",
  "quarterly",
  "one_time",
  "usage_based"
]).meta(
  {
    id: "BillingCadence",
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": External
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
var ComponentTypeSchema = z2.enum(COMPONENT_TYPE_VALUES).meta({ id: "ComponentType", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": External });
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
var DefaultTemplateIdsSchema = z2.enum(DEFAULT_TEMPLATE_IDS).meta({ id: "DefaultTemplateIds", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": Internal });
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
var PresentationOutcomeSchema = z2.enum(["presented", "clicked", "converted", "dismissed", "reminded", "suppressed"]).meta(
  { id: "PresentationOutcome", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": External }
);
var EntitlementTypeSchema = z2.enum([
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
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": External
  }
);
var CurrencySchema = z2.string().regex(/^[a-z]{3}$/, "Currency must be a lowercase ISO 4217 code").default("usd").meta(
  {
    id: "Currency",
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": External
  }
);
var FeatureFlagValueSchema = z2.union([
  z2.boolean(),
  z2.number(),
  z2.string()
]).meta(
  {
    id: "FeatureFlagValue",
    "x-revturbine-schema-persistence": Transient,
    "x-revturbine-schema-exposure": Internal
  }
);
var NameField = z2.string().min(1).max(200);
var HandleField = z2.string().min(1).max(100);
var DescriptionField = z2.string().max(500).optional();
var MetadataField = z2.record(z2.string(), z2.unknown()).default({});
var ThresholdPercentField = z2.number().int().min(10).max(100).multipleOf(10);
var NullableDatetimeField = z2.string().datetime().nullable().default(null);
var AnchorFields = z2.object({
  environment_id: z2.string().min(1).default("production").meta({ ...Unrestricted, readOnly: true })
}).meta({ id: "null", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": Internal });
var VersionFields = z2.object({
  // Which playbook version (the review/deploy unit — was `change_set_id`) staged
  // this ledger row; null once it is the deployed live row.
  playbook_version_id: z2.string().nullable().default(null).meta({ ...Unrestricted, readOnly: true }),
  is_current: z2.boolean().default(true).meta({ ...Unrestricted, readOnly: true }),
  is_deleted: z2.boolean().default(false).meta({ ...Unrestricted, readOnly: true }),
  delete_date: z2.string().datetime().nullable().default(null).meta({ ...Unrestricted, readOnly: true }),
  // Monotonic version number within a lineage (v1, v2, v3 …); `base_sequence` is
  // the live sequence this version was forked from (null for the first version),
  // so a stale draft is detected when live has moved past it.
  sequence: z2.number().int().min(1).default(1).meta({ ...Unrestricted, readOnly: true }),
  base_sequence: z2.number().int().nullable().default(null).meta({ ...Unrestricted, readOnly: true })
}).meta({ id: "null", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": Internal });
var AnchorBaseSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).extend({
  handle: HandleField.meta({ ...Unrestricted, readOnly: true }),
  active: z2.boolean().default(true).meta({ ...Unrestricted, readOnly: true })
});
function makeAnchor(id) {
  return AnchorBaseSchema.meta({
    id,
    "x-revturbine-schema-persistence": Persisted,
    "x-revturbine-schema-exposure": Internal
  });
}
var SeveritySchema = z2.enum(["info", "warning", "critical"]).meta({ id: "Severity", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": Internal });
var CtaActionTypeSchema = z2.enum([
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
]).meta({ id: "CtaActionType", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": External });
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
var CtaRoleSchema = z2.union([z2.enum(BUILT_IN_CTA_ROLES), z2.string().regex(CUSTOM_CTA_ROLE_PATTERN)]).meta({ id: "CtaRole", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": External });
var CtaEmphasisSchema = z2.enum(["primary", "secondary", "link"]).meta({ id: "CtaEmphasis", "x-revturbine-schema-persistence": Transient, "x-revturbine-schema-exposure": External });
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

// scaffold/src/core/record.ts
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// scaffold/src/core/cta-resolution.ts
var UI_PATH_ACTION_TO_CTA_PATH = Object.freeze({
  open_checkout_modal: "open_checkout",
  navigate_to_plans: "view_plans",
  open_placement: "open_rt_placement"
});
function nonEmptyString(value) {
  return typeof value === "string" && value.length > 0 ? value : void 0;
}
function templateComponentType(templateId, customTemplates) {
  const builtIn = BUILT_IN_TEMPLATE_COMPONENT_TYPES[templateId];
  if (builtIn) return builtIn;
  const custom = (customTemplates ?? []).find((t) => t.id === templateId);
  return typeof custom?.surface_type === "string" ? resolveComponentType(custom.surface_type) : void 0;
}
function isNotificationComponentType(componentType) {
  return componentType !== void 0 && NOTIFICATION_COMPONENT_TYPES.includes(componentType);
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

// scaffold/src/config/models/schema.ts
import { z as z10 } from "zod";

// scaffold/src/placements/models/moment.ts
import { z as z3 } from "zod";
var reserved = /* @__PURE__ */ new Set(["payment_failed", "trial_expired", "feature_gated", "user_state_update", "timer"]);
var namedMoment = z3.string().trim().min(1).refine((name) => !reserved.has(name), {
  message: "Choose an app moment. Billing changes, access attempts, state updates and timers are handled separately."
});
var PlacementMomentSchema = z3.discriminatedUnion("type", [
  z3.strictObject({ type: z3.literal("any_safe") }),
  z3.strictObject({
    type: z3.literal("named"),
    names: z3.array(namedMoment).min(1).refine((names) => new Set(names).size === names.length, {
      message: "Each named moment must appear only once."
    })
  })
]);
var PayloadCapPeriodSchema = z3.enum(["session", "day", "week", "month", "lifetime", "episode"]);
var PlacementQualifierSchema = z3.enum([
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
var PlacementMomentSourceSchema = z3.enum(["app", "revturbine"]).meta({
  id: "PlacementMomentSource",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var DiscoveredPlacementMomentsSchema = z3.array(z3.strictObject({
  moment: z3.string().min(1),
  source: PlacementMomentSourceSchema,
  first_seen: z3.iso.datetime(),
  last_seen: z3.iso.datetime(),
  placements_using: z3.int().nonnegative()
})).meta({
  id: "DiscoveredPlacementMoments",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});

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
    legacyPrefix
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
      ["personal", "Personal email"],
      ["unknown", "Unknown"]
    ],
    { fallback: "unknown" }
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
function builtinSegmentHandle(key, value) {
  return `${BUILTIN_SEGMENT_HANDLE_PREFIX}${key}.${value}`;
}
var LEGACY_BY_ID = new Map(
  BUILTIN_DIMENSIONS.flatMap(
    (d) => d.values.map((v) => [v.legacyPickerId, builtinSegmentHandle(d.key, v.value)])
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

// scaffold/src/core/identity.ts
import { z as z4 } from "zod";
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

// scaffold/src/entitlements/models/schema.ts
import { z as z6 } from "zod";

// scaffold/src/core/openapi/helpers.ts
import { z as z5 } from "zod";
var ListEnvelope = (itemSchema) => z5.object({
  items: z5.array(itemSchema)
});
var ErrorEnvelope = z5.object({
  error: z5.string(),
  code: z5.string(),
  request_id: z5.string()
});
var operation = (op) => op;
var ListQueryParamsSchema = z5.object({
  page: z5.number().int().min(1).default(1).optional(),
  per_page: z5.number().int().min(1).max(100).default(25).optional(),
  sort: z5.string().optional(),
  order: z5.enum(["asc", "desc"]).default("asc").optional(),
  include_deleted: z5.boolean().default(false).optional()
});

// scaffold/src/entitlements/models/schema.ts
var { Unrestricted: Unrestricted2 } = DataClassification;
var { Persisted: Persisted2, Transient: Transient2 } = SchemaPersistence;
var { Internal: Internal2, External: External2 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PENDING_PLAYBOOK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false
});
var UsagePeriodScopeSchema = z6.enum(["per_month", "per_year", "per_billing_period", "lifetime", "concurrent", "per_instance", "per_second", "per_minute", "per_hour", "per_6_hours", "per_day", "per_week"]).meta(
  { id: "UsagePeriodScope", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var UsageAllocationSchema = z6.enum(["account_pool", "per_instance", "per_user", "per_user_pooled"]).meta(
  { id: "UsageAllocation", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementGrantStatusSchema = z6.enum(ENTITLEMENT_STATUS_VALUES).meta(
  { id: "EntitlementGrantStatus", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementGrantSourceSchema = z6.enum(["rule", "user_context", "override"]).meta(
  { id: "EntitlementGrantSource", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EnforcementModeSchema = z6.enum(["hard_block", "block_with_upsell", "degrade", "allow_overage"]).meta(
  { id: "EnforcementMode", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementGrantSchema = z6.object({
  entitlement_id: z6.string().min(1).meta(Unrestricted2),
  entitlement_handle: z6.string().min(1).meta(Unrestricted2),
  status: EntitlementGrantStatusSchema.meta(Unrestricted2),
  limit: z6.number().optional().meta(Unrestricted2),
  used: z6.number().optional().meta(Unrestricted2),
  allocation: UsageAllocationSchema.optional().meta(Unrestricted2),
  enforcement: EnforcementModeSchema.optional().meta(Unrestricted2),
  /** How this grant was derived. */
  source: EntitlementGrantSourceSchema.optional().meta(Unrestricted2),
  // ── Derivation context (populated when source = 'rule') ──
  /** The plan that activated this rule-derived grant. */
  plan_id: z6.string().optional().meta(Unrestricted2),
  /** The segment that matched for this rule-derived grant. */
  segment_id: z6.string().optional().meta(Unrestricted2),
  /** The seat type that qualified this grant (when allocation is per-seat). */
  seat_type_id: z6.string().optional().meta(Unrestricted2),
  /** The entitlement rule id that produced this grant. */
  rule_id: z6.string().optional().meta(Unrestricted2)
}).meta(
  {
    id: "EntitlementGrant",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2,
    ...DataClassification.Operational
  }
);
var EntitlementGrantSetSchema = z6.object({
  account: z6.record(z6.string(), EntitlementGrantSchema).optional().meta(Unrestricted2),
  instance: z6.record(z6.string(), EntitlementGrantSchema).optional().meta(Unrestricted2),
  user: z6.record(z6.string(), EntitlementGrantSchema).optional().meta(Unrestricted2)
}).meta(
  {
    id: "EntitlementGrantSet",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2,
    ...DataClassification.Operational
  }
);
var RuleVisibilitySchema = z6.enum(["public", "non_public"]).meta(
  { id: "RuleVisibility", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementRuleTargetKindSchema = z6.enum(["plan", "plan_variation", "addon", "addon_variation"]).meta(
  { id: "EntitlementRuleTargetKind", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementRuleTargetSchema = z6.object({
  kind: EntitlementRuleTargetKindSchema.meta(Unrestricted2),
  id: z6.string().min(1).meta(Unrestricted2)
}).meta(
  { id: "EntitlementRuleTarget", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementRulePeriodUnitSchema = z6.enum(["month", "day", "week", "quarter", "year", "billing_period", "hour", "six_hours"]).meta(
  { id: "EntitlementRulePeriodUnit", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z6.string().min(1).meta({ ...Unrestricted2, readOnly: true }),
  name: NameField.meta(Unrestricted2),
  handle: HandleField.refine((handle) => handle !== "all", { message: "The handle all is reserved for the catch-all Access Gate." }).meta(Unrestricted2),
  customer_facing_description: z6.string().max(500).optional().meta(Unrestricted2),
  type: EntitlementTypeSchema.meta(Unrestricted2),
  unit: z6.string().max(100).optional().meta(Unrestricted2),
  period_scope: UsagePeriodScopeSchema.optional().meta(Unrestricted2),
  allocation: UsageAllocationSchema.optional().meta(Unrestricted2),
  tier_definitions: z6.array(z6.object({
    name: z6.string(),
    handle: z6.string(),
    description: z6.string().optional()
  })).optional().meta(Unrestricted2),
  sort_order: z6.number().int().default(0).meta(Unrestricted2),
  metadata: MetadataField.meta(Unrestricted2)
}).meta(
  {
    id: "Entitlement",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": External2,
    ...PLAYBOOK_SDK_FACETS,
    ...namedIdentity()
  }
);
var EntitlementAnchorSchema = makeAnchor("EntitlementAnchor");
var EntitlementRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z6.string().min(1).meta({ ...Unrestricted2, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted2, readOnly: true }),
  entitlement_id: z6.string().min(1).meta(Unrestricted2),
  targets: z6.array(EntitlementRuleTargetSchema).min(1).meta(Unrestricted2),
  // Segment scoping per spec §2.5: array of segment IDs interpreted with
  // intra-dimension OR + cross-dimension AND at evaluation time. The
  // dimensions registry resolves each ID → dimension. Empty array means
  // "match all users" (replaces the legacy 'all' sentinel).
  segment_ids: z6.array(z6.string()).default([]).meta(Unrestricted2),
  visibility: RuleVisibilitySchema.default("public").meta(Unrestricted2),
  // Business objective this rule monetizes for — the analytics `objective`
  // slice, which resolves `rule_handle → objective` through a configuration
  // snapshot (BL-0065 / worksheet G4). A reference by handle to an
  // `objectives[]` entity (D-15; VAL-OBJ-01). Config-only, and deliberately
  // NOT part of the minted identity below: an objective relabel is a
  // behaviour-only edit that coalesces onto the same rule, not a new rule scope.
  // Nullable on the persisted entity so an editor can CLEAR the reference
  // (a PATCH merges, so omission keeps the old value); the portable
  // projection stays optional-only and omits it when unset.
  objective: ObjectiveField.nullable().meta(Unrestricted2),
  // Usage-Limit "measured over" window, rule-level (plan #55). Rate Limit
  // keeps its entitlement-level `period_scope`; this is the per-rule one.
  period_scope: UsagePeriodScopeSchema.optional().meta(Unrestricted2),
  // Optional instance label, surfaced when `period_scope = 'per_instance'` (F-1).
  instance: z6.string().max(100).optional().meta(Unrestricted2),
  // Credits reset cadence ("refills every"): governs only the per-period
  // `allowance_value` refill. `billing_period` resolves at runtime to the
  // customer's Variation billing period; structural guard below. Absent means
  // one-time only — a `one_time_grant` with no recurring refill (plan 147
  // REQ-6; `on_purchase` retired from the enum).
  reset_period: EntitlementRulePeriodUnitSchema.optional().meta(Unrestricted2),
  // Type-specific fields (populated based on entitlement type)
  limit_value: z6.union([z6.number(), z6.literal("unlimited")]).optional().meta(Unrestricted2),
  enforcement: EnforcementModeSchema.optional().meta(Unrestricted2),
  // Usage-warning emitter (plan 138 REQ-13): the percent at which this rule
  // emits a usage-warning crossing event. 10% increments so a placement's
  // `threshold_percent` (same field type) can align with — "should match one
  // of those global values" (placement-studio-ui.md §3.4). Optional; a rule
  // with no warning threshold emits none.
  warning_threshold_percent: ThresholdPercentField.optional().meta(Unrestricted2),
  overage_price_ref: z6.string().optional().meta(Unrestricted2),
  grace_period_hours: z6.number().int().min(0).optional().meta(Unrestricted2),
  tier_value: z6.string().optional().meta(Unrestricted2),
  rate_value: z6.number().optional().meta(Unrestricted2),
  // One-time Grant (ST-3163, ruling Mark 2026-11-16; formerly `initial_grant`):
  // credits granted once, never repeated on a later reset. Input still accepts
  // the old name through `normalizeEntitlementRuleAliases` below; output,
  // export and generated types carry only this name.
  one_time_grant: z6.number().optional().meta(Unrestricted2),
  allowance_value: z6.union([z6.number(), z6.literal("unlimited")]).optional().meta(Unrestricted2),
  rollover_enabled: z6.boolean().optional().meta(Unrestricted2),
  // Ceiling on total balance — refills clipped, add-on top-ups bypass.
  // NOT NULL JSONB at the DB level; JSON-null value means "no ceiling."
  max_balance: z6.union([z6.number(), z6.literal("unlimited")]).nullable().default(null).meta(Unrestricted2),
  seat_type_id: z6.string().optional().meta(Unrestricted2),
  included_count: z6.union([z6.number().int(), z6.literal("unlimited")]).optional().meta(Unrestricted2),
  at_limit_behavior: z6.enum(["hard_cap", "auto_upgrade_at_renewal"]).optional().meta(Unrestricted2),
  stripe_metered_price_id: z6.string().optional().meta(Unrestricted2),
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
  enabled: z6.boolean().optional().meta(Unrestricted2),
  // How this rule partitions usage across the identity hierarchy. Rule-level in
  // the IR (`encode.ts` maps `r.allocation`); may default from the parent
  // entitlement's `allocation` when unset.
  allocation: UsageAllocationSchema.optional().meta(Unrestricted2),
  // Seat ceiling. null = unlimited (plan 72); the 999999 export sentinel maps
  // back to null at the compile boundary.
  max_seats: z6.union([z6.number(), z6.literal("unlimited")]).nullable().optional().meta(Unrestricted2),
  // price_per_unit content-rendering fields (OQ-7: persisted-and-rendered, NOT
  // evaluated — no IR/evaluator branch). `unit` derives from the entitlement;
  // `period` maps onto the existing `period_scope` column.
  amount_cents: z6.number().int().optional().meta(Unrestricted2),
  currency: z6.string().optional().meta(Unrestricted2)
}).meta(
  {
    id: "EntitlementRule",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": Internal2,
    ...PLAYBOOK_SDK_FACETS,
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
var EntitlementRuleWarningCodeSchema = z6.enum(["one_time_period_mismatch"]).meta(
  { id: "EntitlementRuleWarningCode", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementRuleWarningSchema = z6.object({
  code: EntitlementRuleWarningCodeSchema.meta(Unrestricted2),
  message: z6.string().min(1).meta(Unrestricted2),
  /** Optional dotted field path the warning relates to (e.g. `['targets']`). */
  path: z6.array(z6.union([z6.string(), z6.number().int()])).optional().meta(Unrestricted2)
}).meta(
  { id: "EntitlementRuleWarning", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementRuleWriteResponseSchema = EntitlementRuleSchema.extend({
  warnings: z6.array(EntitlementRuleWarningSchema).optional().meta(Unrestricted2)
}).meta(
  {
    id: "EntitlementRuleWriteResponse",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var EntitlementRuleVariantSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted2, readOnly: true }),
  rule_id: z6.string().min(1).meta(Unrestricted2),
  experiment_id: z6.string().min(1).meta(Unrestricted2),
  variant_name: z6.string().min(1).max(200).meta(Unrestricted2),
  is_control: z6.boolean().default(false).meta(Unrestricted2),
  override_fields: z6.record(z6.string(), z6.unknown()).default({}).meta(Unrestricted2)
}).meta(
  {
    id: "EntitlementRuleVariant",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": Internal2,
    ...PENDING_PLAYBOOK_FACETS,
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
      requestParams: { path: z6.object({ entitlementId: z6.string() }) },
      summary: "Get entitlement",
      tags: ["entitlements"],
      responses: { "200": { description: "Entitlement detail", content: { "application/json": { schema: EntitlementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateEntitlement",
      requestParams: { path: z6.object({ entitlementId: z6.string() }) },
      summary: "Update entitlement",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: EntitlementWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: EntitlementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteEntitlement",
      requestParams: { path: z6.object({ entitlementId: z6.string() }) },
      summary: "Delete entitlement",
      tags: ["entitlements"],
      responses: { "204": { description: "Deleted" }, default: { description: "Error", content: { "application/json": { schema: ErrorEnvelope } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "delete" } }
    })
  },
  "/api/entitlements/{entitlementId}/rules": {
    get: operation({
      operationId: "listEntitlementRules",
      requestParams: { path: z6.object({ entitlementId: z6.string() }), query: ListQueryParamsSchema },
      summary: "List rules for entitlement",
      tags: ["entitlements"],
      responses: { "200": { description: "Rule list", content: { "application/json": { schema: ListEnvelope(EntitlementRuleSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createEntitlementRule",
      requestParams: { path: z6.object({ entitlementId: z6.string() }) },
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
      requestParams: { path: z6.object({ ruleId: z6.string() }) },
      summary: "Update entitlement rule",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: EntitlementRuleWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: EntitlementRuleWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteEntitlementRule",
      requestParams: { path: z6.object({ ruleId: z6.string() }) },
      summary: "Delete entitlement rule",
      tags: ["entitlements"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "delete" } }
    })
  },
  "/api/entitlement-rules/{ruleId}/duplicate": {
    post: operation({
      operationId: "duplicateEntitlementRule",
      requestParams: { path: z6.object({ ruleId: z6.string() }) },
      summary: "Duplicate entitlement rule",
      tags: ["entitlements"],
      responses: { "201": { description: "Duplicated", content: { "application/json": { schema: EntitlementRuleWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "duplicate" } }
    })
  },
  "/api/entitlement-rules/{ruleId}/variants": {
    get: operation({
      operationId: "listEntitlementRuleVariants",
      requestParams: { path: z6.object({ ruleId: z6.string() }), query: ListQueryParamsSchema },
      summary: "List A/B variants for rule",
      tags: ["entitlements"],
      responses: { "200": { description: "Variant list", content: { "application/json": { schema: ListEnvelope(EntitlementRuleVariantSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rule-variants", persistence: { table: "entitlementRuleVariants", mode: "list" } }
    }),
    post: operation({
      operationId: "createEntitlementRuleVariant",
      requestParams: { path: z6.object({ ruleId: z6.string() }) },
      summary: "Create rule A/B variant",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(EntitlementRuleVariantSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: EntitlementRuleVariantSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rule-variants", persistence: { table: "entitlementRuleVariants", mode: "create" } }
    })
  }
};

// scaffold/src/trials/models/schema.ts
import { z as z8 } from "zod";

// scaffold/src/core/storage-scope.ts
import { z as z7 } from "zod";
var storageOnly = { ...DataClassification.Operational, ...ServerOnly, readOnly: true };
var StoredEnvironmentIdField = z7.string().min(1).max(255).default("production").meta(storageOnly);
var BillingScopeKeyField = z7.string().regex(/^(production|env1:[0-9a-f]{64})$/).default("production").meta(storageOnly);

// scaffold/src/trials/models/schema.ts
var { Unrestricted: Unrestricted3 } = DataClassification;
var { Persisted: Persisted3, Transient: Transient3 } = SchemaPersistence;
var { Internal: Internal3 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS2 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PENDING_PLAYBOOK_SDK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: true
});
var TrialStatusSchema = z8.enum(["not_started", "active", "expired", "converted", "cancelled"]).meta(
  { id: "TrialStatus", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": Internal3 }
);
var TrialLimitTypeSchema = z8.enum(["time", "usage"]).meta(
  { id: "TrialLimitType", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": Internal3 }
);
var FreeTrialRuleCoreFieldsSchema = z8.object({
  name: NameField.meta(Unrestricted3),
  handle: HandleField.meta(Unrestricted3),
  // plan_id null = "All plans" — see plans-entitlements-studio-ui.md §2.4.1.
  plan_id: z8.string().nullable().optional().meta(Unrestricted3),
  segment_id: z8.string().nullable().optional().meta(Unrestricted3),
  // Defaults to 'time' so every pre-existing rule keeps its current
  // duration-based semantics. Set to 'usage' to scope the trial by
  // consumption of `usage_entitlement_handle` up to
  // `usage_limit_value`; the time fields below are then ignored.
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted3),
  // Time-based: rule is skipped at runtime when null/blank. The
  // Default Trial Length global was removed (no fallback exists).
  duration_days: z8.number().int().min(1).max(365).nullable().optional().meta(Unrestricted3),
  grace_period_days: z8.number().int().min(0).default(0).meta(Unrestricted3),
  // Usage-based: the entitlement whose consumption gates the trial,
  // and the cap. Both required when `trial_limit_type === 'usage'`;
  // otherwise ignored. Cross-field validation is done at the API
  // boundary (web app's POST handler) rather than here so partial
  // drafts stay round-trippable.
  usage_entitlement_handle: z8.string().min(1).optional().meta(Unrestricted3),
  usage_limit_value: z8.number().int().min(1).optional().meta(Unrestricted3),
  require_payment_method: z8.boolean().default(false).meta(Unrestricted3),
  auto_convert: z8.boolean().default(true).meta(Unrestricted3),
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
  convert_to_plan_id: z8.string().optional().meta(Unrestricted3),
  fallback_plan_id: z8.string().optional().meta(Unrestricted3),
  limit_per_customer: z8.number().int().min(1).default(1).meta(Unrestricted3),
  is_active: z8.boolean().default(true).meta(Unrestricted3),
  metadata: MetadataField.meta(Unrestricted3)
});
var FreeTrialRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z8.string().min(1).meta({ ...Unrestricted3, readOnly: true })
}).merge(FreeTrialRuleCoreFieldsSchema).meta(
  { id: "FreeTrialRule", "x-revturbine-schema-persistence": Persisted3, "x-revturbine-schema-exposure": Internal3, ...PLAYBOOK_SDK_FACETS2, ...namedIdentity() }
);
var FreeTrialRuleAnchorSchema = makeAnchor("FreeTrialRuleAnchor");
var ReverseTrialStartPolicySchema = z8.enum(["signup", "first_premium_access", "manual"]).meta(
  { id: "ReverseTrialStartPolicy", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": Internal3 }
);
var ReverseTrialRuleCoreFieldsSchema = z8.object({
  name: NameField.meta(Unrestricted3),
  handle: HandleField.meta(Unrestricted3),
  premium_plan_id: z8.string().min(1).meta(Unrestricted3),
  fallback_plan_id: z8.string().min(1).meta(Unrestricted3),
  segment_id: z8.string().nullable().optional().meta(Unrestricted3),
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted3),
  duration_days: z8.number().int().min(1).max(365).nullable().optional().meta(Unrestricted3),
  usage_entitlement_handle: z8.string().min(1).optional().meta(Unrestricted3),
  usage_limit_value: z8.number().int().min(1).optional().meta(Unrestricted3),
  start_policy: ReverseTrialStartPolicySchema.default("signup").meta(Unrestricted3),
  show_upgrade_prompt_at_day: z8.number().int().min(0).optional().meta(Unrestricted3),
  entitlements_during_trial: z8.array(z8.string()).default([]).meta(Unrestricted3),
  is_active: z8.boolean().default(true).meta(Unrestricted3),
  metadata: MetadataField.meta(Unrestricted3)
});
var ReverseTrialRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z8.string().min(1).meta({ ...Unrestricted3, readOnly: true })
}).merge(ReverseTrialRuleCoreFieldsSchema).meta(
  { id: "ReverseTrialRule", "x-revturbine-schema-persistence": Persisted3, "x-revturbine-schema-exposure": Internal3, ...PLAYBOOK_SDK_FACETS2, ...namedIdentity() }
);
var ReverseTrialRuleAnchorSchema = makeAnchor("ReverseTrialRuleAnchor");
var TrialLimitPolicySchema = z8.enum(["1_per_lifetime", "1_per_plan", "1_per_year", "unlimited"]).meta(
  { id: "TrialLimitPolicy", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": Internal3 }
);
var TrialEligibilityScopeSchema = z8.enum(["per_customer", "per_email_domain"]).meta(
  { id: "TrialEligibilityScope", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": Internal3 }
);
var FreeTrialSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  trial_limit_policy: TrialLimitPolicySchema.default("1_per_lifetime").meta(Unrestricted3),
  eligibility_scope: TrialEligibilityScopeSchema.default("per_customer").meta(Unrestricted3)
}).meta(
  { id: "FreeTrialSettings", "x-revturbine-schema-persistence": Persisted3, "x-revturbine-schema-exposure": Internal3, ...PENDING_PLAYBOOK_SDK_FACETS }
);
var ReverseTrialSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  trial_limit_policy: TrialLimitPolicySchema.default("1_per_lifetime").meta(Unrestricted3),
  eligibility_scope: TrialEligibilityScopeSchema.default("per_customer").meta(Unrestricted3)
}).meta(
  { id: "ReverseTrialSettings", "x-revturbine-schema-persistence": Persisted3, "x-revturbine-schema-exposure": Internal3, ...PENDING_PLAYBOOK_SDK_FACETS }
);
var TrialInstanceSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  environment_id: StoredEnvironmentIdField,
  customer_id: z8.string().min(1).meta(Unrestricted3),
  rule_id: z8.string().min(1).meta(Unrestricted3),
  rule_type: z8.enum(["free_trial", "reverse_trial"]).meta(Unrestricted3),
  plan_id: z8.string().min(1).meta(Unrestricted3),
  status: TrialStatusSchema.default("active").meta(Unrestricted3),
  started_at: z8.string().datetime().meta({ ...Unrestricted3, readOnly: true }),
  /**
   * Time-based expiry. Required for time-based trials; null for
   * pure usage-based trials (which expire when consumption crosses
   * `usage_limit_value` regardless of clock time).
   */
  expires_at: z8.string().datetime().nullable().optional().meta(Unrestricted3),
  /**
   * Snapshot of the rule's `trial_limit_type` at the moment the
   * instance was created. Persisted so subsequent changes to the
   * rule's mode don't retroactively alter the user's trial
   * semantics. Defaults to 'time' for backward compatibility with
   * pre-existing instances.
   */
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted3),
  /**
   * Snapshot of the rule's `usage_entitlement_handle` for
   * usage-based trials. Server queries the user's current
   * consumption of this entitlement to derive
   * `UserTrialStatus.usage_consumed` at read time.
   */
  usage_entitlement_handle: z8.string().min(1).optional().meta(Unrestricted3),
  /**
   * Snapshot of the rule's `usage_limit_value`. Persisted so
   * mid-trial limit changes on the rule don't shrink/expand a
   * user's in-flight trial.
   */
  usage_limit_value: z8.number().int().min(1).optional().meta(Unrestricted3),
  converted_at: NullableDatetimeField.meta(Unrestricted3),
  cancelled_at: NullableDatetimeField.meta(Unrestricted3),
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
  trial_episode_id: z8.string().min(1).nullable().optional().meta(Unrestricted3),
  /**
   * The Stripe subscription this episode belongs to — the binding
   * that lets a Stripe fact resolve one episode without guessing
   * (BL-0245 carried this in `metadata.stripe_subscription_id`).
   * Nullable because a trial need not originate from Stripe at all.
   */
  stripe_subscription_id: z8.string().min(1).nullable().optional().meta(Unrestricted3),
  /**
   * The EVIDENCED end of the episode: the moment a provider fact
   * said the trial actually stopped. Distinct from `expires_at`,
   * which is the SCHEDULED end and must stay distinguishable
   * (plan 276 R-1 — no clock authority; an elapsed `expires_at`
   * with no fact behind it is not an end). Null until a fact
   * proves one.
   */
  actual_end_at: NullableDatetimeField.meta(Unrestricted3),
  metadata: MetadataField.meta(Unrestricted3)
}).meta(
  { id: "TrialInstance", "x-revturbine-schema-persistence": Persisted3, "x-revturbine-schema-exposure": Internal3 }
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
      requestParams: { path: z8.object({ ruleId: z8.string() }) },
      summary: "Get free trial rule",
      tags: ["trials"],
      responses: { "200": { description: "Free trial rule", content: { "application/json": { schema: FreeTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateFreeTrialRule",
      requestParams: { path: z8.object({ ruleId: z8.string() }) },
      summary: "Update free trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: FreeTrialRuleSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: FreeTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteFreeTrialRule",
      requestParams: { path: z8.object({ ruleId: z8.string() }) },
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
      requestParams: { path: z8.object({ ruleId: z8.string() }) },
      summary: "Get reverse trial rule",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial rule", content: { "application/json": { schema: ReverseTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateReverseTrialRule",
      requestParams: { path: z8.object({ ruleId: z8.string() }) },
      summary: "Update reverse trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: ReverseTrialRuleSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: ReverseTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteReverseTrialRule",
      requestParams: { path: z8.object({ ruleId: z8.string() }) },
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
      requestParams: { path: z8.object({ settingsId: z8.string() }) },
      summary: "Get free trial settings",
      tags: ["trials"],
      responses: { "200": { description: "Free trial settings", content: { "application/json": { schema: FreeTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "free-trial-settings", persistence: { table: "freeTrialSettings", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateFreeTrialSettings",
      requestParams: { path: z8.object({ settingsId: z8.string() }) },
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
      requestParams: { path: z8.object({ settingsId: z8.string() }) },
      summary: "Get reverse trial settings",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial settings", content: { "application/json": { schema: ReverseTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-settings", persistence: { table: "reverseTrialSettings", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateReverseTrialSettings",
      requestParams: { path: z8.object({ settingsId: z8.string() }) },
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
      requestParams: { path: z8.object({ instanceId: z8.string() }) },
      summary: "Get trial instance",
      tags: ["trials"],
      responses: { "200": { description: "Trial instance", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "get" } }
    })
  },
  "/api/trials/instances/{instanceId}/cancel": {
    post: operation({
      operationId: "cancelTrialInstance",
      requestParams: { path: z8.object({ instanceId: z8.string() }) },
      summary: "Cancel an active trial",
      tags: ["trials"],
      responses: { "200": { description: "Cancelled", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "update" } }
    })
  },
  "/api/trials/instances/{instanceId}/convert": {
    post: operation({
      operationId: "convertTrialInstance",
      requestParams: { path: z8.object({ instanceId: z8.string() }) },
      summary: "Convert trial to paid subscription",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: z8.object({ plan_id: z8.string().optional() }) } } },
      responses: { "200": { description: "Converted", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "update" } }
    })
  }
};

// scaffold/src/plans/models/schema.ts
import { z as z9 } from "zod";
var { Unrestricted: Unrestricted4, Financial } = DataClassification;
var { Persisted: Persisted4, Transient: Transient4 } = SchemaPersistence;
var { External: External3 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS3 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PLAYBOOK_AUTHORING_FACETS = schemaFacets(SchemaContext.Playbook, { sdkInput: false });
var BILLING_FACETS = schemaFacets(SchemaContext.Billing, { sdkInput: false });
var PlanVisibilitySchema = z9.enum(["public", "unlisted", "legacy"]).meta(
  {
    id: "PlanVisibility",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External3
  }
);
var PricingModelSchema = z9.enum(["flat", "per_unit", "tiered", "metered"]).meta(
  {
    id: "PricingModel",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External3
  }
);
var PriceSourceSchema = z9.enum(["stripe", "static", "clerk"]).meta(
  {
    id: "PriceSource",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External3
  }
);
function isValidClerkPlanVariation(value) {
  return value.price_source !== "clerk" || !value.stripe_price_id && (value.billing_period === "monthly" || value.billing_period === "annual");
}
var PlanSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z9.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  name: NameField.meta(Unrestricted4),
  handle: HandleField.meta(Unrestricted4),
  tier_position: z9.number().int().min(0).default(0).meta(Unrestricted4),
  sort_order: z9.number().int().default(0).meta(Unrestricted4),
  // Plan-level visibility default (plan 91 Part B). Distinct from the
  // per-variation `PlanVariationSchema.visibility`: a free/custom tier with no
  // priced variation can still be unlisted/legacy. Persisted so it round-trips
  // (plan 146 found it was declared on the portable config but had no column).
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted4),
  metadata: MetadataField.meta(Unrestricted4)
}).meta(
  {
    id: "Plan",
    "x-revturbine-schema-persistence": Persisted4,
    "x-revturbine-schema-exposure": External3,
    ...PLAYBOOK_SDK_FACETS3,
    ...namedIdentity()
  }
);
var PlanAnchorSchema = makeAnchor("PlanAnchor");
var PlanVariationSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z9.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted4, readOnly: true }),
  plan_id: z9.string().min(1).meta(Unrestricted4),
  billing_period: z9.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted4),
  segment_id: z9.string().nullable().default(null).meta(Unrestricted4),
  price_amount: z9.number().min(0).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted4),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted4),
  // Soft reference → StripePrice.stripe_price_id (the backend Stripe-price mirror).
  // No DB foreign key: stripe_price_id lives on the append-only version tables and
  // a hard FK would block plan-122 price-deletion sync (plan 118 FK decision, devkit #472).
  stripe_price_id: z9.string().optional().meta(Unrestricted4),
  price_source: PriceSourceSchema.default("static").meta(Unrestricted4)
}).refine(isValidClerkPlanVariation, { message: "Clerk variations require monthly or annual billing and no Stripe price ID.", path: ["price_source"] }).meta(
  {
    id: "PlanVariation",
    "x-revturbine-schema-persistence": Persisted4,
    "x-revturbine-schema-exposure": External3,
    ...BILLING_FACETS,
    ...mintedIdentity()
  }
);
var PlanVariationAnchorSchema = makeAnchor("PlanVariationAnchor");
var AddOnSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z9.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  name: NameField.meta(Unrestricted4),
  handle: HandleField.meta(Unrestricted4),
  sort_order: z9.number().int().default(0).meta(Unrestricted4),
  // Add-on visibility default — same rationale as PlanSchema (plan 91 Part B);
  // metadata, not price, so it lives on the add-on independent of variations.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted4),
  metadata: MetadataField.meta(Unrestricted4)
}).meta(
  {
    id: "AddOn",
    "x-revturbine-schema-persistence": Persisted4,
    "x-revturbine-schema-exposure": External3,
    ...PLAYBOOK_AUTHORING_FACETS,
    ...namedIdentity()
  }
);
var AddOnAnchorSchema = makeAnchor("AddOnAnchor");
var AddOnVariationSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z9.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted4, readOnly: true }),
  addon_id: z9.string().min(1).meta(Unrestricted4),
  // 'one_time' is first-class — Stripe one-time Prices (credit packs,
  // expansion packages) bind here without coercion to 'custom'.
  billing_period: z9.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted4),
  segment_id: z9.string().nullable().default(null).meta(Unrestricted4),
  price_amount: z9.number().min(0).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted4),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted4),
  // Soft reference → StripePrice.stripe_price_id (the backend Stripe-price mirror).
  // No DB foreign key: stripe_price_id lives on the append-only version tables and
  // a hard FK would block plan-122 price-deletion sync (plan 118 FK decision, devkit #472).
  stripe_price_id: z9.string().optional().meta(Unrestricted4),
  price_source: PriceSourceSchema.exclude(["clerk"]).default("static").meta(Unrestricted4)
}).meta(
  {
    id: "AddOnVariation",
    "x-revturbine-schema-persistence": Persisted4,
    "x-revturbine-schema-exposure": External3,
    ...BILLING_FACETS,
    ...mintedIdentity()
  }
);
var AddOnVariationAnchorSchema = makeAnchor("AddOnVariationAnchor");
var StripePriceBillingPeriodSchema = z9.enum(["monthly", "annual", "one_time", "custom"]).meta({
  id: "StripePriceBillingPeriod",
  "x-revturbine-schema-persistence": Transient4,
  "x-revturbine-schema-exposure": External3
});
var StripePriceSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  stripe_price_id: z9.string().min(1).meta(Unrestricted4),
  stripe_product_id: z9.string().min(1).meta(Unrestricted4),
  billing_period: StripePriceBillingPeriodSchema.meta(Unrestricted4),
  unit_amount_cents: z9.number().int().min(0).nullable().default(null).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted4),
  nickname: z9.string().nullable().default(null).meta(Unrestricted4),
  // Placeholder/seed price (demo or pre-integration tenants) vs a real
  // Stripe-synced mirror row. Migration backfills existing seed rows to true.
  is_mock: z9.boolean().default(false).meta(Unrestricted4),
  // Timestamp of the last successful sync from Stripe; null for rows that were
  // never sourced from a real Stripe Price (seeds/mocks).
  last_updated_from_stripe: NullableDatetimeField.meta(Unrestricted4)
}).meta({
  id: "StripePrice",
  "x-revturbine-schema-persistence": Persisted4,
  "x-revturbine-schema-exposure": External3,
  ...BILLING_FACETS
});
var PlanWriteSchema = toWritableSchema(PlanSchema);
var PlanVariationWriteSchema = toWritableSchema(PlanVariationSchema);
var AddOnWriteSchema = toWritableSchema(AddOnSchema);
var AddOnVariationWriteSchema = toWritableSchema(AddOnVariationSchema);
var StripePriceWriteSchema = toWritableSchema(StripePriceSchema);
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
      requestParams: { path: z9.object({ planId: z9.string() }) },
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
      requestParams: { path: z9.object({ planId: z9.string() }) },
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
      requestParams: { path: z9.object({ planId: z9.string() }) },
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
      requestBody: { required: true, content: { "application/json": { schema: z9.object({ ids: z9.array(z9.string()) }) } } },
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
      requestParams: { path: z9.object({ planId: z9.string() }), query: ListQueryParamsSchema },
      summary: "List plan variations",
      tags: ["plans"],
      responses: { "200": { description: "Plan variations", content: { "application/json": { schema: ListEnvelope(PlanVariationSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPlanVariation",
      requestParams: { path: z9.object({ planId: z9.string() }) },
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
      requestParams: { path: z9.object({ variationId: z9.string() }) },
      summary: "Get plan variation by ID",
      tags: ["plans"],
      responses: { "200": { description: "Plan variation detail", content: { "application/json": { schema: PlanVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updatePlanVariation",
      requestParams: { path: z9.object({ variationId: z9.string() }) },
      summary: "Update plan variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: PlanVariationWriteSchema } } },
      responses: { "200": { description: "Updated plan variation", content: { "application/json": { schema: PlanVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlanVariation",
      requestParams: { path: z9.object({ variationId: z9.string() }) },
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
      requestParams: { path: z9.object({ addonId: z9.string() }) },
      summary: "Get add-on by ID",
      tags: ["plans"],
      responses: { "200": { description: "Add-on detail", content: { "application/json": { schema: AddOnSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateAddOn",
      requestParams: { path: z9.object({ addonId: z9.string() }) },
      summary: "Update add-on",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: AddOnWriteSchema } } },
      responses: { "200": { description: "Updated add-on", content: { "application/json": { schema: AddOnSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteAddOn",
      requestParams: { path: z9.object({ addonId: z9.string() }) },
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
      requestParams: { path: z9.object({ addonId: z9.string() }), query: ListQueryParamsSchema },
      summary: "List add-on variations",
      tags: ["plans"],
      responses: { "200": { description: "Add-on variations", content: { "application/json": { schema: ListEnvelope(AddOnVariationSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createAddOnVariation",
      requestParams: { path: z9.object({ addonId: z9.string() }) },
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
      requestParams: { path: z9.object({ variationId: z9.string() }) },
      summary: "Get add-on variation by ID",
      tags: ["plans"],
      responses: { "200": { description: "Add-on variation detail", content: { "application/json": { schema: AddOnVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateAddOnVariation",
      requestParams: { path: z9.object({ variationId: z9.string() }) },
      summary: "Update add-on variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: AddOnVariationWriteSchema } } },
      responses: { "200": { description: "Updated variation", content: { "application/json": { schema: AddOnVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteAddOnVariation",
      requestParams: { path: z9.object({ variationId: z9.string() }) },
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
      requestParams: { path: z9.object({ id: z9.string() }) },
      summary: "Get Stripe price by ID",
      tags: ["plans"],
      responses: { "200": { description: "Stripe price detail", content: { "application/json": { schema: StripePriceSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateStripePrice",
      requestParams: { path: z9.object({ id: z9.string() }) },
      summary: "Update Stripe price",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: StripePriceWriteSchema } } },
      responses: { "200": { description: "Updated Stripe price", content: { "application/json": { schema: StripePriceSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteStripePrice",
      requestParams: { path: z9.object({ id: z9.string() }) },
      summary: "Delete Stripe price",
      tags: ["plans"],
      responses: { "204": { description: "Stripe price deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "delete" } }
    })
  }
};

// scaffold/src/config/models/schema.ts
var { Unrestricted: Unrestricted5 } = DataClassification;
var { Persisted: Persisted5, Transient: Transient5 } = SchemaPersistence;
var { Internal: Internal4, External: External4 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS4 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PLAYBOOK_AUTHORING_FACETS2 = schemaFacets(SchemaContext.Playbook, { sdkInput: false });
var PENDING_PLAYBOOK_FACETS2 = schemaFacets(SchemaContext.Playbook, {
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
  anchor_id: z10.string().min(1).meta({ ...Unrestricted5, readOnly: true }),
  name: NameField.meta(Unrestricted5),
  handle: HandleField.meta(Unrestricted5),
  description: DescriptionField.meta(Unrestricted5),
  is_default: z10.boolean().default(false).meta(Unrestricted5),
  /**
   * Buyer Role (plans-entitlements-studio-ui.md §2.6.1): whether a user
   * holding this seat type can purchase, upgrade or manage billing. Drives
   * the built-in Buyer Role segment dimension (plan 279): a user's resolved
   * seat type delivers `buyer_role = buyer` when this is true and
   * `non_buyer` when false. Authored with the seat-based entitlement as
   * Playbook configuration (D-36); never a per-user value.
   */
  is_buyer: z10.boolean().default(false).meta(Unrestricted5),
  entitlement_ids: z10.array(z10.string()).default([]).meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
}).meta(
  { id: "SeatType", "x-revturbine-schema-persistence": Persisted5, "x-revturbine-schema-exposure": Internal4, ...PENDING_PLAYBOOK_FACETS2, ...namedIdentity() }
);
var SeatTypeAnchorSchema = makeAnchor("SeatTypeAnchor");
var PersonalizationTokenSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z10.string().min(1).meta({ ...Unrestricted5, readOnly: true }),
  handle: HandleField.meta(Unrestricted5),
  label: z10.string().min(1).meta(Unrestricted5),
  description: z10.string().nullable().default(null).meta(Unrestricted5),
  category: z10.enum(["user", "plan", "usage", "trial", "billing", "promotion", "custom"]).meta(Unrestricted5),
  data_source: z10.string().nullable().default(null).meta(Unrestricted5),
  example_value: z10.string().nullable().default(null).meta(Unrestricted5),
  value_map: z10.record(z10.string(), z10.string()).default({}).meta(Unrestricted5),
  format: z10.enum(["string", "number", "currency", "percentage", "date"]).nullable().default(null).meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
}).meta(
  { id: "PersonalizationToken", "x-revturbine-schema-persistence": Persisted5, "x-revturbine-schema-exposure": Internal4, ...PENDING_PLAYBOOK_FACETS2, ...namedIdentity() }
);
var PersonalizationTokenAnchorSchema = makeAnchor("PersonalizationTokenAnchor");
var ObjectiveSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z10.string().min(1).meta({ ...Unrestricted5, readOnly: true }),
  handle: HandleField.meta(Unrestricted5),
  name: NameField.meta(Unrestricted5),
  description: DescriptionField.meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
}).meta(
  { id: "Objective", "x-revturbine-schema-persistence": Persisted5, "x-revturbine-schema-exposure": Internal4, ...PLAYBOOK_AUTHORING_FACETS2, ...namedIdentity() }
);
var ObjectiveAnchorSchema = makeAnchor("ObjectiveAnchor");
var OnboardingStateSchema = z10.enum(["not_started", "started", "details_submitted", "charges_enabled", "activated", "deauthorized"]).meta({ id: "OnboardingState", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 });
var StripeIntegrationConfigSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted5, readOnly: true }),
  stripe_account_id: z10.string().min(1).meta(Unrestricted5),
  live_mode: z10.boolean().default(false).meta(Unrestricted5),
  /** Funnel state for the Connect onboarding pipeline. */
  onboarding_state: OnboardingStateSchema.default("not_started").meta({ ...Unrestricted5, readOnly: true }),
  /** Connect onboarding status — tracks whether hosted onboarding is complete. */
  onboarding_complete: z10.boolean().default(false).meta({ ...Unrestricted5, readOnly: true }),
  /** Whether the connected account can process charges (read from Stripe). */
  charges_enabled: z10.boolean().default(false).meta({ ...Unrestricted5, readOnly: true }),
  /** Whether the connected account has details submitted (read from Stripe). */
  details_submitted: z10.boolean().default(false).meta({ ...Unrestricted5, readOnly: true }),
  /** Whether the connected account can receive payouts (read from Stripe). */
  payouts_enabled: z10.boolean().default(false).meta({ ...Unrestricted5, readOnly: true }),
  webhook_secret_set: z10.boolean().default(false).meta({ ...Unrestricted5, readOnly: true }),
  sync_products: z10.boolean().default(true).meta(Unrestricted5),
  sync_prices: z10.boolean().default(true).meta(Unrestricted5),
  sync_subscriptions: z10.boolean().default(true).meta(Unrestricted5),
  sync_invoices: z10.boolean().default(false).meta(Unrestricted5),
  default_currency: z10.string().length(3).default("USD").meta(Unrestricted5),
  tax_behavior: z10.enum(["inclusive", "exclusive", "unspecified"]).default("unspecified").meta(Unrestricted5),
  /** ISO timestamp of the last successful full data sync from Stripe. */
  last_sync_at: z10.string().optional().meta({ ...Unrestricted5, readOnly: true }),
  metadata: MetadataField.meta(Unrestricted5)
}).meta(
  { id: "StripeIntegrationConfig", "x-revturbine-schema-persistence": Persisted5, "x-revturbine-schema-exposure": Internal4, ...BILLING_FACETS2, ...mintedIdentity() }
);
var BrandingConfigSchema = z10.object({
  theme: z10.record(z10.string(), z10.unknown()).optional().meta(Unrestricted5),
  workspace_name: z10.string().optional().meta(Unrestricted5),
  logo_url: z10.string().optional().meta(Unrestricted5),
  support_email: z10.string().optional().meta(Unrestricted5)
}).meta(
  {
    id: "BrandingConfig",
    "x-revturbine-schema-persistence": Transient5,
    "x-revturbine-schema-exposure": External4,
    ...BRANDING_FACETS
  }
);
var MeteringConfigSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted5, readOnly: true }),
  entitlement_id: z10.string().min(1).meta(Unrestricted5),
  meter_key: z10.string().min(1).max(100).meta(Unrestricted5),
  aggregation_type: z10.enum(["sum", "count", "max", "last_value"]).default("sum").meta(Unrestricted5),
  reset_period: z10.enum(["none", "daily", "weekly", "monthly", "yearly"]).default("monthly").meta(Unrestricted5),
  stripe_meter_id: z10.string().nullable().default(null).meta(Unrestricted5),
  is_active: z10.boolean().default(true).meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
}).meta(
  { id: "MeteringConfig", "x-revturbine-schema-persistence": Persisted5, "x-revturbine-schema-exposure": Internal4, ...METERING_FACETS, ...mintedIdentity() }
);
var EnforcementActionSchema = z10.enum(["block", "warn", "downgrade", "throttle", "notify_admin", "custom"]).meta(
  { id: "EnforcementAction", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var UsageEnforcementSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z10.string().min(1).meta({ ...Unrestricted5, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted5, readOnly: true }),
  entitlement_id: z10.string().min(1).meta(Unrestricted5),
  soft_limit_percent: z10.number().min(0).max(100).default(80).meta(Unrestricted5),
  hard_limit_percent: z10.number().min(0).max(100).default(100).meta(Unrestricted5),
  soft_limit_action: EnforcementActionSchema.default("warn").meta(Unrestricted5),
  hard_limit_action: EnforcementActionSchema.default("block").meta(Unrestricted5),
  grace_period_hours: z10.number().int().min(0).default(0).meta(Unrestricted5),
  notification_channels: z10.array(z10.enum(["email", "in_app", "webhook"])).default(["in_app"]).meta(Unrestricted5),
  is_active: z10.boolean().default(true).meta(Unrestricted5)
}).meta(
  { id: "UsageEnforcementSettings", "x-revturbine-schema-persistence": Persisted5, "x-revturbine-schema-exposure": Internal4, ...PENDING_PLAYBOOK_SDK_FACETS2, ...mintedIdentity() }
);
var UsageEnforcementSettingsAnchorSchema = makeAnchor("UsageEnforcementSettingsAnchor");
var PlacementSettingsCapRuleGroupItemSchema = z10.object({
  kind: z10.enum(["template", "slot"]).meta(Unrestricted5),
  id: z10.string().min(1).meta(Unrestricted5),
  label: z10.string().min(1).optional().meta(Unrestricted5)
}).meta(
  { id: "PlacementSettingsCapRuleGroupItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var PlacementSettingsCapRuleSchema = z10.object({
  id: z10.string().min(1).meta(Unrestricted5),
  group: z10.array(PlacementSettingsCapRuleGroupItemSchema).min(1).meta(Unrestricted5),
  cap: z10.object({
    count: z10.number().int().min(1).meta(Unrestricted5),
    period: z10.enum(["session", "day", "week", "month"]).meta(Unrestricted5)
  }).meta(Unrestricted5)
}).meta(
  { id: "PlacementSettingsCapRule", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var PlacementTestModeSchema = z10.enum(["off", "test_users", "all_traffic"]).meta(
  { id: "PlacementTestMode", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var PlacementSettingsCapStateSchema = z10.object({
  capRules: z10.array(PlacementSettingsCapRuleSchema).default([]).meta(Unrestricted5),
  sessionCooldownMinutes: z10.number().int().min(0).default(30).meta(Unrestricted5),
  // Tenant-level default remind-me-later (defer) window, in minutes. A
  // per-payload `remind_later_minutes` overrides it when set (plan 167 REQ-6,
  // Q-3). Rides in this global_frequency_cap jsonb wrapper — no column/`.fbs`.
  remindLaterMinutes: z10.number().int().min(0).default(60).meta(Unrestricted5),
  testMode: PlacementTestModeSchema.default("off").meta(Unrestricted5)
}).meta(
  { id: "PlacementSettingsCapState", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var PlacementSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z10.string().min(1).meta({ ...Unrestricted5, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted5, readOnly: true }),
  global_frequency_cap: PlacementSettingsCapStateSchema.nullable().default(null).meta(Unrestricted5),
  // Legacy companion column kept for migration continuity. The new
  // wrapper-object encoding above carries period information per
  // cap rule; this column is always null in v0.1.20+ writes.
  global_frequency_cap_period: z10.enum(["hour", "day", "week", "month", "session"]).nullable().default(null).meta(Unrestricted5),
  suppress_for_paid: z10.boolean().default(false).meta(Unrestricted5),
  suppress_for_trial: z10.boolean().default(false).meta(Unrestricted5),
  // `default_dismiss_cooldown_hours` removed (plan 167 Q-2): the dismiss
  // cooldown is defined per-payload in days (`cooldown_after_dismiss_days`).
  allow_stacking: z10.boolean().default(false).meta(Unrestricted5),
  priority_collision_strategy: z10.enum(["highest_priority", "most_recent", "random"]).default("highest_priority").meta(Unrestricted5)
}).meta(
  { id: "PlacementSettings", "x-revturbine-schema-persistence": Persisted5, "x-revturbine-schema-exposure": Internal4, ...PENDING_PLAYBOOK_SDK_FACETS2, ...mintedIdentity() }
);
var PlacementSettingsAnchorSchema = makeAnchor("PlacementSettingsAnchor");
var SegmentModeSchema = z10.enum(SEGMENT_MODES).meta(
  { id: "SegmentMode", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigSegmentsItemPredicatesItemSchema = z10.object({
  field: z10.string().min(1).meta(Unrestricted5),
  operator: z10.enum(["eq", "neq", "gt", "lt", "gte", "lte", "contains", "in"]).meta(Unrestricted5),
  value: z10.string().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigSegmentsItemPredicatesItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigSegmentsItemSchema = z10.object({
  // Plan 120 TASK-4: the config carries the handle as its sole logical
  // identifier — the redundant config-level `id` is dropped. The physical
  // UUID primary key stays in the persisted (Drizzle) row, never the config.
  name: z10.string().min(1).meta(Unrestricted5),
  handle: z10.string().min(1).meta(Unrestricted5),
  predicates: z10.array(RevTurbineConfigSegmentsItemPredicatesItemSchema).optional().meta(Unrestricted5),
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
  dimension_id: z10.string().optional().meta(Unrestricted5),
  // Experiment enrollment carries the canonical, version-stable handle.
  experiment_handle: z10.string().min(1).optional().meta(Unrestricted5),
  // ST-1391: `basic` (eq/in only; same-field predicates OR, fields AND; the
  // dimension is the single predicate field) or `advanced` (flat AND).
  // Optional for now — absent infers from the operators (see
  // `classifySegment`); a follow-up makes it required.
  mode: SegmentModeSchema.optional().meta(Unrestricted5)
}).superRefine((segment, ctx) => {
  for (const violation of basicModeViolations(segment)) {
    ctx.addIssue({
      code: "custom",
      message: `A basic segment may only use the eq and in operators; predicate ${violation.index} uses "${violation.operator}". Set mode to "advanced" or change the operator.`,
      path: ["predicates", violation.index, "operator"]
    });
  }
}).meta(
  { id: "RevTurbineConfigSegmentsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigPlansItemSchema = z10.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z10.string().min(1).meta(Unrestricted5),
  name: z10.string().min(1).meta(Unrestricted5),
  tier_position: z10.number().int().min(0).default(0).meta(Unrestricted5),
  sort_order: z10.number().int().min(0).default(0).meta(Unrestricted5),
  // Plan-level visibility (to_do/91 Part B). Lives on the plan, not a
  // priced variation, so a free/custom tier with no variation can still be
  // marked unlisted/legacy and round-trip. Variations may still carry their
  // own visibility for per-price overrides; this is the plan's default.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigPlansItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigAddonsItemSchema = z10.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z10.string().min(1).meta(Unrestricted5),
  name: z10.string().min(1).meta(Unrestricted5),
  sort_order: z10.number().int().min(0).default(0).meta(Unrestricted5),
  // Add-on visibility (to_do/91 Part B) — same rationale as plans: metadata,
  // not price, so it lives in the config independent of addon_variations.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigAddonsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigPlanVariationsItemSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  plan_handle: z10.string().min(1).meta(Unrestricted5),
  billing_period: z10.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted5),
  segment_handle: z10.string().nullable().default(null).meta(Unrestricted5),
  price_amount: z10.number().min(0).meta(Unrestricted5),
  currency: CurrencySchema.meta(Unrestricted5),
  pricing_model: PricingModelSchema.meta(Unrestricted5),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted5),
  stripe_price_id: z10.string().nullable().default(null).meta(Unrestricted5),
  price_source: PriceSourceSchema.meta(Unrestricted5)
}).refine(isValidClerkPlanVariation, { message: "Clerk variations require monthly or annual billing and no Stripe price ID.", path: ["price_source"] }).meta(
  { id: "RevTurbineConfigPlanVariationsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigAddonVariationsItemSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  addon_handle: z10.string().min(1).meta(Unrestricted5),
  billing_period: z10.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted5),
  segment_handle: z10.string().nullable().default(null).meta(Unrestricted5),
  price_amount: z10.number().min(0).meta(Unrestricted5),
  currency: CurrencySchema.meta(Unrestricted5),
  pricing_model: PricingModelSchema.meta(Unrestricted5),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted5),
  stripe_price_id: z10.string().nullable().default(null).meta(Unrestricted5),
  price_source: PriceSourceSchema.exclude(["clerk"]).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigAddonVariationsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var PlaybookEnvironmentPriceLinkSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  stripe_price_id: z10.string().min(1).meta(Unrestricted5),
  note: z10.string().max(500).optional().meta(Unrestricted5)
}).meta(
  { id: "PlaybookEnvironmentPriceLink", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var PlaybookEnvironmentConfigSchema = z10.object({
  price_links: z10.object({
    plan_variations: z10.array(PlaybookEnvironmentPriceLinkSchema).optional().meta(Unrestricted5),
    addon_variations: z10.array(PlaybookEnvironmentPriceLinkSchema).optional().meta(Unrestricted5)
  }).optional().meta(Unrestricted5)
}).meta(
  { id: "PlaybookEnvironmentConfig", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var RevTurbineConfigSeatTypesItemSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  name: z10.string().min(1).meta(Unrestricted5),
  description: z10.string().nullable().default(null).meta(Unrestricted5),
  is_default: z10.boolean().default(false).meta(Unrestricted5),
  /** Buyer Role — see `SeatTypeSchema.is_buyer`. Carried for Playbook round-trip; not lowered into the bundle. */
  is_buyer: z10.boolean().default(false).meta(Unrestricted5),
  entitlement_handles: z10.array(z10.string()).default([]).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigSeatTypesItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigEnforcementDefaultsItemSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  entitlement_handle: z10.string().nullable().default(null).meta(Unrestricted5),
  soft_limit_percent: z10.number().int().min(0).nullable().default(null).meta(Unrestricted5),
  hard_limit_percent: z10.number().int().min(0).nullable().default(null).meta(Unrestricted5),
  soft_limit_action: z10.string().meta(Unrestricted5),
  hard_limit_action: z10.string().meta(Unrestricted5),
  grace_period_hours: z10.number().int().min(0).nullable().default(null).meta(Unrestricted5),
  notification_channels: z10.array(z10.string()).default([]).meta(Unrestricted5),
  is_active: z10.boolean().default(true).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigEnforcementDefaultsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigPlacementSettingsItemSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  global_frequency_cap: PlacementSettingsCapStateSchema.nullable().default(null).meta(Unrestricted5),
  global_frequency_cap_period: z10.enum(["hour", "day", "week", "month", "session"]).nullable().default(null).meta(Unrestricted5),
  suppress_for_paid: z10.boolean().default(false).meta(Unrestricted5),
  suppress_for_trial: z10.boolean().default(false).meta(Unrestricted5),
  // `default_dismiss_cooldown_hours` removed (plan 167 Q-2).
  allow_stacking: z10.boolean().default(false).meta(Unrestricted5),
  priority_collision_strategy: z10.string().nullable().default(null).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigPlacementSettingsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigSegmentDimensionsItemSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  name: z10.string().min(1).meta(Unrestricted5),
  category: z10.string().nullable().default(null).meta(Unrestricted5),
  visibility_toggle: z10.boolean().default(true).meta(Unrestricted5),
  source_type: z10.string().nullable().default(null).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigSegmentDimensionsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigMeterBindingsItemSchema = z10.object({
  handle: z10.string().min(1).meta(Unrestricted5),
  entitlement_handle: z10.string().min(1).meta(Unrestricted5),
  meter_handle: z10.string().min(1).meta(Unrestricted5),
  limit: z10.number().int().min(0).nullable().default(null).meta(Unrestricted5),
  reset_period: z10.string().nullable().default(null).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigMeterBindingsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigEntitlementsItemSchema = z10.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z10.string().min(1).refine((handle) => handle !== "all", { message: "The handle all is reserved for the catch-all Access Gate." }).meta(Unrestricted5),
  name: z10.string().min(1).meta(Unrestricted5),
  type: EntitlementTypeSchema.meta(Unrestricted5),
  unit: z10.string().optional().meta(Unrestricted5),
  // Ordered tier ladder for a `capability_tier` entitlement — projection of
  // the authored `EntitlementSchema.tier_definitions` (plan 138 TASK-4).
  // ARRAY ORDER IS THE RANK: the `entitlement_gate.tier_threshold` placement
  // trigger fires when the user's current tier ranks below the threshold tier
  // on this ladder. `name`/`description` are UI-helper denormalizations (plan
  // 118); the runtime gate reads only the ordered `handle`s.
  tier_definitions: z10.array(z10.object({
    name: z10.string(),
    handle: z10.string(),
    description: z10.string().optional()
  })).optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigEntitlementsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigEntitlementRulesItemSchema = z10.object({
  id: z10.string().min(1).meta(Unrestricted5),
  entitlement_id: z10.string().min(1).meta(Unrestricted5),
  targets: z10.array(EntitlementRuleTargetSchema).min(1).meta(Unrestricted5),
  // Plan #39 REQ-1: multi-segment scoping per spec §2.5. Empty array
  // means "match all users" (replaces the singular `segment_id` field
  // and its 'all'/null sentinels).
  segment_ids: z10.array(z10.string()).default([]).meta(Unrestricted5),
  // ── Derived denormalizations from the parent entitlement (plan 147, OQ-6).
  // Resolved via `entitlement_id` on export; ignored on import (the entitlement
  // is authoritative). `readOnly` → excluded from round-trip obligations: they
  // are computed, not authored, so requiring a sentinel to preserve them would
  // test derivation rather than authoring fidelity.
  kind: EntitlementTypeSchema.optional().meta({ ...Unrestricted5, readOnly: true }),
  unit: z10.string().optional().meta({ ...Unrestricted5, readOnly: true }),
  tier_name: z10.string().optional().meta({ ...Unrestricted5, readOnly: true }),
  tier_description: z10.string().optional().meta({ ...Unrestricted5, readOnly: true }),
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
  current_usage: z10.number().default(0).meta(Unrestricted5),
  /** How usage is partitioned across the identity hierarchy. */
  allocation: UsageAllocationSchema.optional().meta(Unrestricted5),
  /** Optional business objective, by `objectives[].handle` (VAL-OBJ-01). Config-only. */
  objective: ObjectiveField.meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigEntitlementRulesItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigSlotConfigsItemSchema = z10.object({
  slot_id: z10.string().min(1).meta(Unrestricted5),
  active: z10.boolean().meta(Unrestricted5),
  triggers: z10.array(z10.string()).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigSlotConfigsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigPlacementSlotsItemSchema = z10.object({
  id: z10.string().min(1).meta(Unrestricted5),
  label: z10.string().min(1).meta(Unrestricted5),
  description: z10.string().meta(Unrestricted5),
  surface_type: z10.string().meta(Unrestricted5),
  /**
   * Optional (ST-9990): the placement this entry names for the slot. It is a
   * reference, not the slot's owner: a slot is defined by the customer's app
   * and discovered, and it shows whichever placements target it (a
   * `surface_render` trigger, a payload's `surface_slot_ids`, or a compatible
   * template). An entry without it is a plain reference to the slot.
   */
  placement_handle: z10.string().min(1).optional().meta(Unrestricted5),
  template: z10.string().optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigPlacementSlotsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigSurfaceTemplatesItemFieldsItemSchema = z10.object({
  name: z10.string().min(1).meta(Unrestricted5),
  type: z10.string().optional().meta(Unrestricted5),
  required: z10.boolean().optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigSurfaceTemplatesItemFieldsItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigSurfaceTemplatesItemSchema = z10.object({
  id: z10.string().min(1).meta(Unrestricted5),
  surface_type: z10.string().meta(Unrestricted5),
  fields: z10.array(RevTurbineConfigSurfaceTemplatesItemFieldsItemSchema).optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigSurfaceTemplatesItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigUiPathActionTypeSchema = z10.enum([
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
  { id: "RevTurbineConfigUiPathActionType", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var ContentUiPathSchema = z10.object({
  name: z10.string().min(1).meta(Unrestricted5),
  action_type: RevTurbineConfigUiPathActionTypeSchema.meta(Unrestricted5),
  plan_handle: z10.string().optional().meta(Unrestricted5),
  promotion_id: z10.string().optional().meta(Unrestricted5),
  placement_handle: z10.string().optional().meta(Unrestricted5),
  url: z10.string().optional().meta(Unrestricted5),
  tour_id: z10.string().optional().meta(Unrestricted5),
  target_billing_period: z10.enum(["monthly", "annual"]).optional().meta(Unrestricted5),
  description: z10.string().optional().meta(Unrestricted5),
  /** Default semantic role for buttons that use this path (ST-1425 REQ-2). */
  role: z10.string().optional().meta(Unrestricted5)
}).meta(
  { id: "ContentUiPath", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var ContentPromotionSchema = z10.object({
  id: z10.string().meta(Unrestricted5),
  name: z10.string().meta(Unrestricted5),
  discount: z10.string().meta(Unrestricted5),
  type: z10.string().meta(Unrestricted5),
  status: z10.string().meta(Unrestricted5)
}).meta(
  { id: "ContentPromotion", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigPersonalizationTokensItemSchema = z10.object({
  token: z10.string().regex(/^[a-z][a-z0-9_]*$/).meta(Unrestricted5),
  label: z10.string().min(1).meta(Unrestricted5),
  description: z10.string().optional().meta(Unrestricted5),
  category: z10.enum(["user", "plan", "usage", "trial", "billing", "promotion", "custom"]).meta(Unrestricted5),
  data_source: z10.string().optional().meta(Unrestricted5),
  example_value: z10.string().optional().meta(Unrestricted5),
  value_map: z10.record(z10.string(), z10.string()).optional().meta(Unrestricted5),
  format: z10.enum(["string", "number", "currency", "percentage", "date"]).optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigPersonalizationTokensItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigObjectivesItemSchema = z10.object({
  handle: HandleField.meta(Unrestricted5),
  name: NameField.meta(Unrestricted5),
  description: DescriptionField.meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigObjectivesItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var MessageBlockContentSchema = z10.object({
  header: z10.string().optional().meta(Unrestricted5),
  body: z10.string().optional().meta(Unrestricted5),
  /** @deprecated Use ctas. Kept for compatibility (ST-1425 D-11). */
  cta_label: z10.string().optional().meta(Unrestricted5),
  /** @deprecated Use ctas. Kept for compatibility (ST-1425 D-11). */
  secondary_cta_label: z10.string().optional().meta(Unrestricted5),
  /** Message-block CTA overrides by index (ST-1425 REQ-19 b). */
  ctas: z10.array(z10.object({
    label: z10.string(),
    role: z10.string().optional(),
    emphasis: z10.string().optional()
  })).optional().meta(Unrestricted5)
}).catchall(z10.unknown()).meta(
  { id: "MessageBlockContent", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var MessageBlockSchema = z10.object({
  block_id: z10.string().min(1).meta(Unrestricted5),
  tenant_id: z10.string().min(1).meta(Unrestricted5),
  name: z10.string().min(1).meta(Unrestricted5),
  surface_template_id: z10.string().optional().meta(Unrestricted5),
  default_content: MessageBlockContentSchema.meta(Unrestricted5),
  segment_overrides: z10.array(z10.object({
    segment_value_id: z10.string(),
    content: MessageBlockContentSchema
  })).optional().meta(Unrestricted5),
  child_blocks: z10.array(z10.object({
    slot: z10.string(),
    block_id: z10.string()
  })).optional().meta(Unrestricted5),
  tokens_used: z10.array(z10.string()).optional().meta(Unrestricted5),
  status: z10.enum(["draft", "active", "archived"]).meta(Unrestricted5),
  created_at: z10.string().datetime().meta({ ...Unrestricted5, readOnly: true }),
  updated_at: z10.string().datetime().meta({ ...Unrestricted5, readOnly: true })
}).meta(
  { id: "MessageBlock", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigStudioCtaConfigSchema = z10.object({
  label: z10.string().meta(Unrestricted5),
  path: CtaActionTypeSchema.meta(Unrestricted5),
  config: z10.record(z10.string(), z10.string()).optional().meta(Unrestricted5),
  /** Semantic role; overrides the path default (ST-1425 REQ-2). */
  role: z10.string().optional().meta(Unrestricted5),
  /** Visual emphasis; overrides the derived default (ST-1425 REQ-4). */
  emphasis: z10.string().optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigStudioCtaConfig", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigStudioPayloadSurfaceSchema = z10.object({
  template_id: z10.string().min(1).meta(Unrestricted5),
  fields: z10.record(z10.string(), z10.string()).meta(Unrestricted5),
  ctas: z10.array(RevTurbineConfigStudioCtaConfigSchema).meta(Unrestricted5)
}).superRefine((surface, ctx) => {
  const issues = ctaAuthoringIssues(surface.ctas, surface.template_id, templateComponentType(surface.template_id), void 0);
  issues.forEach((issue) => {
    ctx.addIssue({
      code: z10.ZodIssueCode.custom,
      message: issue.message,
      path: ["ctas", issue.index, issue.field],
      params: { code: "VAL-PLC-13" }
    });
  });
}).meta(
  { id: "RevTurbineConfigStudioPayloadSurface", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigStudioPayloadTargetSchema = z10.object({
  plan_ids: z10.array(z10.string()).meta(Unrestricted5),
  // Billing-cadence dimension of the Plan Filter (spec §3.1.1 Target).
  // Empty/absent = no cadence filter. Optional so pre-plan-76 exports parse.
  billing_cadences: z10.array(z10.string()).optional().meta(Unrestricted5),
  segment_chips: z10.array(z10.string()).meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigStudioPayloadTarget", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigPeriodCapSchema = z10.object({
  count: z10.number().int().min(1).meta(Unrestricted5),
  period: PayloadCapPeriodSchema.meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigPeriodCap", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigStudioPayloadCapsSchema = z10.object({
  max_per_period: RevTurbineConfigPeriodCapSchema.optional().meta(Unrestricted5),
  cooldown_days: z10.number().int().min(0).optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigStudioPayloadCaps", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigStudioPayloadSchema = z10.object({
  id: z10.string().min(1).meta(Unrestricted5),
  target: RevTurbineConfigStudioPayloadTargetSchema.meta(Unrestricted5),
  surfaces: z10.array(RevTurbineConfigStudioPayloadSurfaceSchema).meta(Unrestricted5),
  caps: RevTurbineConfigStudioPayloadCapsSchema.optional().meta(Unrestricted5),
  // Optional slot targeting (spec §3.1.1): empty/absent = any compatible slot.
  surface_slot_ids: z10.array(z10.string()).optional().meta(Unrestricted5),
  // Per-payload remind-me-later override (minutes); absent = inherit tenant default (plan 167 Q-3).
  remind_later_minutes: z10.number().int().min(0).nullable().optional().meta(Unrestricted5),
  created_at: z10.string().optional().meta({ ...Unrestricted5, readOnly: true }),
  recommendation_strategy: z10.enum(["next_tier_up", "best_value", "custom"]).optional().default("next_tier_up").meta(Unrestricted5),
  recommendation_plan_override: z10.string().optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigStudioPayload", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigPlacementTriggerSchema = z10.discriminatedUnion("type", [
  z10.object({ type: z10.literal("surface_render"), slot_id: z10.string().min(1) }),
  z10.object({ type: z10.literal("entitlement_gate"), entitlement_handle: z10.string().min(1), tier_threshold: z10.string().optional() }),
  z10.object({ type: z10.literal("usage_threshold"), entitlement_handle: z10.string().min(1), threshold_percent: ThresholdPercentField }),
  z10.object({ type: z10.literal("credit_threshold"), entitlement_handle: z10.string().min(1), threshold_percent: ThresholdPercentField }),
  z10.object({ type: z10.literal("seat_threshold"), entitlement_handle: z10.string().min(1), threshold_percent: ThresholdPercentField }),
  z10.object({ type: z10.literal("trial_started"), trial_type: z10.enum(["free", "reverse"]).optional() }),
  z10.object({ type: z10.literal("trial_progress"), progress_percent: z10.number().min(1).max(100) }),
  z10.object({ type: z10.literal("trial_ending"), days_before_end: z10.number().int().min(0) }),
  z10.object({ type: z10.literal("trial_ended") }),
  z10.object({ type: z10.literal("trial_converted") }),
  z10.object({ type: z10.literal("qualifier"), qualifier: z10.string().min(1) })
]).meta(
  { id: "RevTurbineConfigPlacementTrigger", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigPlacementCategorySchema = z10.enum(["fixed", "gated", "usage_credit_seat", "trials", "other_conversion", "retention"]).meta(
  { id: "RevTurbineConfigPlacementCategory", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4 }
);
var RevTurbineConfigPlacementItemSchema = z10.object({
  id: z10.string().min(1).meta(Unrestricted5),
  name: z10.string().min(1).meta(Unrestricted5),
  category: RevTurbineConfigPlacementCategorySchema.meta(Unrestricted5),
  qualifier: PlacementQualifierSchema.optional().meta(Unrestricted5),
  moment: PlacementMomentSchema.optional().meta(Unrestricted5),
  trigger: RevTurbineConfigPlacementTriggerSchema.meta(Unrestricted5),
  payloads: z10.array(RevTurbineConfigStudioPayloadSchema).meta(Unrestricted5),
  order: z10.number().int().min(0).meta(Unrestricted5),
  /** Optional business objective, by `objectives[].handle` (VAL-OBJ-01). Config-only. */
  objective: ObjectiveField.meta(Unrestricted5),
  /**
   * Slot default (ST-9991; placement-decision-rules.md §4.2): a Fixed
   * placement the PM marks as the default for its inline slot. It ranks
   * LAST in an inline slot, after every other eligible candidate whatever
   * its tier, so it shows only when nothing else qualifies. The
   * `overlay` slot has no default: a placement marked as one there does
   * not rank last but competes as an ordinary Fixed placement. Absent = false. Validation: VAL-PLC-17, VAL-PLC-18.
   */
  slot_default: z10.boolean().optional().meta(Unrestricted5)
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
  { id: "RevTurbineConfigPlacementItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigPlacementPayloadItemSchema = z10.object({
  payload_id: z10.string().min(1).meta(Unrestricted5),
  placement_id: z10.string().min(1).meta(Unrestricted5),
  target: RevTurbineConfigStudioPayloadTargetSchema.meta(Unrestricted5),
  caps: RevTurbineConfigStudioPayloadCapsSchema.optional().meta(Unrestricted5),
  // Per-payload remind-me-later override (minutes); absent = inherit tenant default (plan 167 Q-3).
  remind_later_minutes: z10.number().int().min(0).nullable().optional().meta(Unrestricted5),
  created_at: z10.string().meta({ ...Unrestricted5, readOnly: true }),
  updated_at: z10.string().datetime().optional().meta({ ...Unrestricted5, readOnly: true }),
  source_mode: z10.enum(["inline", "content_linked"]).meta(Unrestricted5),
  surfaces: z10.array(RevTurbineConfigStudioPayloadSurfaceSchema).optional().meta(Unrestricted5),
  // Optional slot targeting (spec §3.1.1): empty/absent = any compatible slot.
  surface_slot_ids: z10.array(z10.string()).optional().meta(Unrestricted5),
  content_link: z10.object({
    message_block_id: z10.string().optional(),
    ui_path_id: z10.string().optional(),
    promotion_id: z10.string().optional(),
    content_payload_id: z10.string().optional()
  }).optional().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigPlacementPayloadItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigExtensionRulesItemSchema = z10.object({
  kind: z10.string().min(1).meta(Unrestricted5),
  must_understand: z10.boolean().optional().meta(Unrestricted5),
  schema_version: z10.number().int().nonnegative().meta(Unrestricted5),
  config: z10.unknown().meta(Unrestricted5)
}).meta(
  { id: "RevTurbineConfigExtensionRulesItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PLAYBOOK_SDK_FACETS4 }
);
var RevTurbineConfigFreeTrialRuleItemSchema = IdField.merge(FreeTrialRuleCoreFieldsSchema).meta(
  { id: "RevTurbineConfigFreeTrialRuleItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PENDING_PLAYBOOK_FACETS2 }
);
var RevTurbineConfigReverseTrialRuleItemSchema = IdField.merge(ReverseTrialRuleCoreFieldsSchema).meta(
  { id: "RevTurbineConfigReverseTrialRuleItem", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": External4, ...PENDING_PLAYBOOK_FACETS2 }
);
var PlaybookBodySchema = z10.object({
  plans: z10.array(RevTurbineConfigPlansItemSchema).meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  // Optional for back-compat: pre-plan-88 configs (and the live export until web
  // adopts the new @revt-eng/schema) omit it. Add-on definitions only; pricing
  // (addon_variations) stays in the Stripe layer, like plan_variations.
  addons: z10.array(RevTurbineConfigAddonsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  entitlements: z10.array(RevTurbineConfigEntitlementsItemSchema).meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  entitlement_rules: z10.array(RevTurbineConfigEntitlementRulesItemSchema).meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  segments: z10.array(RevTurbineConfigSegmentsItemSchema).meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  content_ui_paths: z10.array(ContentUiPathSchema).meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  slot_configs: z10.array(RevTurbineConfigSlotConfigsItemSchema).optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_SDK_FACETS4,
    ...schemaDeprecation({
      since: "0.1.117",
      replacement: "SDK-local activation/trigger state",
      removeAfter: "one compatibility window",
      reason: "Slot activation moved to SDK-local state (plan 118 TASK-6); no longer a Playbook authoring input."
    })
  }),
  content_overrides: z10.record(z10.string(), z10.record(z10.string(), z10.string())).optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_SDK_FACETS4,
    ...schemaDeprecation({
      since: "0.1.117",
      replacement: "Message Block / Placement Payload content",
      removeAfter: "one compatibility window",
      reason: "Content overrides moved to Message Block / Payload content (plan 118 TASK-6); no longer a Playbook authoring input."
    })
  }),
  theme: z10.record(z10.string(), z10.unknown()).optional().meta({
    ...Unrestricted5,
    ...LEGACY_BRANDING_FACETS,
    ...schemaDeprecation({
      since: "0.1.111",
      replacement: "SDK branding argument",
      removeAfter: "one compatibility window",
      reason: "Branding is independently owned and is not Playbook strategy."
    })
  }),
  placement_slots: z10.array(RevTurbineConfigPlacementSlotsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  message_blocks: z10.array(MessageBlockSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  placement_payloads: z10.array(RevTurbineConfigPlacementPayloadItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  placements: z10.array(RevTurbineConfigPlacementItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  content_promotions: z10.array(ContentPromotionSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  personalization_tokens: z10.array(RevTurbineConfigPersonalizationTokensItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  surface_templates: z10.array(RevTurbineConfigSurfaceTemplatesItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  /**
   * Free + reverse trial rule configurations (plan 43). Optional so
   * pre-trial-runtime configs continue to parse. /api/config/import
   * applies these to the tenant's free_trial_rules / reverse_trial_rules
   * tables; /api/config/export reads them out for round-trip.
   */
  free_trial_rules: z10.array(RevTurbineConfigFreeTrialRuleItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_AUTHORING_FACETS2 }),
  reverse_trial_rules: z10.array(RevTurbineConfigReverseTrialRuleItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_AUTHORING_FACETS2 }),
  /**
   * Business objectives (BL-0176 / BL-0178, ruling D-15). Optional so every
   * Playbook authored before objectives existed still parses. Placements and
   * entitlement rules reference an entry by `handle` through their optional
   * `objective` field. Authoring-only: no runtime decision reads it, so it is
   * not an SDK input and never lowers into the IR.
   */
  objectives: z10.array(RevTurbineConfigObjectivesItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_AUTHORING_FACETS2 }),
  // Plan / add-on variation prices carried by handle (plan 118 TASK-16). These
  // live on the legacy schema (not just the canonical Playbook body) so that a
  // legacy `version`-shaped config — the shape the demo-data configs and the
  // pre-sales/CLI upload flow still use — can carry variation prices through
  // normalization instead of having them stripped. Pending until web
  // import/export activates them (TASK-21).
  plan_variations: z10.array(RevTurbineConfigPlanVariationsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  addon_variations: z10.array(RevTurbineConfigAddonVariationsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  /**
   * Per-environment configuration keyed by environment name. Transient
   * (environments.md ruling 22, DEC-11684): environment config is managed
   * outside the Playbook, and a file carries it only as needed. It is never
   * stored as Playbook content and never in a compiled bundle.
   */
  environments: z10.record(z10.string(), PlaybookEnvironmentConfigSchema).optional().meta({
    ...Unrestricted5,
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
  extension_rules: z10.array(RevTurbineConfigExtensionRulesItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  // Authored-config projections carried as active SDK inputs (plan 118
  // TASK-13/18). Declared here (not only on PlaybookBody) so the Bundle
  // compiler — which lowers the legacy `RevTurbineConfig` view — reads them
  // with proper types. Projected into the RuleBundle; see core/bundle.
  seat_types: z10.array(RevTurbineConfigSeatTypesItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  enforcement_defaults: z10.array(RevTurbineConfigEnforcementDefaultsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  placement_settings: z10.array(RevTurbineConfigPlacementSettingsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  segment_dimensions: z10.array(RevTurbineConfigSegmentDimensionsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  meter_bindings: z10.array(RevTurbineConfigMeterBindingsItemSchema).optional().meta({ ...Unrestricted5, ...PLAYBOOK_SDK_FACETS4 }),
  experiments: z10.array(z10.unknown()).max(0).optional().meta({
    ...Unrestricted5,
    ...PENDING_PLAYBOOK_FACETS2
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
  signal_catalog: z10.object({}).strict().optional().meta({
    ...Unrestricted5,
    ...PENDING_PLAYBOOK_FACETS2
  })
}).meta(
  {
    id: "PlaybookBody",
    "x-revturbine-schema-persistence": Transient5,
    "x-revturbine-schema-exposure": External4,
    ...PLAYBOOK_SDK_FACETS4
  }
);
var PlaybookHeaderSchema = z10.object({
  artifact_type: z10.literal("playbook").meta({
    ...Unrestricted5,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  format_version: z10.literal(PLAYBOOK_FORMAT_VERSION).meta({
    ...Unrestricted5,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  playbook_handle: z10.string().min(1).default("default").meta({
    ...Unrestricted5,
    ...PLAYBOOK_VERSION_HEADER_FACETS
  }),
  playbook_version_id: z10.string().nullable().default(null).meta({
    ...Unrestricted5,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS,
    readOnly: true
  }),
  // Origin target identity (plan 131 TASK-10). Optional so a hand-authored /
  // legacy `export-config.json` (which carries no target) parses unchanged —
  // the plan 147 TASK-1 header reconciliation: the one config schema must
  // absorb legacy files that predate target stamping. Stamped by the server
  // on export when present.
  tenant_id: z10.string().min(1).optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  environment_id: z10.string().min(1).optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  project_id: z10.string().min(1).optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  exported_at: z10.string().datetime().optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS,
    readOnly: true
  }),
  schema_version: z10.string().min(1).optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  bundle_schema_version: z10.number().int().nonnegative().optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  // Plan 177 TASK-3: the writer's declaration of the oldest reader
  // `SCHEMA_VERSION` that can correctly evaluate this payload. A runtime
  // refuses the payload when this floor exceeds the version it supports,
  // instead of partially applying config it cannot fully parse. Stamped by
  // the payload producer (`buildPlaybookPayload`); absent on hand-authored
  // configs, where readers treat the floor as `bundle_schema_version`.
  bundle_min_readable_schema_version: z10.number().int().nonnegative().optional().meta({
    ...Unrestricted5,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  })
}).meta(
  {
    id: "PlaybookHeader",
    "x-revturbine-schema-persistence": Transient5,
    "x-revturbine-schema-exposure": External4,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS
  }
);
var PlaybookObjectSchema = PlaybookHeaderSchema.extend(PlaybookBodySchema.shape).meta(
  {
    "x-revturbine-schema-persistence": Transient5,
    "x-revturbine-schema-exposure": External4,
    ...PLAYBOOK_SDK_FACETS4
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
var PlaybookSchema = z10.preprocess(normalizeConfigHeaderInput, PlaybookObjectSchema).superRefine(validatePurchasedConfiguration).superRefine(validateCatchAllGate).meta({
  id: "Playbook",
  "x-revturbine-schema-persistence": Transient5,
  "x-revturbine-schema-exposure": External4,
  ...PLAYBOOK_SDK_FACETS4
});
var PlaybookStrictSchema = z10.preprocess(normalizeConfigHeaderInput, PlaybookObjectSchema.strict()).superRefine(validatePurchasedConfiguration).superRefine(validateCatchAllGate).meta({
  id: "PlaybookStrict",
  "x-revturbine-schema-persistence": Transient5,
  "x-revturbine-schema-exposure": External4,
  ...PLAYBOOK_SDK_FACETS4
});
var RevTurbineConfigSchema = PlaybookSchema;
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
      requestParams: { path: z10.object({ id: z10.string() }) },
      summary: "Update seat type",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: SeatTypeSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: SeatTypeSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "seat-types", persistence: { table: "seatTypeVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteSeatType",
      requestParams: { path: z10.object({ id: z10.string() }) },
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
      requestParams: { path: z10.object({ id: z10.string() }) },
      summary: "Update personalization token",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: PersonalizationTokenSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: PersonalizationTokenSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "personalization-tokens", persistence: { table: "personalizationTokenVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePersonalizationToken",
      requestParams: { path: z10.object({ id: z10.string() }) },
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
      requestParams: { path: z10.object({ id: z10.string() }) },
      summary: "Update objective",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: ObjectiveSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: ObjectiveSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "objectives", persistence: { table: "objectiveVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteObjective",
      requestParams: { path: z10.object({ id: z10.string() }) },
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
      requestParams: { path: z10.object({ meteringId: z10.string() }) },
      summary: "Update metering configuration",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: MeteringConfigSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: MeteringConfigSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "metering-config", persistence: { table: "meteringConfigs", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteMeteringConfig",
      requestParams: { path: z10.object({ meteringId: z10.string() }) },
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
      requestParams: { path: z10.object({ settingsId: z10.string() }) },
      summary: "Update usage enforcement settings",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: UsageEnforcementSettingsSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: UsageEnforcementSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "usage-enforcement", persistence: { table: "usageEnforcementSettingVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteUsageEnforcementSettings",
      requestParams: { path: z10.object({ settingsId: z10.string() }) },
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

// scaffold/src/user/models/feedback.ts
import { z as z11 } from "zod";
var text = (max) => z11.string().trim().min(1).max(max);
var message = text(4e3).refine((value) => !/(?:`{3}|~{3})/.test(value), {
  message: "Describe the problem without a fenced code block."
});
var effect = z11.enum(["blocked", "worked-around", "slowed-down"]);
var cliReport = z11.strictObject({
  source: z11.literal("cli"),
  message,
  reason: z11.enum(["worked-around", "sources-disagree", "had-to-guess", "unclear-error", "missing-capability"]).optional(),
  effect: effect.optional(),
  about: text(256).optional(),
  where: text(256).optional(),
  sdk_status: text(256).optional(),
  slots: z11.tuple([z11.int().nonnegative(), z11.int().nonnegative()]).optional(),
  goal: text(512).optional(),
  email: z11.email().max(254).optional(),
  cli_version: text(64),
  schema_version: text(64),
  sdk_version: text(64).nullable(),
  os: text(32),
  agent: text(32).nullable(),
  recent_commands: z11.array(z11.strictObject({
    command: text(128),
    exit_code: z11.int().min(0).max(255)
  })).max(20)
});
var dashboardReport = z11.strictObject({
  source: z11.literal("dashboard"),
  goal: message,
  message,
  effect: effect.optional(),
  page: z11.string().max(512).regex(/^\/(?!\/)[^?#\s]*$/),
  app_version: text(128)
});
var FeedbackReportSchema = z11.discriminatedUnion("source", [cliReport, dashboardReport]);
var FeedbackReceiptSchema = z11.strictObject({ reference: text(64) });
var FeedbackReportRowSchema = z11.strictObject({
  id: FeedbackReceiptSchema.shape.reference,
  tenant_id: TenantIdField.shape.tenant_id,
  user_id: z11.string().min(1).nullable().meta({ ...DataClassification.Pii, ...ServerOnly }),
  report: FeedbackReportSchema.meta({ ...DataClassification.Pii, ...ServerOnly }),
  created_at: TimestampFields.shape.created_at
}).meta({
  id: "FeedbackReportRow",
  "x-revturbine-schema-persistence": SchemaPersistence.Persisted,
  "x-revturbine-schema-exposure": SchemaExposure.Internal,
  "x-revturbine-persistence": { table: "feedbackReports" }
});
export {
  RevTurbineConfigSchema as ExportedConfigSchema,
  FeedbackReceiptSchema,
  FeedbackReportSchema,
  PlaybookSchema,
  RevTurbineConfigSchema
};
