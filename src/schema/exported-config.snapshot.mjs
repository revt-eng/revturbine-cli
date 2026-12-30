// GENERATED — do not edit by hand.
// Vendored ExportedConfigSchema snapshot bundled from @revt-eng/schema@0.1.567
// Canonical Playbook and feedback schemas. Regenerate with:
//   node scripts/generate-schema-snapshot.mjs


// scaffold/src/placements/models/email-delivery.ts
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

// scaffold/src/placements/models/email-delivery.ts
var metadata = {
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.External
};
var EmailServiceNoticeSchema = z2.discriminatedUnion("kind", [
  z2.strictObject({ kind: z2.literal("usage_running_out") }),
  z2.strictObject({ kind: z2.literal("trial_ending") }),
  z2.strictObject({ kind: z2.literal("payment_failed") }),
  z2.strictObject({
    kind: z2.literal("account_retention"),
    retention_policy_id: z2.string().min(1).max(255).meta(DataClassification.Unrestricted)
  })
]).meta({ ...metadata, id: "EmailServiceNotice" });
var PlacementEmailDeliverySchema = z2.discriminatedUnion("message_type", [
  z2.strictObject({ message_type: z2.literal("marketing") }),
  z2.strictObject({ message_type: z2.literal("transactional"), notice: EmailServiceNoticeSchema })
]).meta({ ...metadata, id: "PlacementEmailDelivery" });

// scaffold/src/placements/models/channel-slot.ts
import { z as z3 } from "zod";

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

// scaffold/src/placements/models/channel-slot.ts
var { Unrestricted } = DataClassification;
var { Transient } = SchemaPersistence;
var { External } = SchemaExposure;
var PlaybookEmailChannelSlotSchema = z3.strictObject({
  kind: z3.literal("email").meta(Unrestricted),
  template_ids: z3.array(z3.string().min(1)).min(1).meta(Unrestricted),
  schedule: z3.strictObject({
    interval_minutes: z3.number().int().min(1).meta(Unrestricted)
  }).meta(Unrestricted)
}).meta({
  id: "PlaybookEmailChannelSlot",
  "x-revturbine-schema-persistence": Transient,
  "x-revturbine-schema-exposure": External,
  ...schemaFacets(SchemaContext.Playbook, { sdkInput: false })
});

// scaffold/src/placements/models/schema.ts
import { z as z9 } from "zod";

// scaffold/src/core/environment/product-key-environment.ts
import { z as z4 } from "zod";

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
var ProductKeyEnvironmentIdSchema = z4.string().regex(ENVIRONMENT_NAME_PATTERN).refine(
  (name) => name === PRODUCTION_ENVIRONMENT_NAME || environmentNameProblem(name) === null,
  { message: "Name production or a valid non-reserved environment." }
).meta({
  id: "ProductKeyEnvironmentId",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});

// scaffold/src/placements/models/moment.ts
import { z as z5 } from "zod";
var reserved = /* @__PURE__ */ new Set(["payment_failed", "trial_expired", "feature_gated", "user_state_update", "timer"]);
var namedMoment = z5.string().trim().min(1).refine((name) => !reserved.has(name), {
  message: "Choose an app moment. Billing changes, access attempts, state updates and timers are handled separately."
});
var PlacementMomentSchema = z5.discriminatedUnion("type", [
  z5.strictObject({ type: z5.literal("any_safe") }),
  z5.strictObject({
    type: z5.literal("named"),
    names: z5.array(namedMoment).min(1).refine((names) => new Set(names).size === names.length, {
      message: "Each named moment must appear only once."
    })
  })
]);
var PayloadCapPeriodSchema = z5.enum(["session", "day", "week", "month", "lifetime", "episode"]);
var PlacementQualifierSchema = z5.enum([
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
var PlacementMomentSourceSchema = z5.enum(["app", "revturbine"]).meta({
  id: "PlacementMomentSource",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var DiscoveredPlacementMomentsSchema = z5.array(z5.strictObject({
  moment: z5.string().min(1),
  source: PlacementMomentSourceSchema,
  first_seen: z5.iso.datetime(),
  last_seen: z5.iso.datetime(),
  placements_using: z5.int().nonnegative()
})).meta({
  id: "DiscoveredPlacementMoments",
  "x-revturbine-schema-persistence": SchemaPersistence.Transient,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});

// scaffold/src/core/common.ts
import { z as z6 } from "zod";
var { Unrestricted: Unrestricted2 } = DataClassification;
var { Transient: Transient2, Persisted } = SchemaPersistence;
var { Internal, External: External2 } = SchemaExposure;
var PaginationParamsSchema = z6.object({
  page: z6.coerce.number().int().min(1).default(1).meta(Unrestricted2),
  per_page: z6.coerce.number().int().min(1).max(100).default(25).meta(Unrestricted2)
}).meta(
  {
    id: "PaginationParams",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var TimestampFields = z6.object({
  created_at: z6.string().datetime().meta({ ...Unrestricted2, readOnly: true }),
  updated_at: z6.string().datetime().meta({ ...Unrestricted2, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var IdField = z6.object({
  id: z6.string().min(1).meta({ ...Unrestricted2, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var TenantIdField = z6.object({
  tenant_id: z6.string().min(1, "tenant_id is required").meta({ ...Unrestricted2, readOnly: true })
}).meta(
  {
    id: "null",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": Internal
  }
);
var BillingCadenceSchema = z6.enum([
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
var ComponentTypeSchema = z6.enum(COMPONENT_TYPE_VALUES).meta({ id: "ComponentType", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 });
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
var DefaultTemplateIdsSchema = z6.enum(DEFAULT_TEMPLATE_IDS).meta({ id: "DefaultTemplateIds", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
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
var PresentationOutcomeSchema = z6.enum(["presented", "clicked", "converted", "dismissed", "reminded", "suppressed"]).meta(
  { id: "PresentationOutcome", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 }
);
var EntitlementTypeSchema = z6.enum([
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
var CurrencySchema = z6.string().regex(/^[a-z]{3}$/, "Currency must be a lowercase ISO 4217 code").default("usd").meta(
  {
    id: "Currency",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": External2
  }
);
var FeatureFlagValueSchema = z6.union([
  z6.boolean(),
  z6.number(),
  z6.string()
]).meta(
  {
    id: "FeatureFlagValue",
    "x-revturbine-schema-persistence": Transient2,
    "x-revturbine-schema-exposure": Internal
  }
);
var NameField = z6.string().min(1).max(200);
var HandleField = z6.string().min(1).max(100);
var DescriptionField = z6.string().max(500).optional();
var MetadataField = z6.record(z6.string(), z6.unknown()).default({});
var ThresholdPercentField = z6.number().int().min(10).max(100).multipleOf(10);
var NullableDatetimeField = z6.string().datetime().nullable().default(null);
var AnchorFields = z6.object({
  environment_id: z6.string().min(1).default("production").meta({ ...Unrestricted2, readOnly: true })
}).meta({ id: "null", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
var VersionFields = z6.object({
  // Which playbook version (the review/deploy unit — was `change_set_id`) staged
  // this ledger row; null once it is the deployed live row.
  playbook_version_id: z6.string().nullable().default(null).meta({ ...Unrestricted2, readOnly: true }),
  is_current: z6.boolean().default(true).meta({ ...Unrestricted2, readOnly: true }),
  is_deleted: z6.boolean().default(false).meta({ ...Unrestricted2, readOnly: true }),
  delete_date: z6.string().datetime().nullable().default(null).meta({ ...Unrestricted2, readOnly: true }),
  // Monotonic version number within a lineage (v1, v2, v3 …); `base_sequence` is
  // the live sequence this version was forked from (null for the first version),
  // so a stale draft is detected when live has moved past it.
  sequence: z6.number().int().min(1).default(1).meta({ ...Unrestricted2, readOnly: true }),
  base_sequence: z6.number().int().nullable().default(null).meta({ ...Unrestricted2, readOnly: true })
}).meta({ id: "null", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
var AnchorBaseSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).extend({
  handle: HandleField.meta({ ...Unrestricted2, readOnly: true }),
  active: z6.boolean().default(true).meta({ ...Unrestricted2, readOnly: true })
});
function makeAnchor(id) {
  return AnchorBaseSchema.meta({
    id,
    "x-revturbine-schema-persistence": Persisted,
    "x-revturbine-schema-exposure": Internal
  });
}
var SeveritySchema = z6.enum(["info", "warning", "critical"]).meta({ id: "Severity", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": Internal });
var CtaActionTypeSchema = z6.enum([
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
var CtaRoleSchema = z6.union([z6.enum(BUILT_IN_CTA_ROLES), z6.string().regex(CUSTOM_CTA_ROLE_PATTERN)]).meta({ id: "CtaRole", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 });
var CtaEmphasisSchema = z6.enum(["primary", "secondary", "link"]).meta({ id: "CtaEmphasis", "x-revturbine-schema-persistence": Transient2, "x-revturbine-schema-exposure": External2 });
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
import { z as z7 } from "zod";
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
import { z as z8 } from "zod";
var ListEnvelope = (itemSchema) => z8.object({
  items: z8.array(itemSchema)
});
var ErrorEnvelope = z8.object({
  error: z8.string(),
  code: z8.string(),
  request_id: z8.string()
});
var operation = (op) => op;
var ListQueryParamsSchema = z8.object({
  page: z8.number().int().min(1).default(1).optional(),
  per_page: z8.number().int().min(1).max(100).default(25).optional(),
  sort: z8.string().optional(),
  order: z8.enum(["asc", "desc"]).default("asc").optional(),
  include_deleted: z8.boolean().default(false).optional()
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
var PlacementCategorySchema = z9.enum([
  "fixed",
  "gated_feature",
  "usage_limit",
  "trial",
  "other_conversion",
  "retention"
]).meta(
  { id: "PlacementCategory", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var CapPeriodSchema = z9.enum(["session", "day", "week", "month", "lifetime"]).meta(
  { id: "CapPeriod", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementCapRuleSchema = z9.object({
  count: z9.number().int().positive().meta(Unrestricted3),
  period: CapPeriodSchema.meta(Unrestricted3)
}).meta(
  { id: "PlacementCapRule", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var SurfaceTypeCapRuleSchema = z9.object({
  surface_type: z9.string().min(1).meta(Unrestricted3),
  rules: z9.array(PlacementCapRuleSchema).meta(Unrestricted3),
  cooldown_ms: z9.number().int().nonnegative().optional().meta(Unrestricted3)
}).meta(
  {
    id: "SurfaceTypeCapRule",
    "x-revturbine-schema-persistence": Persisted2,
    "x-revturbine-schema-exposure": External3,
    ...DataClassification.Operational,
    ...EMBEDDED_PLAYBOOK_SDK_FACETS
  }
);
var CtaPathTypeSchema = z9.enum([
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
  anchor_id: z9.string().min(1).meta({ ...Unrestricted3, readOnly: true }),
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
  drag_order_in_category: z9.number().int().default(0).meta(Unrestricted3),
  // Trigger config (populated based on category)
  moment: PlacementMomentSchema.nullable().optional().meta(Unrestricted3),
  surface_slot_id: z9.string().optional().meta(Unrestricted3),
  entitlement_id: z9.string().optional().meta(Unrestricted3),
  tier_threshold: z9.string().optional().meta(Unrestricted3),
  threshold_percent: ThresholdPercentField.optional().meta(Unrestricted3),
  trial_type: z9.enum(["free", "reverse"]).optional().meta(Unrestricted3),
  trigger_type: z9.string().optional().meta(Unrestricted3),
  trial_progress_percent: z9.number().min(0).max(100).optional().meta(Unrestricted3),
  days_before_end: z9.number().int().min(0).optional().meta(Unrestricted3),
  qualifier: PlacementQualifierSchema.optional().meta(Unrestricted3),
  activation_window_start: z9.string().datetime().optional().meta(Unrestricted3),
  activation_window_end: z9.string().datetime().optional().meta(Unrestricted3),
  /**
   * Slot default (ST-9991; placement-decision-rules.md §4.2, placements.md
   * §3.2 "Slot default" toggle): this Fixed placement is the default for its
   * inline slot and ranks last there. Exported as the Playbook's
   * `placements[].slot_default`.
   */
  slot_default: z9.boolean().default(false).meta(Unrestricted3),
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
var PlacementWarningCodeSchema = z9.enum(["threshold_not_emitted"]).meta(
  { id: "PlacementWarningCode", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementWarningSchema = z9.object({
  code: PlacementWarningCodeSchema.meta(Unrestricted3),
  message: z9.string().min(1).meta(Unrestricted3),
  /** Optional field path the warning relates to (e.g. `['threshold_percent']`). */
  path: z9.array(z9.union([z9.string(), z9.number().int()])).optional().meta(Unrestricted3)
}).meta(
  { id: "PlacementWarning", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementWriteResponseSchema = PlacementSchema.extend({
  warnings: z9.array(PlacementWarningSchema).optional().meta(Unrestricted3)
}).meta(
  {
    id: "PlacementWriteResponse",
    "x-revturbine-schema-persistence": Transient3,
    "x-revturbine-schema-exposure": External3
  }
);
var CtaObjectSchema = z9.object({
  label: z9.string().min(1).max(200).meta(Unrestricted3),
  cta_path_type: CtaPathTypeSchema.meta(Unrestricted3),
  config_fields: z9.record(z9.string(), z9.unknown()).default({}).meta(Unrestricted3),
  /** Semantic role; overrides the path default (ST-1425 REQ-2). */
  role: z9.string().optional().meta(Unrestricted3),
  /** Visual emphasis; overrides the derived default (ST-1425 REQ-4). */
  emphasis: z9.string().optional().meta(Unrestricted3)
}).meta(
  { id: "CtaObject", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 }
);
var PlacementPayloadSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z9.string().min(1).meta({ ...Unrestricted3, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted3, readOnly: true }),
  placement_id: z9.string().min(1).meta(Unrestricted3),
  drag_order: z9.number().int().default(0).meta(Unrestricted3),
  // Plan Filter (spec §3.1.1 Target): OR within each dimension, AND across.
  // Empty arrays = "All" (no filter). Cadence values mirror the selected
  // plans' Plan Variations (free-form strings, e.g. 'monthly' / 'annual').
  target_plan_ids: z9.array(z9.string()).default([]).meta(Unrestricted3),
  target_plan_billing_cadences: z9.array(z9.string()).default([]).meta(Unrestricted3),
  target_segments: z9.array(z9.string()).default([]).meta(Unrestricted3),
  // Optional slot targeting (spec §3.1.1 Surface & Content): empty = "any
  // compatible slot"; hidden for Fixed placements at the UI layer.
  surface_slot_ids: z9.array(z9.string()).default([]).meta(Unrestricted3),
  surface_template_id: z9.string().min(1).meta(Unrestricted3),
  content_fields: z9.record(z9.string(), z9.unknown()).default({}).meta(Unrestricted3),
  cta_list: z9.array(CtaObjectSchema).default([]).meta(Unrestricted3),
  email_delivery: PlacementEmailDeliverySchema.nullable().optional().meta(Unrestricted3),
  max_per_period: z9.number().int().min(0).nullable().default(null).meta(Unrestricted3),
  max_period_unit: PayloadCapPeriodSchema.default("session").meta(Unrestricted3),
  // Days a dismissed payload stays hidden. Null = no dismiss window: what
  // the importer stores for Access Gate and Fixed payloads, which ignore
  // the cooldown (VAL-PLC-06); other categories get 7 from the importer.
  // BL-0518 D-2.
  cooldown_after_dismiss_days: z9.number().int().min(0).nullable().default(null).meta(Unrestricted3),
  // Per-payload remind-me-later (defer) window override, in minutes. Null =
  // inherit the tenant default (`remindLaterMinutes`, 60). Plan 167 REQ-6 / Q-3.
  remind_later_minutes: z9.number().int().min(0).nullable().default(null).meta(Unrestricted3),
  recommendation_strategy: z9.enum(["next_tier_up", "best_value", "custom"]).optional().default("next_tier_up").meta(Unrestricted3),
  recommendation_plan_override: z9.string().optional().meta(Unrestricted3)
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
var SurfaceSlotStatusSchema = z9.enum(SURFACE_SLOT_STATUS_VALUES).meta({ id: "SurfaceSlotStatus", "x-revturbine-schema-persistence": Transient3, "x-revturbine-schema-exposure": External3 });
var SURFACE_SLOT_ROUTE_MAX_LENGTH = 512;
var SURFACE_SLOT_NAME_MAX_LENGTH = 200;
var SURFACE_SLOT_LABEL_MAX_LENGTH = 200;
var SURFACE_SLOT_DESCRIPTION_MAX_LENGTH = 2e3;
var SurfaceSlotKindSchema = z9.enum(["inline", "overlay", "gate"]);
var SurfaceSlotSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  surface_slot_handle: z9.string().min(1).max(200).meta(Unrestricted3),
  surface_type: SurfaceTypeSchema.meta(Unrestricted3),
  surface_template_ids: z9.array(z9.string()).default([]).meta(Unrestricted3),
  // The old field is still present in released SDK read contracts.
  surface_slot_category: z9.enum(["fixed", "gated", "triggered"]).default("fixed").meta(Unrestricted3),
  slot_kind: SurfaceSlotKindSchema.nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /** Timestamp of the evidence that set the kind, separate from the latest slot activity. */
  slot_kind_seen_at: z9.string().datetime().nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /** Authored email slot configuration. In-app discovery never sets this field. */
  channel: PlaybookEmailChannelSlotSchema.nullable().optional().meta(Unrestricted3),
  first_seen: z9.string().datetime().meta({ ...Unrestricted3, readOnly: true }),
  last_seen: z9.string().datetime().meta({ ...Unrestricted3, readOnly: true }),
  /**
   * The app route the slot rendered on (D-30, BL-0207): computed by the
   * SDK's React layer, carried on the slot events' `route` field, and
   * persisted here by ingestion-driven discovery — never by an SDK write.
   * A path only (`/projects/[projectId]`, `/billing/:id`): no origin, query
   * string or fragment, identifier-like segments templated. `null` when no
   * route was observed (non-browser producers, pre-BL-0207 SDKs).
   */
  route: z9.string().min(1).max(SURFACE_SLOT_ROUTE_MAX_LENGTH).nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /**
   * Discovery-owned: the latest sighting's slot name; never authored
   * (BL-0348). Carried on the slot events' `slot_name` field and persisted
   * here by ingestion-driven discovery — the most recent non-empty sighting
   * wins, and a sighting with no name never blanks a stored one. `null`
   * when no sighting has named the slot. Distinct from the Playbook's
   * authored `placement_slots[].label`, which it never feeds.
   */
  slot_name: z9.string().min(1).max(SURFACE_SLOT_NAME_MAX_LENGTH).nullable().optional().meta({ ...Unrestricted3, readOnly: true }),
  /**
   * Authored (ST-9989): the Playbook's label for the slot, its
   * `placement_slots[].label`. A slot is defined by the customer's app and
   * discovered; this is an annotation on it, not its configuration, and is
   * distinct from discovery's `slot_name`, which it never overwrites.
   * `null` when the Playbook has not labelled the slot.
   */
  label: z9.string().min(1).max(SURFACE_SLOT_LABEL_MAX_LENGTH).nullable().optional().meta(Unrestricted3),
  /**
   * Authored (ST-9989): the Playbook's description of the slot, its
   * `placement_slots[].description`. An annotation, like `label`. `null`
   * when the Playbook has not described the slot.
   */
  description: z9.string().max(SURFACE_SLOT_DESCRIPTION_MAX_LENGTH).nullable().optional().meta(Unrestricted3),
  status: SurfaceSlotStatusSchema.default("idle").meta(Unrestricted3),
  placement_count: z9.number().int().min(0).default(0).meta({ ...Unrestricted3, readOnly: true })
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
      requestParams: { query: z9.object({ environment_id: ProductKeyEnvironmentIdSchema.optional() }) },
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
      requestParams: { path: z9.object({ placementId: z9.string() }) },
      summary: "Get placement",
      tags: ["placements"],
      responses: { "200": { description: "Placement detail", content: { "application/json": { schema: PlacementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updatePlacement",
      requestParams: { path: z9.object({ placementId: z9.string() }) },
      summary: "Update placement",
      tags: ["placements"],
      requestBody: { required: true, content: { "application/json": { schema: PlacementWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: PlacementWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlacement",
      requestParams: { path: z9.object({ placementId: z9.string() }) },
      summary: "Delete placement",
      tags: ["placements"],
      responses: { "204": { description: "Deleted" }, default: { description: "Error", content: { "application/json": { schema: ErrorEnvelope } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placements", persistence: { table: "placementVersions", mode: "delete" } }
    })
  },
  "/api/placements/{placementId}/duplicate": {
    post: operation({
      operationId: "duplicatePlacement",
      requestParams: { path: z9.object({ placementId: z9.string() }) },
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
      requestBody: { required: true, content: { "application/json": { schema: z9.object({ category: PlacementCategorySchema, ids: z9.array(z9.string()) }) } } },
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
      requestParams: { path: z9.object({ placementId: z9.string() }), query: ListQueryParamsSchema },
      summary: "List placement payloads",
      tags: ["placements"],
      responses: { "200": { description: "Payload list", content: { "application/json": { schema: ListEnvelope(PlacementPayloadSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placement-payloads", persistence: { table: "placementPayloadVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPlacementPayload",
      requestParams: { path: z9.object({ placementId: z9.string() }) },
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
      requestParams: { path: z9.object({ payloadId: z9.string() }) },
      summary: "Update placement payload",
      tags: ["placements"],
      requestBody: { required: true, content: { "application/json": { schema: PayloadWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: PlacementPayloadSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "placement-payloads", persistence: { table: "placementPayloadVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlacementPayload",
      requestParams: { path: z9.object({ payloadId: z9.string() }) },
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
import { z as z16 } from "zod";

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
function builtinSegmentHandle(key, value) {
  return `${BUILTIN_SEGMENT_HANDLE_PREFIX}${key}.${value}`;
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
import { z as z10 } from "zod";
var { Unrestricted: Unrestricted4 } = DataClassification;
var { Persisted: Persisted3, Transient: Transient4 } = SchemaPersistence;
var { Internal: Internal3, External: External4 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS2 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PENDING_PLAYBOOK_FACETS2 = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: false
});
var UsagePeriodScopeSchema = z10.enum(["per_month", "per_year", "per_billing_period", "lifetime", "concurrent", "per_instance", "per_second", "per_minute", "per_hour", "per_6_hours", "per_day", "per_week"]).meta(
  { id: "UsagePeriodScope", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var UsageAllocationSchema = z10.enum(["account_pool", "per_instance", "per_user", "per_user_pooled"]).meta(
  { id: "UsageAllocation", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementGrantStatusSchema = z10.enum(ENTITLEMENT_STATUS_VALUES).meta(
  { id: "EntitlementGrantStatus", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementGrantSourceSchema = z10.enum(["rule", "user_context", "override"]).meta(
  { id: "EntitlementGrantSource", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EnforcementModeSchema = z10.enum(["hard_block", "block_with_upsell", "degrade", "allow_overage"]).meta(
  { id: "EnforcementMode", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementGrantSchema = z10.object({
  entitlement_id: z10.string().min(1).meta(Unrestricted4),
  entitlement_handle: z10.string().min(1).meta(Unrestricted4),
  status: EntitlementGrantStatusSchema.meta(Unrestricted4),
  limit: z10.number().optional().meta(Unrestricted4),
  used: z10.number().optional().meta(Unrestricted4),
  allocation: UsageAllocationSchema.optional().meta(Unrestricted4),
  enforcement: EnforcementModeSchema.optional().meta(Unrestricted4),
  /** How this grant was derived. */
  source: EntitlementGrantSourceSchema.optional().meta(Unrestricted4),
  // ── Derivation context (populated when source = 'rule') ──
  /** The plan that activated this rule-derived grant. */
  plan_id: z10.string().optional().meta(Unrestricted4),
  /** The segment that matched for this rule-derived grant. */
  segment_id: z10.string().optional().meta(Unrestricted4),
  /** The seat type that qualified this grant (when allocation is per-seat). */
  seat_type_id: z10.string().optional().meta(Unrestricted4),
  /** The entitlement rule id that produced this grant. */
  rule_id: z10.string().optional().meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementGrant",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External4,
    ...DataClassification.Operational
  }
);
var EntitlementGrantSetSchema = z10.object({
  account: z10.record(z10.string(), EntitlementGrantSchema).optional().meta(Unrestricted4),
  instance: z10.record(z10.string(), EntitlementGrantSchema).optional().meta(Unrestricted4),
  user: z10.record(z10.string(), EntitlementGrantSchema).optional().meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementGrantSet",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External4,
    ...DataClassification.Operational
  }
);
var RuleVisibilitySchema = z10.enum(["public", "non_public"]).meta(
  { id: "RuleVisibility", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleTargetKindSchema = z10.enum(["plan", "plan_variation", "addon", "addon_variation"]).meta(
  { id: "EntitlementRuleTargetKind", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleTargetSchema = z10.object({
  kind: EntitlementRuleTargetKindSchema.meta(Unrestricted4),
  id: z10.string().min(1).meta(Unrestricted4)
}).meta(
  { id: "EntitlementRuleTarget", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRulePeriodUnitSchema = z10.enum(["month", "day", "week", "quarter", "year", "billing_period", "hour", "six_hours"]).meta(
  { id: "EntitlementRulePeriodUnit", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z10.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  name: NameField.meta(Unrestricted4),
  handle: HandleField.refine((handle) => handle !== "all", { message: "The handle all is reserved for the catch-all Access Gate." }).meta(Unrestricted4),
  customer_facing_description: z10.string().max(500).optional().meta(Unrestricted4),
  type: EntitlementTypeSchema.meta(Unrestricted4),
  unit: z10.string().max(100).optional().meta(Unrestricted4),
  period_scope: UsagePeriodScopeSchema.optional().meta(Unrestricted4),
  allocation: UsageAllocationSchema.optional().meta(Unrestricted4),
  tier_definitions: z10.array(z10.object({
    name: z10.string(),
    handle: z10.string(),
    description: z10.string().optional()
  })).optional().meta(Unrestricted4),
  sort_order: z10.number().int().default(0).meta(Unrestricted4),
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
  anchor_id: z10.string().min(1).meta({ ...Unrestricted4, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted4, readOnly: true }),
  entitlement_id: z10.string().min(1).meta(Unrestricted4),
  targets: z10.array(EntitlementRuleTargetSchema).min(1).meta(Unrestricted4),
  // Segment scoping per spec §2.5: array of segment IDs interpreted with
  // intra-dimension OR + cross-dimension AND at evaluation time. The
  // dimensions registry resolves each ID → dimension. Empty array means
  // "match all users" (replaces the legacy 'all' sentinel).
  segment_ids: z10.array(z10.string()).default([]).meta(Unrestricted4),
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
  instance: z10.string().max(100).optional().meta(Unrestricted4),
  // Credits reset cadence ("refills every"): governs only the per-period
  // `allowance_value` refill. `billing_period` resolves at runtime to the
  // customer's Variation billing period; structural guard below. Absent means
  // one-time only — a `one_time_grant` with no recurring refill (plan 147
  // REQ-6; `on_purchase` retired from the enum).
  reset_period: EntitlementRulePeriodUnitSchema.optional().meta(Unrestricted4),
  // Type-specific fields (populated based on entitlement type)
  limit_value: z10.union([z10.number(), z10.literal("unlimited")]).optional().meta(Unrestricted4),
  enforcement: EnforcementModeSchema.optional().meta(Unrestricted4),
  // Usage-warning emitter (plan 138 REQ-13): the percent at which this rule
  // emits a usage-warning crossing event. 10% increments so a placement's
  // `threshold_percent` (same field type) can align with — "should match one
  // of those global values" (placement-studio-ui.md §3.4). Optional; a rule
  // with no warning threshold emits none.
  warning_threshold_percent: ThresholdPercentField.optional().meta(Unrestricted4),
  overage_price_ref: z10.string().optional().meta(Unrestricted4),
  grace_period_hours: z10.number().int().min(0).optional().meta(Unrestricted4),
  tier_value: z10.string().optional().meta(Unrestricted4),
  rate_value: z10.number().optional().meta(Unrestricted4),
  // One-time Grant (ST-3163, ruling Mark 2026-11-16; formerly `initial_grant`):
  // credits granted once, never repeated on a later reset. Input still accepts
  // the old name through `normalizeEntitlementRuleAliases` below; output,
  // export and generated types carry only this name.
  one_time_grant: z10.number().optional().meta(Unrestricted4),
  allowance_value: z10.union([z10.number(), z10.literal("unlimited")]).optional().meta(Unrestricted4),
  rollover_enabled: z10.boolean().optional().meta(Unrestricted4),
  // Ceiling on total balance — refills clipped, add-on top-ups bypass.
  // NOT NULL JSONB at the DB level; JSON-null value means "no ceiling."
  max_balance: z10.union([z10.number(), z10.literal("unlimited")]).nullable().default(null).meta(Unrestricted4),
  seat_type_id: z10.string().optional().meta(Unrestricted4),
  included_count: z10.union([z10.number().int(), z10.literal("unlimited")]).optional().meta(Unrestricted4),
  at_limit_behavior: z10.enum(["hard_cap", "auto_upgrade_at_renewal"]).optional().meta(Unrestricted4),
  stripe_metered_price_id: z10.string().optional().meta(Unrestricted4),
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
  enabled: z10.boolean().optional().meta(Unrestricted4),
  // How this rule partitions usage across the identity hierarchy. Rule-level in
  // the IR (`encode.ts` maps `r.allocation`); may default from the parent
  // entitlement's `allocation` when unset.
  allocation: UsageAllocationSchema.optional().meta(Unrestricted4),
  // Seat ceiling. null = unlimited (plan 72); the 999999 export sentinel maps
  // back to null at the compile boundary.
  max_seats: z10.union([z10.number(), z10.literal("unlimited")]).nullable().optional().meta(Unrestricted4),
  // price_per_unit content-rendering fields (OQ-7: persisted-and-rendered, NOT
  // evaluated — no IR/evaluator branch). `unit` derives from the entitlement;
  // `period` maps onto the existing `period_scope` column.
  amount_cents: z10.number().int().optional().meta(Unrestricted4),
  currency: z10.string().optional().meta(Unrestricted4)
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
var EntitlementRuleWarningCodeSchema = z10.enum(["one_time_period_mismatch"]).meta(
  { id: "EntitlementRuleWarningCode", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleWarningSchema = z10.object({
  code: EntitlementRuleWarningCodeSchema.meta(Unrestricted4),
  message: z10.string().min(1).meta(Unrestricted4),
  /** Optional dotted field path the warning relates to (e.g. `['targets']`). */
  path: z10.array(z10.union([z10.string(), z10.number().int()])).optional().meta(Unrestricted4)
}).meta(
  { id: "EntitlementRuleWarning", "x-revturbine-schema-persistence": Transient4, "x-revturbine-schema-exposure": External4 }
);
var EntitlementRuleWriteResponseSchema = EntitlementRuleSchema.extend({
  warnings: z10.array(EntitlementRuleWarningSchema).optional().meta(Unrestricted4)
}).meta(
  {
    id: "EntitlementRuleWriteResponse",
    "x-revturbine-schema-persistence": Transient4,
    "x-revturbine-schema-exposure": External4
  }
);
var EntitlementRuleVariantSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted4, readOnly: true }),
  rule_id: z10.string().min(1).meta(Unrestricted4),
  experiment_id: z10.string().min(1).meta(Unrestricted4),
  variant_name: z10.string().min(1).max(200).meta(Unrestricted4),
  is_control: z10.boolean().default(false).meta(Unrestricted4),
  override_fields: z10.record(z10.string(), z10.unknown()).default({}).meta(Unrestricted4)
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
      requestParams: { path: z10.object({ entitlementId: z10.string() }) },
      summary: "Get entitlement",
      tags: ["entitlements"],
      responses: { "200": { description: "Entitlement detail", content: { "application/json": { schema: EntitlementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateEntitlement",
      requestParams: { path: z10.object({ entitlementId: z10.string() }) },
      summary: "Update entitlement",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: EntitlementWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: EntitlementSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteEntitlement",
      requestParams: { path: z10.object({ entitlementId: z10.string() }) },
      summary: "Delete entitlement",
      tags: ["entitlements"],
      responses: { "204": { description: "Deleted" }, default: { description: "Error", content: { "application/json": { schema: ErrorEnvelope } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlements", persistence: { table: "entitlementVersions", mode: "delete" } }
    })
  },
  "/api/entitlements/{entitlementId}/rules": {
    get: operation({
      operationId: "listEntitlementRules",
      requestParams: { path: z10.object({ entitlementId: z10.string() }), query: ListQueryParamsSchema },
      summary: "List rules for entitlement",
      tags: ["entitlements"],
      responses: { "200": { description: "Rule list", content: { "application/json": { schema: ListEnvelope(EntitlementRuleSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createEntitlementRule",
      requestParams: { path: z10.object({ entitlementId: z10.string() }) },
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
      requestParams: { path: z10.object({ ruleId: z10.string() }) },
      summary: "Update entitlement rule",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: EntitlementRuleWriteSchema } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: EntitlementRuleWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteEntitlementRule",
      requestParams: { path: z10.object({ ruleId: z10.string() }) },
      summary: "Delete entitlement rule",
      tags: ["entitlements"],
      responses: { "204": { description: "Deleted" } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "delete" } }
    })
  },
  "/api/entitlement-rules/{ruleId}/duplicate": {
    post: operation({
      operationId: "duplicateEntitlementRule",
      requestParams: { path: z10.object({ ruleId: z10.string() }) },
      summary: "Duplicate entitlement rule",
      tags: ["entitlements"],
      responses: { "201": { description: "Duplicated", content: { "application/json": { schema: EntitlementRuleWriteResponseSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rules", persistence: { table: "entitlementRuleVersions", mode: "duplicate" } }
    })
  },
  "/api/entitlement-rules/{ruleId}/variants": {
    get: operation({
      operationId: "listEntitlementRuleVariants",
      requestParams: { path: z10.object({ ruleId: z10.string() }), query: ListQueryParamsSchema },
      summary: "List A/B variants for rule",
      tags: ["entitlements"],
      responses: { "200": { description: "Variant list", content: { "application/json": { schema: ListEnvelope(EntitlementRuleVariantSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rule-variants", persistence: { table: "entitlementRuleVariants", mode: "list" } }
    }),
    post: operation({
      operationId: "createEntitlementRuleVariant",
      requestParams: { path: z10.object({ ruleId: z10.string() }) },
      summary: "Create rule A/B variant",
      tags: ["entitlements"],
      requestBody: { required: true, content: { "application/json": { schema: toCreateSchema(EntitlementRuleVariantSchema) } } },
      responses: { "201": { description: "Created", content: { "application/json": { schema: EntitlementRuleVariantSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "entitlement-rule-variants", persistence: { table: "entitlementRuleVariants", mode: "create" } }
    })
  }
};

// scaffold/src/trials/models/schema.ts
import { z as z12 } from "zod";

// scaffold/src/core/storage-scope.ts
import { z as z11 } from "zod";
var storageOnly = { ...DataClassification.Operational, ...ServerOnly, readOnly: true };
var StoredEnvironmentIdField = z11.string().min(1).max(255).default("production").meta(storageOnly);
var BillingScopeKeyField = z11.string().regex(/^(production|env1:[0-9a-f]{64})$/).default("production").meta(storageOnly);

// scaffold/src/trials/models/schema.ts
var { Unrestricted: Unrestricted5 } = DataClassification;
var { Persisted: Persisted4, Transient: Transient5 } = SchemaPersistence;
var { Internal: Internal4 } = SchemaExposure;
var PLAYBOOK_SDK_FACETS3 = schemaFacets(SchemaContext.Playbook, { sdkInput: true });
var PENDING_PLAYBOOK_SDK_FACETS = schemaFacets(SchemaContext.Playbook, {
  inConfig: false,
  sdkInput: true
});
var TrialStatusSchema = z12.enum(["not_started", "active", "expired", "converted", "cancelled"]).meta(
  { id: "TrialStatus", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var TrialLimitTypeSchema = z12.enum(["time", "usage"]).meta(
  { id: "TrialLimitType", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var FreeTrialRuleCoreFieldsSchema = z12.object({
  name: NameField.meta(Unrestricted5),
  handle: HandleField.meta(Unrestricted5),
  // plan_id null = "All plans" — see plans-entitlements-studio-ui.md §2.4.1.
  plan_id: z12.string().nullable().optional().meta(Unrestricted5),
  segment_id: z12.string().nullable().optional().meta(Unrestricted5),
  // Defaults to 'time' so every pre-existing rule keeps its current
  // duration-based semantics. Set to 'usage' to scope the trial by
  // consumption of `usage_entitlement_handle` up to
  // `usage_limit_value`; the time fields below are then ignored.
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted5),
  // Time-based: rule is skipped at runtime when null/blank. The
  // Default Trial Length global was removed (no fallback exists).
  duration_days: z12.number().int().min(1).max(365).nullable().optional().meta(Unrestricted5),
  grace_period_days: z12.number().int().min(0).default(0).meta(Unrestricted5),
  // Usage-based: the entitlement whose consumption gates the trial,
  // and the cap. Both required when `trial_limit_type === 'usage'`;
  // otherwise ignored. Cross-field validation is done at the API
  // boundary (web app's POST handler) rather than here so partial
  // drafts stay round-trippable.
  usage_entitlement_handle: z12.string().min(1).optional().meta(Unrestricted5),
  usage_limit_value: z12.number().int().min(1).optional().meta(Unrestricted5),
  require_payment_method: z12.boolean().default(false).meta(Unrestricted5),
  auto_convert: z12.boolean().default(true).meta(Unrestricted5),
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
  convert_to_plan_id: z12.string().optional().meta(Unrestricted5),
  fallback_plan_id: z12.string().optional().meta(Unrestricted5),
  limit_per_customer: z12.number().int().min(1).default(1).meta(Unrestricted5),
  is_active: z12.boolean().default(true).meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
});
var FreeTrialRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z12.string().min(1).meta({ ...Unrestricted5, readOnly: true })
}).merge(FreeTrialRuleCoreFieldsSchema).meta(
  { id: "FreeTrialRule", "x-revturbine-schema-persistence": Persisted4, "x-revturbine-schema-exposure": Internal4, ...PLAYBOOK_SDK_FACETS3, ...namedIdentity() }
);
var FreeTrialRuleAnchorSchema = makeAnchor("FreeTrialRuleAnchor");
var ReverseTrialStartPolicySchema = z12.enum(["signup", "first_premium_access", "manual"]).meta(
  { id: "ReverseTrialStartPolicy", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var ReverseTrialRuleCoreFieldsSchema = z12.object({
  name: NameField.meta(Unrestricted5),
  handle: HandleField.meta(Unrestricted5),
  premium_plan_id: z12.string().min(1).meta(Unrestricted5),
  fallback_plan_id: z12.string().min(1).meta(Unrestricted5),
  segment_id: z12.string().nullable().optional().meta(Unrestricted5),
  trial_limit_type: TrialLimitTypeSchema.default("time").meta(Unrestricted5),
  duration_days: z12.number().int().min(1).max(365).nullable().optional().meta(Unrestricted5),
  usage_entitlement_handle: z12.string().min(1).optional().meta(Unrestricted5),
  usage_limit_value: z12.number().int().min(1).optional().meta(Unrestricted5),
  start_policy: ReverseTrialStartPolicySchema.default("signup").meta(Unrestricted5),
  show_upgrade_prompt_at_day: z12.number().int().min(0).optional().meta(Unrestricted5),
  entitlements_during_trial: z12.array(z12.string()).default([]).meta(Unrestricted5),
  is_active: z12.boolean().default(true).meta(Unrestricted5),
  metadata: MetadataField.meta(Unrestricted5)
});
var ReverseTrialRuleSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z12.string().min(1).meta({ ...Unrestricted5, readOnly: true })
}).merge(ReverseTrialRuleCoreFieldsSchema).meta(
  { id: "ReverseTrialRule", "x-revturbine-schema-persistence": Persisted4, "x-revturbine-schema-exposure": Internal4, ...PLAYBOOK_SDK_FACETS3, ...namedIdentity() }
);
var ReverseTrialRuleAnchorSchema = makeAnchor("ReverseTrialRuleAnchor");
var TrialLimitPolicySchema = z12.enum(["1_per_lifetime", "1_per_plan", "1_per_year", "unlimited"]).meta(
  { id: "TrialLimitPolicy", "x-revturbine-schema-persistence": Transient5, "x-revturbine-schema-exposure": Internal4 }
);
var TrialEligibilityScopeSchema = z12.enum(["per_customer", "per_email_domain"]).meta(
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
  customer_id: z12.string().min(1).meta(Unrestricted5),
  rule_id: z12.string().min(1).meta(Unrestricted5),
  rule_type: z12.enum(["free_trial", "reverse_trial"]).meta(Unrestricted5),
  plan_id: z12.string().min(1).meta(Unrestricted5),
  status: TrialStatusSchema.default("active").meta(Unrestricted5),
  started_at: z12.string().datetime().meta({ ...Unrestricted5, readOnly: true }),
  /**
   * Time-based expiry. Required for time-based trials; null for
   * pure usage-based trials (which expire when consumption crosses
   * `usage_limit_value` regardless of clock time).
   */
  expires_at: z12.string().datetime().nullable().optional().meta(Unrestricted5),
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
  usage_entitlement_handle: z12.string().min(1).optional().meta(Unrestricted5),
  /**
   * Snapshot of the rule's `usage_limit_value`. Persisted so
   * mid-trial limit changes on the rule don't shrink/expand a
   * user's in-flight trial.
   */
  usage_limit_value: z12.number().int().min(1).optional().meta(Unrestricted5),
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
  trial_episode_id: z12.string().min(1).nullable().optional().meta(Unrestricted5),
  /**
   * The Stripe subscription this episode belongs to — the binding
   * that lets a Stripe fact resolve one episode without guessing
   * (BL-0245 carried this in `metadata.stripe_subscription_id`).
   * Nullable because a trial need not originate from Stripe at all.
   */
  stripe_subscription_id: z12.string().min(1).nullable().optional().meta(Unrestricted5),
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
      requestParams: { path: z12.object({ ruleId: z12.string() }) },
      summary: "Get free trial rule",
      tags: ["trials"],
      responses: { "200": { description: "Free trial rule", content: { "application/json": { schema: FreeTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateFreeTrialRule",
      requestParams: { path: z12.object({ ruleId: z12.string() }) },
      summary: "Update free trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: FreeTrialRuleSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: FreeTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-rules", persistence: { table: "freeTrialRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteFreeTrialRule",
      requestParams: { path: z12.object({ ruleId: z12.string() }) },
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
      requestParams: { path: z12.object({ ruleId: z12.string() }) },
      summary: "Get reverse trial rule",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial rule", content: { "application/json": { schema: ReverseTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateReverseTrialRule",
      requestParams: { path: z12.object({ ruleId: z12.string() }) },
      summary: "Update reverse trial rule",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: ReverseTrialRuleSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: ReverseTrialRuleSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-rules", persistence: { table: "reverseTrialRuleVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteReverseTrialRule",
      requestParams: { path: z12.object({ ruleId: z12.string() }) },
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
      requestParams: { path: z12.object({ settingsId: z12.string() }) },
      summary: "Get free trial settings",
      tags: ["trials"],
      responses: { "200": { description: "Free trial settings", content: { "application/json": { schema: FreeTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "free-trial-settings", persistence: { table: "freeTrialSettings", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateFreeTrialSettings",
      requestParams: { path: z12.object({ settingsId: z12.string() }) },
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
      requestParams: { path: z12.object({ settingsId: z12.string() }) },
      summary: "Get reverse trial settings",
      tags: ["trials"],
      responses: { "200": { description: "Reverse trial settings", content: { "application/json": { schema: ReverseTrialSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "reverse-trial-settings", persistence: { table: "reverseTrialSettings", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateReverseTrialSettings",
      requestParams: { path: z12.object({ settingsId: z12.string() }) },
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
      requestParams: { path: z12.object({ instanceId: z12.string() }) },
      summary: "Get trial instance",
      tags: ["trials"],
      responses: { "200": { description: "Trial instance", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "get" } }
    })
  },
  "/api/trials/instances/{instanceId}/cancel": {
    post: operation({
      operationId: "cancelTrialInstance",
      requestParams: { path: z12.object({ instanceId: z12.string() }) },
      summary: "Cancel an active trial",
      tags: ["trials"],
      responses: { "200": { description: "Cancelled", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "update" } }
    })
  },
  "/api/trials/instances/{instanceId}/convert": {
    post: operation({
      operationId: "convertTrialInstance",
      requestParams: { path: z12.object({ instanceId: z12.string() }) },
      summary: "Convert trial to paid subscription",
      tags: ["trials"],
      requestBody: { required: true, content: { "application/json": { schema: z12.object({ plan_id: z12.string().optional() }) } } },
      responses: { "200": { description: "Converted", content: { "application/json": { schema: TrialInstanceSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "trial-instances", persistence: { table: "trialInstances", mode: "update" } }
    })
  }
};

// scaffold/src/plans/models/schema.ts
import { z as z15 } from "zod";

// scaffold/src/core/content-digest.ts
import { z as z13 } from "zod";
var sha256HexField = z13.string().regex(/^[a-f0-9]{64}$/, "sha256 must be 64-char lowercase hex");

// scaffold/src/core/environment/http-contract.ts
import { z as z14 } from "zod";
var errorBody = z14.object({
  error: z14.string(),
  details: z14.unknown().optional(),
  "x-request-id": z14.string()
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
var PlanVisibilitySchema = z15.enum(["public", "unlisted", "legacy"]).meta(
  {
    id: "PlanVisibility",
    "x-revturbine-schema-persistence": Transient6,
    "x-revturbine-schema-exposure": External5
  }
);
var PricingModelSchema = z15.enum(["flat", "per_unit", "tiered", "metered"]).meta(
  {
    id: "PricingModel",
    "x-revturbine-schema-persistence": Transient6,
    "x-revturbine-schema-exposure": External5
  }
);
var PriceSourceSchema = z15.enum(["stripe", "static", "clerk"]).meta(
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
  anchor_id: z15.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  name: NameField.meta(Unrestricted6),
  handle: HandleField.meta(Unrestricted6),
  tier_position: z15.number().int().min(0).default(0).meta(Unrestricted6),
  sort_order: z15.number().int().default(0).meta(Unrestricted6),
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
  anchor_id: z15.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted6, readOnly: true }),
  plan_id: z15.string().min(1).meta(Unrestricted6),
  billing_period: z15.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted6),
  segment_id: z15.string().nullable().default(null).meta(Unrestricted6),
  price_amount: z15.number().min(0).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted6),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted6),
  // Soft reference → StripePrice.stripe_price_id (the backend Stripe-price mirror).
  // No DB foreign key: stripe_price_id lives on the append-only version tables and
  // a hard FK would block plan-122 price-deletion sync (plan 118 FK decision, devkit #472).
  stripe_price_id: z15.string().optional().meta(Unrestricted6),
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
  anchor_id: z15.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  name: NameField.meta(Unrestricted6),
  handle: HandleField.meta(Unrestricted6),
  sort_order: z15.number().int().default(0).meta(Unrestricted6),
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
  anchor_id: z15.string().min(1).meta({ ...Unrestricted6, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted6, readOnly: true }),
  addon_id: z15.string().min(1).meta(Unrestricted6),
  // 'one_time' is first-class — Stripe one-time Prices (credit packs,
  // expansion packages) bind here without coercion to 'custom'.
  billing_period: z15.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted6),
  segment_id: z15.string().nullable().default(null).meta(Unrestricted6),
  price_amount: z15.number().min(0).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted6),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted6),
  // Soft reference → StripePrice.stripe_price_id (the backend Stripe-price mirror).
  // No DB foreign key: stripe_price_id lives on the append-only version tables and
  // a hard FK would block plan-122 price-deletion sync (plan 118 FK decision, devkit #472).
  stripe_price_id: z15.string().optional().meta(Unrestricted6),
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
var StripePriceBillingPeriodSchema = z15.enum(["monthly", "annual", "one_time", "custom"]).meta({
  id: "StripePriceBillingPeriod",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": External5
});
var StripePriceSchema = IdField.merge(TimestampFields).merge(TenantIdField).extend({
  stripe_price_id: z15.string().min(1).meta(Unrestricted6),
  stripe_product_id: z15.string().min(1).meta(Unrestricted6),
  billing_period: StripePriceBillingPeriodSchema.meta(Unrestricted6),
  unit_amount_cents: z15.number().int().min(0).nullable().default(null).meta(Financial),
  currency: CurrencySchema.meta(Financial),
  pricing_model: PricingModelSchema.meta(Unrestricted6),
  nickname: z15.string().nullable().default(null).meta(Unrestricted6),
  // Placeholder/seed price (demo or pre-integration tenants) vs a real
  // Stripe-synced mirror row. Migration backfills existing seed rows to true.
  is_mock: z15.boolean().default(false).meta(Unrestricted6),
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
var FamilyRowReferenceSchema = z15.strictObject({
  anchor_id: PlanSchema.shape.anchor_id.meta({ ...Unrestricted6, readOnly: false }),
  expected_revision: z15.strictObject({
    id: IdField.shape.id.meta({ ...Unrestricted6, readOnly: false }),
    updated_at: TimestampFields.shape.updated_at.meta({ ...Unrestricted6, readOnly: false }),
    digest: sha256HexField.meta({ ...Unrestricted6, description: "SHA-256 of the observed version row, supplied by the server." })
  })
});
function familyPatchSchema(schema) {
  const fields = Object.entries(schema.shape).map(([key, field]) => [
    key,
    z15.optional(field instanceof z15.ZodDefault ? field.removeDefault() : field)
  ]);
  return z15.strictObject(Object.fromEntries(fields));
}
function familySaveSchema(kind, parentCreate, parentWrite, variationCreate, variationWrite) {
  return z15.strictObject({
    kind: z15.literal(kind),
    parent: z15.discriminatedUnion("action", [
      z15.strictObject({ action: z15.literal("create"), body: parentCreate.strict() }),
      FamilyRowReferenceSchema.extend({ action: z15.literal("update"), body: familyPatchSchema(parentWrite) })
    ]),
    variations: z15.strictObject({
      create: z15.array(variationCreate.strict()),
      update: z15.array(FamilyRowReferenceSchema.extend({ body: familyPatchSchema(variationWrite) })),
      remove: z15.array(FamilyRowReferenceSchema)
    })
  });
}
var PlanFamilySaveRequestSchema = z15.discriminatedUnion("kind", [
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
var PlanFamilySaveReceiptSchema = z15.object({
  kind: z15.enum(["plan", "addon"]),
  anchor_id: PlanSchema.shape.anchor_id
}).meta({
  id: "PlanFamilySaveReceipt",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var PlanFamilyKindSchema = z15.enum(["plan", "addon"]);
var PlanFamilyReadPathSchema = z15.object({
  kind: PlanFamilyKindSchema,
  anchorId: FamilyRowReferenceSchema.shape.anchor_id
}).meta({
  id: "PlanFamilyReadPath",
  "x-revturbine-schema-persistence": Transient6,
  "x-revturbine-schema-exposure": SchemaExposure.Internal
});
var PlanFamilyReadQuerySchema = z15.object({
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
  return z15.object({
    kind: z15.literal(kind),
    draft_id: IdField.shape.id.nullable(),
    parent: familyVersionSchema(parent),
    variations: z15.array(familyVersionSchema(variation))
  });
}
var PlanFamilyReadResponseSchema = z15.object({
  item: z15.discriminatedUnion("kind", [
    familyReadSchema(
      "plan",
      PlanWriteSchema,
      z15.object({
        ...PlanVariationWriteSchema.omit({ plan_id: true }).shape,
        handle: HandleField,
        stripe_price_id: PlanVariationSchema.shape.stripe_price_id.nullable()
      })
    ),
    familyReadSchema(
      "addon",
      AddOnWriteSchema,
      z15.object({
        ...AddOnVariationWriteSchema.omit({ addon_id: true }).shape,
        handle: HandleField,
        stripe_price_id: AddOnVariationSchema.shape.stripe_price_id.nullable()
      })
    )
  ]),
  "x-request-id": z15.string()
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
      requestParams: { path: z15.object({ planId: z15.string() }) },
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
      requestParams: { path: z15.object({ planId: z15.string() }) },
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
      requestParams: { path: z15.object({ planId: z15.string() }) },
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
      requestBody: { required: true, content: { "application/json": { schema: z15.object({ ids: z15.array(z15.string()) }) } } },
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
      requestParams: { path: z15.object({ planId: z15.string() }), query: ListQueryParamsSchema },
      summary: "List plan variations",
      tags: ["plans"],
      responses: { "200": { description: "Plan variations", content: { "application/json": { schema: ListEnvelope(PlanVariationSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createPlanVariation",
      requestParams: { path: z15.object({ planId: z15.string() }) },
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
      requestParams: { path: z15.object({ variationId: z15.string() }) },
      summary: "Get plan variation by ID",
      tags: ["plans"],
      responses: { "200": { description: "Plan variation detail", content: { "application/json": { schema: PlanVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updatePlanVariation",
      requestParams: { path: z15.object({ variationId: z15.string() }) },
      summary: "Update plan variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: PlanVariationWriteSchema } } },
      responses: { "200": { description: "Updated plan variation", content: { "application/json": { schema: PlanVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "plan-variations", persistence: { table: "planVariationVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePlanVariation",
      requestParams: { path: z15.object({ variationId: z15.string() }) },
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
      requestParams: { path: z15.object({ addonId: z15.string() }) },
      summary: "Get add-on by ID",
      tags: ["plans"],
      responses: { "200": { description: "Add-on detail", content: { "application/json": { schema: AddOnSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateAddOn",
      requestParams: { path: z15.object({ addonId: z15.string() }) },
      summary: "Update add-on",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: AddOnWriteSchema } } },
      responses: { "200": { description: "Updated add-on", content: { "application/json": { schema: AddOnSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addons", persistence: { table: "addonVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteAddOn",
      requestParams: { path: z15.object({ addonId: z15.string() }) },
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
      requestParams: { path: z15.object({ addonId: z15.string() }), query: ListQueryParamsSchema },
      summary: "List add-on variations",
      tags: ["plans"],
      responses: { "200": { description: "Add-on variations", content: { "application/json": { schema: ListEnvelope(AddOnVariationSchema) } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "list" } }
    }),
    post: operation({
      operationId: "createAddOnVariation",
      requestParams: { path: z15.object({ addonId: z15.string() }) },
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
      requestParams: { path: z15.object({ variationId: z15.string() }) },
      summary: "Get add-on variation by ID",
      tags: ["plans"],
      responses: { "200": { description: "Add-on variation detail", content: { "application/json": { schema: AddOnVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateAddOnVariation",
      requestParams: { path: z15.object({ variationId: z15.string() }) },
      summary: "Update add-on variation",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: AddOnVariationWriteSchema } } },
      responses: { "200": { description: "Updated variation", content: { "application/json": { schema: AddOnVariationSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "addon-variations", persistence: { table: "addonVariationVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteAddOnVariation",
      requestParams: { path: z15.object({ variationId: z15.string() }) },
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
      requestParams: { path: z15.object({ id: z15.string() }) },
      summary: "Get Stripe price by ID",
      tags: ["plans"],
      responses: { "200": { description: "Stripe price detail", content: { "application/json": { schema: StripePriceSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "get" } }
    }),
    patch: operation({
      operationId: "updateStripePrice",
      requestParams: { path: z15.object({ id: z15.string() }) },
      summary: "Update Stripe price",
      tags: ["plans"],
      requestBody: { required: true, content: { "application/json": { schema: StripePriceWriteSchema } } },
      responses: { "200": { description: "Updated Stripe price", content: { "application/json": { schema: StripePriceSchema } } } },
      "x-revturbine-operation": { exposure: "external", resource: "stripe-prices", persistence: { table: "stripePrices", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteStripePrice",
      requestParams: { path: z15.object({ id: z15.string() }) },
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
  anchor_id: z16.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  name: NameField.meta(Unrestricted7),
  handle: HandleField.meta(Unrestricted7),
  description: DescriptionField.meta(Unrestricted7),
  is_default: z16.boolean().default(false).meta(Unrestricted7),
  /**
   * Buyer Role (plans-entitlements-studio-ui.md §2.6.1): whether a user
   * holding this seat type can purchase, upgrade or manage billing. Drives
   * the built-in Buyer Role segment dimension (plan 279): a user's resolved
   * seat type delivers `buyer_role = buyer` when this is true and
   * `non_buyer` when false. Authored with the seat-based entitlement as
   * Playbook configuration (D-36); never a per-user value.
   */
  is_buyer: z16.boolean().default(false).meta(Unrestricted7),
  entitlement_ids: z16.array(z16.string()).default([]).meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "SeatType", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_FACETS3, ...namedIdentity() }
);
var SeatTypeAnchorSchema = makeAnchor("SeatTypeAnchor");
var PERSONALIZATION_TOKEN_FALLBACK_MAX_LENGTH = 200;
var PersonalizationTokenSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta(Unrestricted7),
  label: z16.string().min(1).meta(Unrestricted7),
  description: z16.string().nullable().default(null).meta(Unrestricted7),
  category: z16.enum(["user", "plan", "usage", "trial", "billing", "promotion", "custom"]).meta(Unrestricted7),
  data_source: z16.string().nullable().default(null).meta(Unrestricted7),
  example_value: z16.string().nullable().default(null).meta(Unrestricted7),
  value_map: z16.record(z16.string(), z16.string()).default({}).meta(Unrestricted7),
  format: z16.enum(["string", "number", "currency", "percentage", "date"]).nullable().default(null).meta(Unrestricted7),
  /**
   * What a message shows when this variable has no usable value: missing, or
   * older than its freshness window (ST-11960). `null` (the default) is
   * WITHHOLD: the message is not shown or sent. A string is shown in the
   * variable's place. Plain text; the renderer escapes it like any value.
   */
  fallback: z16.string().max(PERSONALIZATION_TOKEN_FALLBACK_MAX_LENGTH).nullable().default(null).meta(Unrestricted7),
  /**
   * The oldest a server-held value may be and still fill this variable, in
   * seconds (ST-1818). It tightens the slot's own freshness window, never
   * loosens it: the stricter window applies. `null` (the default) is the
   * slot's window alone.
   */
  max_age_seconds: z16.number().int().positive().nullable().default(null).meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "PersonalizationToken", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_FACETS3, ...namedIdentity() }
);
var PersonalizationTokenAnchorSchema = makeAnchor("PersonalizationTokenAnchor");
var ObjectiveSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta(Unrestricted7),
  name: NameField.meta(Unrestricted7),
  description: DescriptionField.meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "Objective", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PLAYBOOK_AUTHORING_FACETS2, ...namedIdentity() }
);
var ObjectiveAnchorSchema = makeAnchor("ObjectiveAnchor");
var OnboardingStateSchema = z16.enum(["not_started", "started", "details_submitted", "charges_enabled", "activated", "deauthorized"]).meta({ id: "OnboardingState", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 });
var StripeIntegrationConfigSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  handle: HandleField.meta({ ...Unrestricted7, readOnly: true }),
  stripe_account_id: z16.string().min(1).meta(Unrestricted7),
  live_mode: z16.boolean().default(false).meta(Unrestricted7),
  /** Funnel state for the Connect onboarding pipeline. */
  onboarding_state: OnboardingStateSchema.default("not_started").meta({ ...Unrestricted7, readOnly: true }),
  /** Connect onboarding status — tracks whether hosted onboarding is complete. */
  onboarding_complete: z16.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  /** Whether the connected account can process charges (read from Stripe). */
  charges_enabled: z16.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  /** Whether the connected account has details submitted (read from Stripe). */
  details_submitted: z16.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  /** Whether the connected account can receive payouts (read from Stripe). */
  payouts_enabled: z16.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  webhook_secret_set: z16.boolean().default(false).meta({ ...Unrestricted7, readOnly: true }),
  sync_products: z16.boolean().default(true).meta(Unrestricted7),
  sync_prices: z16.boolean().default(true).meta(Unrestricted7),
  sync_subscriptions: z16.boolean().default(true).meta(Unrestricted7),
  sync_invoices: z16.boolean().default(false).meta(Unrestricted7),
  default_currency: z16.string().length(3).default("USD").meta(Unrestricted7),
  tax_behavior: z16.enum(["inclusive", "exclusive", "unspecified"]).default("unspecified").meta(Unrestricted7),
  /** ISO timestamp of the last successful full data sync from Stripe. */
  last_sync_at: z16.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "StripeIntegrationConfig", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...BILLING_FACETS2, ...mintedIdentity() }
);
var BrandingConfigSchema = z16.object({
  theme: z16.record(z16.string(), z16.unknown()).optional().meta(Unrestricted7),
  workspace_name: z16.string().optional().meta(Unrestricted7),
  logo_url: z16.string().optional().meta(Unrestricted7),
  support_email: z16.string().optional().meta(Unrestricted7)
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
  entitlement_id: z16.string().min(1).meta(Unrestricted7),
  meter_key: z16.string().min(1).max(100).meta(Unrestricted7),
  aggregation_type: z16.enum(["sum", "count", "max", "last_value"]).default("sum").meta(Unrestricted7),
  reset_period: z16.enum(["none", "daily", "weekly", "monthly", "yearly"]).default("monthly").meta(Unrestricted7),
  stripe_meter_id: z16.string().nullable().default(null).meta(Unrestricted7),
  is_active: z16.boolean().default(true).meta(Unrestricted7),
  metadata: MetadataField.meta(Unrestricted7)
}).meta(
  { id: "MeteringConfig", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...METERING_FACETS, ...mintedIdentity() }
);
var EnforcementActionSchema = z16.enum(["block", "warn", "downgrade", "throttle", "notify_admin", "custom"]).meta(
  { id: "EnforcementAction", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var UsageEnforcementSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted7, readOnly: true }),
  entitlement_id: z16.string().min(1).meta(Unrestricted7),
  soft_limit_percent: z16.number().min(0).max(100).default(80).meta(Unrestricted7),
  hard_limit_percent: z16.number().min(0).max(100).default(100).meta(Unrestricted7),
  soft_limit_action: EnforcementActionSchema.default("warn").meta(Unrestricted7),
  hard_limit_action: EnforcementActionSchema.default("block").meta(Unrestricted7),
  grace_period_hours: z16.number().int().min(0).default(0).meta(Unrestricted7),
  notification_channels: z16.array(z16.enum(["email", "in_app", "webhook"])).default(["in_app"]).meta(Unrestricted7),
  is_active: z16.boolean().default(true).meta(Unrestricted7)
}).meta(
  { id: "UsageEnforcementSettings", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_SDK_FACETS2, ...mintedIdentity() }
);
var UsageEnforcementSettingsAnchorSchema = makeAnchor("UsageEnforcementSettingsAnchor");
var PlacementSettingsCapRuleGroupItemSchema = z16.object({
  kind: z16.enum(["template", "slot"]).meta(Unrestricted7),
  id: z16.string().min(1).meta(Unrestricted7),
  label: z16.string().min(1).optional().meta(Unrestricted7)
}).meta(
  { id: "PlacementSettingsCapRuleGroupItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementSettingsCapRuleSchema = z16.object({
  id: z16.string().min(1).meta(Unrestricted7),
  group: z16.array(PlacementSettingsCapRuleGroupItemSchema).min(1).meta(Unrestricted7),
  cap: z16.object({
    count: z16.number().int().min(1).meta(Unrestricted7),
    period: z16.enum(["session", "day", "week", "month"]).meta(Unrestricted7)
  }).meta(Unrestricted7)
}).meta(
  { id: "PlacementSettingsCapRule", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementTestModeSchema = z16.enum(["off", "test_users", "all_traffic"]).meta(
  { id: "PlacementTestMode", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementSettingsCapStateSchema = z16.object({
  capRules: z16.array(PlacementSettingsCapRuleSchema).default([]).meta(Unrestricted7),
  sessionCooldownMinutes: z16.number().int().min(0).default(30).meta(Unrestricted7),
  // Tenant-level default remind-me-later (defer) window, in minutes. A
  // per-payload `remind_later_minutes` overrides it when set (plan 167 REQ-6,
  // Q-3). Rides in this global_frequency_cap jsonb wrapper — no column/`.fbs`.
  remindLaterMinutes: z16.number().int().min(0).default(60).meta(Unrestricted7),
  testMode: PlacementTestModeSchema.default("off").meta(Unrestricted7)
}).meta(
  { id: "PlacementSettingsCapState", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": Internal5 }
);
var PlacementSettingsSchema = IdField.merge(TimestampFields).merge(TenantIdField).merge(AnchorFields).merge(VersionFields).extend({
  anchor_id: z16.string().min(1).meta({ ...Unrestricted7, readOnly: true }),
  handle: HandleField.meta({ ...Unrestricted7, readOnly: true }),
  global_frequency_cap: PlacementSettingsCapStateSchema.nullable().default(null).meta(Unrestricted7),
  // Legacy companion column kept for migration continuity. The new
  // wrapper-object encoding above carries period information per
  // cap rule; this column is always null in v0.1.20+ writes.
  global_frequency_cap_period: z16.enum(["hour", "day", "week", "month", "session"]).nullable().default(null).meta(Unrestricted7),
  suppress_for_paid: z16.boolean().default(false).meta(Unrestricted7),
  suppress_for_trial: z16.boolean().default(false).meta(Unrestricted7),
  // `default_dismiss_cooldown_hours` removed (plan 167 Q-2): the dismiss
  // cooldown is defined per-payload in days (`cooldown_after_dismiss_days`).
  allow_stacking: z16.boolean().default(false).meta(Unrestricted7),
  priority_collision_strategy: z16.enum(["highest_priority", "most_recent", "random"]).default("highest_priority").meta(Unrestricted7)
}).meta(
  { id: "PlacementSettings", "x-revturbine-schema-persistence": Persisted6, "x-revturbine-schema-exposure": Internal5, ...PENDING_PLAYBOOK_SDK_FACETS2, ...mintedIdentity() }
);
var PlacementSettingsAnchorSchema = makeAnchor("PlacementSettingsAnchor");
var SegmentModeSchema = z16.enum(SEGMENT_MODES).meta(
  { id: "SegmentMode", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigSegmentsItemPredicatesItemSchema = z16.object({
  field: z16.string().min(1).meta(Unrestricted7),
  operator: z16.enum(["eq", "neq", "gt", "lt", "gte", "lte", "contains", "in"]).meta(Unrestricted7),
  value: z16.string().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSegmentsItemPredicatesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigSegmentsItemSchema = z16.object({
  // Plan 120 TASK-4: the config carries the handle as its sole logical
  // identifier — the redundant config-level `id` is dropped. The physical
  // UUID primary key stays in the persisted (Drizzle) row, never the config.
  name: z16.string().min(1).meta(Unrestricted7),
  handle: z16.string().min(1).meta(Unrestricted7),
  predicates: z16.array(RevTurbineConfigSegmentsItemPredicatesItemSchema).optional().meta(Unrestricted7),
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
  dimension_id: z16.string().optional().meta(Unrestricted7),
  // Experiment enrollment carries the canonical, version-stable handle.
  experiment_handle: z16.string().min(1).optional().meta(Unrestricted7),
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
var RevTurbineConfigPlansItemSchema = z16.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z16.string().min(1).meta(Unrestricted7),
  name: z16.string().min(1).meta(Unrestricted7),
  tier_position: z16.number().int().min(0).default(0).meta(Unrestricted7),
  sort_order: z16.number().int().min(0).default(0).meta(Unrestricted7),
  // Plan-level visibility (to_do/91 Part B). Lives on the plan, not a
  // priced variation, so a free/custom tier with no variation can still be
  // marked unlisted/legacy and round-trip. Variations may still carry their
  // own visibility for per-price overrides; this is the plan's default.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlansItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigAddonsItemSchema = z16.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z16.string().min(1).meta(Unrestricted7),
  name: z16.string().min(1).meta(Unrestricted7),
  sort_order: z16.number().int().min(0).default(0).meta(Unrestricted7),
  // Add-on visibility (to_do/91 Part B) — same rationale as plans: metadata,
  // not price, so it lives in the config independent of addon_variations.
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigAddonsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlanVariationsItemSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  plan_handle: z16.string().min(1).meta(Unrestricted7),
  billing_period: z16.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted7),
  segment_handle: z16.string().nullable().default(null).meta(Unrestricted7),
  price_amount: z16.number().min(0).meta(Unrestricted7),
  currency: CurrencySchema.meta(Unrestricted7),
  pricing_model: PricingModelSchema.meta(Unrestricted7),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7),
  stripe_price_id: z16.string().nullable().default(null).meta(Unrestricted7),
  price_source: PriceSourceSchema.meta(Unrestricted7)
}).refine(isValidClerkPlanVariation, { message: "Clerk variations require monthly or annual billing and no Stripe price ID.", path: ["price_source"] }).meta(
  { id: "RevTurbineConfigPlanVariationsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigAddonVariationsItemSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  addon_handle: z16.string().min(1).meta(Unrestricted7),
  billing_period: z16.enum(["monthly", "annual", "one_time", "custom"]).meta(Unrestricted7),
  segment_handle: z16.string().nullable().default(null).meta(Unrestricted7),
  price_amount: z16.number().min(0).meta(Unrestricted7),
  currency: CurrencySchema.meta(Unrestricted7),
  pricing_model: PricingModelSchema.meta(Unrestricted7),
  visibility: PlanVisibilitySchema.default("public").meta(Unrestricted7),
  stripe_price_id: z16.string().nullable().default(null).meta(Unrestricted7),
  price_source: PriceSourceSchema.exclude(["clerk"]).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigAddonVariationsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var PlaybookEnvironmentPriceLinkSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  stripe_price_id: z16.string().min(1).meta(Unrestricted7),
  note: z16.string().max(500).optional().meta(Unrestricted7)
}).meta(
  { id: "PlaybookEnvironmentPriceLink", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var PlaybookEnvironmentConfigSchema = z16.object({
  price_links: z16.object({
    plan_variations: z16.array(PlaybookEnvironmentPriceLinkSchema).optional().meta(Unrestricted7),
    addon_variations: z16.array(PlaybookEnvironmentPriceLinkSchema).optional().meta(Unrestricted7)
  }).optional().meta(Unrestricted7)
}).meta(
  { id: "PlaybookEnvironmentConfig", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var RevTurbineConfigSeatTypesItemSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  name: z16.string().min(1).meta(Unrestricted7),
  description: z16.string().nullable().default(null).meta(Unrestricted7),
  is_default: z16.boolean().default(false).meta(Unrestricted7),
  /** Buyer Role — see `SeatTypeSchema.is_buyer`. Carried for Playbook round-trip; not lowered into the bundle. */
  is_buyer: z16.boolean().default(false).meta(Unrestricted7),
  entitlement_handles: z16.array(z16.string()).default([]).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSeatTypesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigEnforcementDefaultsItemSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  entitlement_handle: z16.string().nullable().default(null).meta(Unrestricted7),
  soft_limit_percent: z16.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  hard_limit_percent: z16.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  soft_limit_action: z16.string().meta(Unrestricted7),
  hard_limit_action: z16.string().meta(Unrestricted7),
  grace_period_hours: z16.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  notification_channels: z16.array(z16.string()).default([]).meta(Unrestricted7),
  is_active: z16.boolean().default(true).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigEnforcementDefaultsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlacementSettingsItemSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  global_frequency_cap: PlacementSettingsCapStateSchema.nullable().default(null).meta(Unrestricted7),
  global_frequency_cap_period: z16.enum(["hour", "day", "week", "month", "session"]).nullable().default(null).meta(Unrestricted7),
  suppress_for_paid: z16.boolean().default(false).meta(Unrestricted7),
  suppress_for_trial: z16.boolean().default(false).meta(Unrestricted7),
  // `default_dismiss_cooldown_hours` removed (plan 167 Q-2).
  allow_stacking: z16.boolean().default(false).meta(Unrestricted7),
  priority_collision_strategy: z16.string().nullable().default(null).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlacementSettingsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigSegmentDimensionsItemSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  name: z16.string().min(1).meta(Unrestricted7),
  category: z16.string().nullable().default(null).meta(Unrestricted7),
  visibility_toggle: z16.boolean().default(true).meta(Unrestricted7),
  source_type: z16.string().nullable().default(null).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSegmentDimensionsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigMeterBindingsItemSchema = z16.object({
  handle: z16.string().min(1).meta(Unrestricted7),
  entitlement_handle: z16.string().min(1).meta(Unrestricted7),
  meter_handle: z16.string().min(1).meta(Unrestricted7),
  limit: z16.number().int().min(0).nullable().default(null).meta(Unrestricted7),
  reset_period: z16.string().nullable().default(null).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigMeterBindingsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigEntitlementsItemSchema = z16.object({
  // Plan 120 TASK-4: `unique_handle` is the sole logical identifier; the
  // redundant config-level `id` is dropped (physical UUID PK stays in the row).
  unique_handle: z16.string().min(1).refine((handle) => handle !== "all", { message: "The handle all is reserved for the catch-all Access Gate." }).meta(Unrestricted7),
  name: z16.string().min(1).meta(Unrestricted7),
  type: EntitlementTypeSchema.meta(Unrestricted7),
  unit: z16.string().optional().meta(Unrestricted7),
  // Ordered tier ladder for a `capability_tier` entitlement — projection of
  // the authored `EntitlementSchema.tier_definitions` (plan 138 TASK-4).
  // ARRAY ORDER IS THE RANK: the `entitlement_gate.tier_threshold` placement
  // trigger fires when the user's current tier ranks below the threshold tier
  // on this ladder. `name`/`description` are UI-helper denormalizations (plan
  // 118); the runtime gate reads only the ordered `handle`s.
  tier_definitions: z16.array(z16.object({
    name: z16.string(),
    handle: z16.string(),
    description: z16.string().optional()
  })).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigEntitlementsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigEntitlementRulesItemSchema = z16.object({
  id: z16.string().min(1).meta(Unrestricted7),
  entitlement_id: z16.string().min(1).meta(Unrestricted7),
  targets: z16.array(EntitlementRuleTargetSchema).min(1).meta(Unrestricted7),
  // Plan #39 REQ-1: multi-segment scoping per spec §2.5. Empty array
  // means "match all users" (replaces the singular `segment_id` field
  // and its 'all'/null sentinels).
  segment_ids: z16.array(z16.string()).default([]).meta(Unrestricted7),
  // ── Derived denormalizations from the parent entitlement (plan 147, OQ-6).
  // Resolved via `entitlement_id` on export; ignored on import (the entitlement
  // is authoritative). `readOnly` → excluded from round-trip obligations: they
  // are computed, not authored, so requiring a sentinel to preserve them would
  // test derivation rather than authoring fidelity.
  kind: EntitlementTypeSchema.optional().meta({ ...Unrestricted7, readOnly: true }),
  unit: z16.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  tier_name: z16.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  tier_description: z16.string().optional().meta({ ...Unrestricted7, readOnly: true }),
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
  current_usage: z16.number().default(0).meta(Unrestricted7),
  /** How usage is partitioned across the identity hierarchy. */
  allocation: UsageAllocationSchema.optional().meta(Unrestricted7),
  /** Optional business objective, by `objectives[].handle` (VAL-OBJ-01). Config-only. */
  objective: ObjectiveField.meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigEntitlementRulesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigSlotConfigsItemSchema = z16.object({
  slot_id: z16.string().min(1).meta(Unrestricted7),
  active: z16.boolean().meta(Unrestricted7),
  triggers: z16.array(z16.string()).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSlotConfigsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPlacementSlotsItemSchema = z16.object({
  id: z16.string().min(1).meta(Unrestricted7),
  label: z16.string().min(1).meta(Unrestricted7),
  description: z16.string().meta(Unrestricted7),
  surface_type: z16.string().meta(Unrestricted7),
  slot_kind: SurfaceSlotKindSchema.optional().meta(Unrestricted7),
  /**
   * Optional (ST-9990): the placement this entry names for the slot. It is a
   * reference, not the slot's owner: a slot is defined by the customer's app
   * and discovered, and it shows whichever placements target it (a
   * `surface_render` trigger, a payload's `surface_slot_ids`, or a compatible
   * template). An entry without it is a plain reference to the slot.
   */
  placement_handle: z16.string().min(1).optional().meta(Unrestricted7),
  template: z16.string().optional().meta(Unrestricted7),
  /** Omitted on in-app slots and on legacy files. */
  channel: PlaybookEmailChannelSlotSchema.optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlacementSlotsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigSurfaceTemplatesItemFieldsItemSchema = z16.object({
  name: z16.string().min(1).meta(Unrestricted7),
  type: z16.string().optional().meta(Unrestricted7),
  required: z16.boolean().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSurfaceTemplatesItemFieldsItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigSurfaceTemplatesItemSchema = z16.object({
  id: z16.string().min(1).meta(Unrestricted7),
  surface_type: z16.string().meta(Unrestricted7),
  fields: z16.array(RevTurbineConfigSurfaceTemplatesItemFieldsItemSchema).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigSurfaceTemplatesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigUiPathActionTypeSchema = z16.enum([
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
var ContentUiPathSchema = z16.object({
  name: z16.string().min(1).meta(Unrestricted7),
  action_type: RevTurbineConfigUiPathActionTypeSchema.meta(Unrestricted7),
  plan_handle: z16.string().optional().meta(Unrestricted7),
  promotion_id: z16.string().optional().meta(Unrestricted7),
  placement_handle: z16.string().optional().meta(Unrestricted7),
  url: z16.string().optional().meta(Unrestricted7),
  tour_id: z16.string().optional().meta(Unrestricted7),
  target_billing_period: z16.enum(["monthly", "annual"]).optional().meta(Unrestricted7),
  description: z16.string().optional().meta(Unrestricted7),
  /** Default semantic role for buttons that use this path (ST-1425 REQ-2). */
  role: z16.string().optional().meta(Unrestricted7)
}).meta(
  { id: "ContentUiPath", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var ContentPromotionSchema = z16.object({
  id: z16.string().meta(Unrestricted7),
  name: z16.string().meta(Unrestricted7),
  discount: z16.string().meta(Unrestricted7),
  type: z16.string().meta(Unrestricted7),
  status: z16.string().meta(Unrestricted7)
}).meta(
  { id: "ContentPromotion", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigPersonalizationTokensItemSchema = z16.object({
  token: z16.string().regex(/^[a-z][a-z0-9_]*$/).meta(Unrestricted7),
  label: z16.string().min(1).meta(Unrestricted7),
  description: z16.string().optional().meta(Unrestricted7),
  category: z16.enum(["user", "plan", "usage", "trial", "billing", "promotion", "custom"]).meta(Unrestricted7),
  data_source: z16.string().optional().meta(Unrestricted7),
  example_value: z16.string().optional().meta(Unrestricted7),
  value_map: z16.record(z16.string(), z16.string()).optional().meta(Unrestricted7),
  format: z16.enum(["string", "number", "currency", "percentage", "date"]).optional().meta(Unrestricted7),
  /**
   * Shown in the variable's place when it has no usable value (ST-11960).
   * Absent is WITHHOLD: the message is not shown or sent. Absent on every
   * existing Playbook, whose bytes and content address do not change.
   */
  fallback: z16.string().max(PERSONALIZATION_TOKEN_FALLBACK_MAX_LENGTH).optional().meta(Unrestricted7),
  /**
   * The oldest a server-held value may be and still fill this variable, in
   * seconds (ST-1818); the stricter of this and the slot's window applies.
   * Absent is the slot's window alone.
   */
  max_age_seconds: z16.number().int().positive().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPersonalizationTokensItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigObjectivesItemSchema = z16.object({
  handle: HandleField.meta(Unrestricted7),
  name: NameField.meta(Unrestricted7),
  description: DescriptionField.meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigObjectivesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_AUTHORING_FACETS2 }
);
var MessageBlockContentSchema = z16.object({
  header: z16.string().optional().meta(Unrestricted7),
  body: z16.string().optional().meta(Unrestricted7),
  /** @deprecated Use ctas. Kept for compatibility (ST-1425 D-11). */
  cta_label: z16.string().optional().meta(Unrestricted7),
  /** @deprecated Use ctas. Kept for compatibility (ST-1425 D-11). */
  secondary_cta_label: z16.string().optional().meta(Unrestricted7),
  /** Message-block CTA overrides by index (ST-1425 REQ-19 b). */
  ctas: z16.array(z16.object({
    label: z16.string(),
    role: z16.string().optional(),
    emphasis: z16.string().optional()
  })).optional().meta(Unrestricted7)
}).catchall(z16.unknown()).meta(
  { id: "MessageBlockContent", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var MessageBlockSchema = z16.object({
  block_id: z16.string().min(1).meta(Unrestricted7),
  tenant_id: z16.string().min(1).meta(Unrestricted7),
  name: z16.string().min(1).meta(Unrestricted7),
  surface_template_id: z16.string().optional().meta(Unrestricted7),
  default_content: MessageBlockContentSchema.meta(Unrestricted7),
  segment_overrides: z16.array(z16.object({
    segment_value_id: z16.string(),
    content: MessageBlockContentSchema
  })).optional().meta(Unrestricted7),
  child_blocks: z16.array(z16.object({
    slot: z16.string(),
    block_id: z16.string()
  })).optional().meta(Unrestricted7),
  tokens_used: z16.array(z16.string()).optional().meta(Unrestricted7),
  status: z16.enum(["draft", "active", "archived"]).meta(Unrestricted7),
  created_at: z16.string().datetime().meta({ ...Unrestricted7, readOnly: true }),
  updated_at: z16.string().datetime().meta({ ...Unrestricted7, readOnly: true })
}).meta(
  { id: "MessageBlock", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigStudioCtaConfigSchema = z16.object({
  label: z16.string().meta(Unrestricted7),
  path: CtaActionTypeSchema.meta(Unrestricted7),
  config: z16.record(z16.string(), z16.string()).optional().meta(Unrestricted7),
  /** Semantic role; overrides the path default (ST-1425 REQ-2). */
  role: z16.string().optional().meta(Unrestricted7),
  /** Visual emphasis; overrides the derived default (ST-1425 REQ-4). */
  emphasis: z16.string().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioCtaConfig", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadSurfaceSchema = z16.object({
  template_id: z16.string().min(1).meta(Unrestricted7),
  fields: z16.record(z16.string(), z16.string()).meta(Unrestricted7),
  ctas: z16.array(RevTurbineConfigStudioCtaConfigSchema).meta(Unrestricted7)
}).superRefine((surface, ctx) => {
  const issues = ctaAuthoringIssues(surface.ctas, surface.template_id, templateComponentType(surface.template_id), void 0);
  issues.forEach((issue) => {
    ctx.addIssue({
      code: z16.ZodIssueCode.custom,
      message: issue.message,
      path: ["ctas", issue.index, issue.field],
      params: { code: "VAL-PLC-13" }
    });
  });
}).meta(
  { id: "RevTurbineConfigStudioPayloadSurface", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadTargetSchema = z16.object({
  plan_ids: z16.array(z16.string()).meta(Unrestricted7),
  // Billing-cadence dimension of the Plan Filter (spec §3.1.1 Target).
  // Empty/absent = no cadence filter. Optional so pre-plan-76 exports parse.
  billing_cadences: z16.array(z16.string()).optional().meta(Unrestricted7),
  segment_chips: z16.array(z16.string()).meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioPayloadTarget", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPeriodCapSchema = z16.object({
  count: z16.number().int().min(1).meta(Unrestricted7),
  period: PayloadCapPeriodSchema.meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPeriodCap", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadCapsSchema = z16.object({
  max_per_period: RevTurbineConfigPeriodCapSchema.optional().meta(Unrestricted7),
  cooldown_days: z16.number().int().min(0).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioPayloadCaps", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigStudioPayloadSchema = z16.object({
  id: z16.string().min(1).meta(Unrestricted7),
  target: RevTurbineConfigStudioPayloadTargetSchema.meta(Unrestricted7),
  surfaces: z16.array(RevTurbineConfigStudioPayloadSurfaceSchema).meta(Unrestricted7),
  caps: RevTurbineConfigStudioPayloadCapsSchema.optional().meta(Unrestricted7),
  email_delivery: PlacementEmailDeliverySchema.optional().meta(Unrestricted7),
  // Optional slot targeting (spec §3.1.1): empty/absent = any compatible slot.
  surface_slot_ids: z16.array(z16.string()).optional().meta(Unrestricted7),
  // Per-payload remind-me-later override (minutes); absent = inherit tenant default (plan 167 Q-3).
  remind_later_minutes: z16.number().int().min(0).nullable().optional().meta(Unrestricted7),
  created_at: z16.string().optional().meta({ ...Unrestricted7, readOnly: true }),
  recommendation_strategy: z16.enum(["next_tier_up", "best_value", "custom"]).optional().default("next_tier_up").meta(Unrestricted7),
  recommendation_plan_override: z16.string().optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigStudioPayload", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPlacementTriggerSchema = z16.discriminatedUnion("type", [
  z16.object({ type: z16.literal("surface_render"), slot_id: z16.string().min(1) }),
  z16.object({ type: z16.literal("entitlement_gate"), entitlement_handle: z16.string().min(1), tier_threshold: z16.string().optional() }),
  z16.object({ type: z16.literal("usage_threshold"), entitlement_handle: z16.string().min(1), threshold_percent: ThresholdPercentField }),
  z16.object({ type: z16.literal("credit_threshold"), entitlement_handle: z16.string().min(1), threshold_percent: ThresholdPercentField }),
  z16.object({ type: z16.literal("seat_threshold"), entitlement_handle: z16.string().min(1), threshold_percent: ThresholdPercentField }),
  z16.object({ type: z16.literal("trial_started"), trial_type: z16.enum(["free", "reverse"]).optional() }),
  z16.object({ type: z16.literal("trial_progress"), progress_percent: z16.number().min(1).max(100) }),
  z16.object({ type: z16.literal("trial_ending"), days_before_end: z16.number().int().min(0) }),
  z16.object({ type: z16.literal("trial_ended") }),
  z16.object({ type: z16.literal("trial_converted") }),
  z16.object({ type: z16.literal("qualifier"), qualifier: z16.string().min(1) })
]).meta(
  { id: "RevTurbineConfigPlacementTrigger", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPlacementCategorySchema = z16.enum(["fixed", "gated", "usage_credit_seat", "trials", "other_conversion", "retention"]).meta(
  { id: "RevTurbineConfigPlacementCategory", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6 }
);
var RevTurbineConfigPlacementItemSchema = z16.object({
  id: z16.string().min(1).meta(Unrestricted7),
  name: z16.string().min(1).meta(Unrestricted7),
  category: RevTurbineConfigPlacementCategorySchema.meta(Unrestricted7),
  qualifier: PlacementQualifierSchema.optional().meta(Unrestricted7),
  moment: PlacementMomentSchema.optional().meta(Unrestricted7),
  trigger: RevTurbineConfigPlacementTriggerSchema.meta(Unrestricted7),
  payloads: z16.array(RevTurbineConfigStudioPayloadSchema).meta(Unrestricted7),
  order: z16.number().int().min(0).meta(Unrestricted7),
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
  slot_default: z16.boolean().optional().meta(Unrestricted7)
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
var RevTurbineConfigPlacementPayloadItemSchema = z16.object({
  payload_id: z16.string().min(1).meta(Unrestricted7),
  placement_id: z16.string().min(1).meta(Unrestricted7),
  target: RevTurbineConfigStudioPayloadTargetSchema.meta(Unrestricted7),
  caps: RevTurbineConfigStudioPayloadCapsSchema.optional().meta(Unrestricted7),
  email_delivery: PlacementEmailDeliverySchema.optional().meta(Unrestricted7),
  // Per-payload remind-me-later override (minutes); absent = inherit tenant default (plan 167 Q-3).
  remind_later_minutes: z16.number().int().min(0).nullable().optional().meta(Unrestricted7),
  created_at: z16.string().meta({ ...Unrestricted7, readOnly: true }),
  updated_at: z16.string().datetime().optional().meta({ ...Unrestricted7, readOnly: true }),
  source_mode: z16.enum(["inline", "content_linked"]).meta(Unrestricted7),
  surfaces: z16.array(RevTurbineConfigStudioPayloadSurfaceSchema).optional().meta(Unrestricted7),
  // Optional slot targeting (spec §3.1.1): empty/absent = any compatible slot.
  surface_slot_ids: z16.array(z16.string()).optional().meta(Unrestricted7),
  content_link: z16.object({
    message_block_id: z16.string().optional(),
    ui_path_id: z16.string().optional(),
    promotion_id: z16.string().optional(),
    content_payload_id: z16.string().optional()
  }).optional().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigPlacementPayloadItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigExtensionRulesItemSchema = z16.object({
  kind: z16.string().min(1).meta(Unrestricted7),
  must_understand: z16.boolean().optional().meta(Unrestricted7),
  schema_version: z16.number().int().nonnegative().meta(Unrestricted7),
  config: z16.unknown().meta(Unrestricted7)
}).meta(
  { id: "RevTurbineConfigExtensionRulesItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PLAYBOOK_SDK_FACETS5 }
);
var RevTurbineConfigFreeTrialRuleItemSchema = IdField.merge(FreeTrialRuleCoreFieldsSchema).meta(
  { id: "RevTurbineConfigFreeTrialRuleItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PENDING_PLAYBOOK_FACETS3 }
);
var RevTurbineConfigReverseTrialRuleItemSchema = IdField.merge(ReverseTrialRuleCoreFieldsSchema).meta(
  { id: "RevTurbineConfigReverseTrialRuleItem", "x-revturbine-schema-persistence": Transient7, "x-revturbine-schema-exposure": External6, ...PENDING_PLAYBOOK_FACETS3 }
);
var PlaybookBodySchema = z16.object({
  plans: z16.array(RevTurbineConfigPlansItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  // Optional for back-compat: pre-plan-88 configs (and the live export until web
  // adopts the new @revt-eng/schema) omit it. Add-on definitions only; pricing
  // (addon_variations) stays in the Stripe layer, like plan_variations.
  addons: z16.array(RevTurbineConfigAddonsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  entitlements: z16.array(RevTurbineConfigEntitlementsItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  entitlement_rules: z16.array(RevTurbineConfigEntitlementRulesItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  segments: z16.array(RevTurbineConfigSegmentsItemSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  content_ui_paths: z16.array(ContentUiPathSchema).meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  slot_configs: z16.array(RevTurbineConfigSlotConfigsItemSchema).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_SDK_FACETS5,
    ...schemaDeprecation({
      since: "0.1.117",
      replacement: "SDK-local activation/trigger state",
      removeAfter: "one compatibility window",
      reason: "Slot activation moved to SDK-local state (plan 118 TASK-6); no longer a Playbook authoring input."
    })
  }),
  content_overrides: z16.record(z16.string(), z16.record(z16.string(), z16.string())).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_SDK_FACETS5,
    ...schemaDeprecation({
      since: "0.1.117",
      replacement: "Message Block / Placement Payload content",
      removeAfter: "one compatibility window",
      reason: "Content overrides moved to Message Block / Payload content (plan 118 TASK-6); no longer a Playbook authoring input."
    })
  }),
  theme: z16.record(z16.string(), z16.unknown()).optional().meta({
    ...Unrestricted7,
    ...LEGACY_BRANDING_FACETS,
    ...schemaDeprecation({
      since: "0.1.111",
      replacement: "SDK branding argument",
      removeAfter: "one compatibility window",
      reason: "Branding is independently owned and is not Playbook strategy."
    })
  }),
  placement_slots: z16.array(RevTurbineConfigPlacementSlotsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  message_blocks: z16.array(MessageBlockSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  placement_payloads: z16.array(RevTurbineConfigPlacementPayloadItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  placements: z16.array(RevTurbineConfigPlacementItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  content_promotions: z16.array(ContentPromotionSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  personalization_tokens: z16.array(RevTurbineConfigPersonalizationTokensItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  surface_templates: z16.array(RevTurbineConfigSurfaceTemplatesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  /**
   * Free + reverse trial rule configurations (plan 43). Optional so
   * pre-trial-runtime configs continue to parse. /api/config/import
   * applies these to the tenant's free_trial_rules / reverse_trial_rules
   * tables; /api/config/export reads them out for round-trip.
   */
  free_trial_rules: z16.array(RevTurbineConfigFreeTrialRuleItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_AUTHORING_FACETS2 }),
  reverse_trial_rules: z16.array(RevTurbineConfigReverseTrialRuleItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_AUTHORING_FACETS2 }),
  /**
   * Business objectives (BL-0176 / BL-0178, ruling D-15). Optional so every
   * Playbook authored before objectives existed still parses. Placements and
   * entitlement rules reference an entry by `handle` through their optional
   * `objective` field. Authoring-only: no runtime decision reads it, so it is
   * not an SDK input and never lowers into the IR.
   */
  objectives: z16.array(RevTurbineConfigObjectivesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_AUTHORING_FACETS2 }),
  // Plan / add-on variation prices carried by handle (plan 118 TASK-16). These
  // live on the legacy schema (not just the canonical Playbook body) so that a
  // legacy `version`-shaped config — the shape the demo-data configs and the
  // pre-sales/CLI upload flow still use — can carry variation prices through
  // normalization instead of having them stripped. Pending until web
  // import/export activates them (TASK-21).
  plan_variations: z16.array(RevTurbineConfigPlanVariationsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  addon_variations: z16.array(RevTurbineConfigAddonVariationsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  /**
   * Per-environment configuration keyed by environment name. Transient
   * (environments.md ruling 22, DEC-11684): environment config is managed
   * outside the Playbook, and a file carries it only as needed. It is never
   * stored as Playbook content and never in a compiled bundle.
   */
  environments: z16.record(z16.string(), PlaybookEnvironmentConfigSchema).optional().meta({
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
  extension_rules: z16.array(RevTurbineConfigExtensionRulesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  // Authored-config projections carried as active SDK inputs (plan 118
  // TASK-13/18). Declared here (not only on PlaybookBody) so the Bundle
  // compiler — which lowers the legacy `RevTurbineConfig` view — reads them
  // with proper types. Projected into the RuleBundle; see core/bundle.
  seat_types: z16.array(RevTurbineConfigSeatTypesItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  enforcement_defaults: z16.array(RevTurbineConfigEnforcementDefaultsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  placement_settings: z16.array(RevTurbineConfigPlacementSettingsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  segment_dimensions: z16.array(RevTurbineConfigSegmentDimensionsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  meter_bindings: z16.array(RevTurbineConfigMeterBindingsItemSchema).optional().meta({ ...Unrestricted7, ...PLAYBOOK_SDK_FACETS5 }),
  experiments: z16.array(z16.unknown()).max(0).optional().meta({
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
  signal_catalog: z16.object({}).strict().optional().meta({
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
var PlaybookHeaderSchema = z16.object({
  artifact_type: z16.literal("playbook").meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  format_version: z16.literal(PLAYBOOK_FORMAT_VERSION).meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  playbook_handle: z16.string().min(1).default("default").meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS
  }),
  playbook_version_id: z16.string().nullable().default(null).meta({
    ...Unrestricted7,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS,
    readOnly: true
  }),
  // Origin target identity (plan 131 TASK-10). Optional so a hand-authored /
  // legacy `export-config.json` (which carries no target) parses unchanged —
  // the plan 147 TASK-1 header reconciliation: the one config schema must
  // absorb legacy files that predate target stamping. Stamped by the server
  // on export when present.
  tenant_id: z16.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  environment_id: z16.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  project_id: z16.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_TARGET_FACETS,
    readOnly: true
  }),
  exported_at: z16.string().datetime().optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_PROVENANCE_HEADER_FACETS,
    readOnly: true
  }),
  schema_version: z16.string().min(1).optional().meta({
    ...Unrestricted7,
    ...PLAYBOOK_VERSION_HEADER_FACETS,
    readOnly: true
  }),
  bundle_schema_version: z16.number().int().nonnegative().optional().meta({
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
  bundle_min_readable_schema_version: z16.number().int().nonnegative().optional().meta({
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
var PlaybookSchema = z16.preprocess(normalizeConfigHeaderInput, PlaybookObjectSchema).superRefine(validatePurchasedConfiguration).superRefine(validateCatchAllGate).meta({
  id: "Playbook",
  "x-revturbine-schema-persistence": Transient7,
  "x-revturbine-schema-exposure": External6,
  ...PLAYBOOK_SDK_FACETS5
});
var PlaybookStrictSchema = z16.preprocess(normalizeConfigHeaderInput, PlaybookObjectSchema.strict()).superRefine(validatePurchasedConfiguration).superRefine(validateCatchAllGate).meta({
  id: "PlaybookStrict",
  "x-revturbine-schema-persistence": Transient7,
  "x-revturbine-schema-exposure": External6,
  ...PLAYBOOK_SDK_FACETS5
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
      requestParams: { path: z16.object({ id: z16.string() }) },
      summary: "Update seat type",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: SeatTypeSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: SeatTypeSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "seat-types", persistence: { table: "seatTypeVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteSeatType",
      requestParams: { path: z16.object({ id: z16.string() }) },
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
      requestParams: { path: z16.object({ id: z16.string() }) },
      summary: "Update personalization token",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: PersonalizationTokenSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: PersonalizationTokenSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "personalization-tokens", persistence: { table: "personalizationTokenVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deletePersonalizationToken",
      requestParams: { path: z16.object({ id: z16.string() }) },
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
      requestParams: { path: z16.object({ id: z16.string() }) },
      summary: "Update objective",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: ObjectiveSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: ObjectiveSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "objectives", persistence: { table: "objectiveVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteObjective",
      requestParams: { path: z16.object({ id: z16.string() }) },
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
      requestParams: { path: z16.object({ meteringId: z16.string() }) },
      summary: "Update metering configuration",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: MeteringConfigSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: MeteringConfigSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "metering-config", persistence: { table: "meteringConfigs", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteMeteringConfig",
      requestParams: { path: z16.object({ meteringId: z16.string() }) },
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
      requestParams: { path: z16.object({ settingsId: z16.string() }) },
      summary: "Update usage enforcement settings",
      tags: ["config"],
      requestBody: { required: true, content: { "application/json": { schema: UsageEnforcementSettingsSchema.partial() } } },
      responses: { "200": { description: "Updated", content: { "application/json": { schema: UsageEnforcementSettingsSchema } } } },
      "x-revturbine-operation": { exposure: "internal", resource: "usage-enforcement", persistence: { table: "usageEnforcementSettingVersions", mode: "update" } }
    }),
    delete: operation({
      operationId: "deleteUsageEnforcementSettings",
      requestParams: { path: z16.object({ settingsId: z16.string() }) },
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
import { z as z17 } from "zod";
var text = (max) => z17.string().trim().min(1).max(max);
var message = text(4e3).refine((value) => !/(?:`{3}|~{3})/.test(value), {
  message: "Describe the problem without a fenced code block."
});
var effect = z17.enum(["blocked", "worked-around", "slowed-down"]);
var cliReport = z17.strictObject({
  source: z17.literal("cli"),
  message,
  reason: z17.enum(["worked-around", "sources-disagree", "had-to-guess", "unclear-error", "missing-capability"]).optional(),
  effect: effect.optional(),
  about: text(256).optional(),
  where: text(256).optional(),
  sdk_status: text(256).optional(),
  slots: z17.tuple([z17.int().nonnegative(), z17.int().nonnegative()]).optional(),
  goal: text(512).optional(),
  email: z17.email().max(254).optional(),
  cli_version: text(64),
  schema_version: text(64),
  sdk_version: text(64).nullable(),
  os: text(32),
  agent: text(32).nullable(),
  recent_commands: z17.array(z17.strictObject({
    command: text(128),
    exit_code: z17.int().min(0).max(255)
  })).max(20)
});
var dashboardReport = z17.strictObject({
  source: z17.literal("dashboard"),
  goal: message,
  message,
  effect: effect.optional(),
  page: z17.string().max(512).regex(/^\/(?!\/)[^?#\s]*$/),
  app_version: text(128)
});
var FeedbackReportSchema = z17.discriminatedUnion("source", [cliReport, dashboardReport]);
var FeedbackReceiptSchema = z17.strictObject({ reference: text(64) });
var FeedbackReportRowSchema = z17.strictObject({
  id: FeedbackReceiptSchema.shape.reference,
  tenant_id: TenantIdField.shape.tenant_id,
  user_id: z17.string().min(1).nullable().meta({ ...DataClassification.Pii, ...ServerOnly }),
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
