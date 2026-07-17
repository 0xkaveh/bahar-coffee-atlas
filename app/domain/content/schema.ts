import { z } from "zod";

export const CONTENT_SCHEMA_VERSION = 1 as const;

const entityIdPattern = /^[a-z][a-z0-9_:-]{2,127}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sha256Pattern = /^[a-f0-9]{64}$/;

export const EntityIdSchema = z.string().regex(entityIdPattern);
export const SlugSchema = z.string().min(3).max(120).regex(slugPattern);
export const UtcDateTimeSchema = z.string().refine(
  (value) => value.endsWith("Z") && Number.isFinite(Date.parse(value)),
  "زمان باید ISO 8601 و UTC باشد.",
);

export const LocalizedTextSchema = z.object({
  "fa-IR": z.string().trim().min(1),
  en: z.string().trim().min(1).optional(),
}).strict();

export const PortableTextBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("paragraph"), key: z.string().min(1), text: z.string().trim().min(1) }).strict(),
  z.object({ type: z.literal("heading"), key: z.string().min(1), level: z.union([z.literal(2), z.literal(3)]), text: z.string().trim().min(1) }).strict(),
  z.object({ type: z.literal("list"), key: z.string().min(1), style: z.enum(["bullet", "number"]), items: z.array(z.string().trim().min(1)).min(1) }).strict(),
]).refine((block) => !JSON.stringify(block).match(/<\/?[a-z!][^>]*>|javascript\s*:/i), "HTML خام یا URL اجرایی مجاز نیست.");

export const LocalizedRichTextSchema = z.object({
  "fa-IR": z.array(PortableTextBlockSchema).min(1),
  en: z.array(PortableTextBlockSchema).min(1).optional(),
}).strict();

export const SlugRecordSchema = z.object({
  canonical: SlugSchema,
  aliases: z.array(SlugSchema).default([]),
}).strict().superRefine((value, context) => {
  if (new Set([value.canonical, ...value.aliases]).size !== value.aliases.length + 1) {
    context.addIssue({ code: "custom", message: "slug اصلی و aliasها باید یکتا باشند." });
  }
});

export const ProvenanceSchema = z.object({
  origin: z.enum(["manual", "import", "generated_then_reviewed", "derived"]),
  sourceSystem: z.string().trim().min(1).optional(),
  externalRef: z.string().trim().min(1).optional(),
  importRunId: z.string().trim().min(1).optional(),
  createdByActorId: EntityIdSchema,
  createdAt: UtcDateTimeSchema,
  updatedByActorId: EntityIdSchema,
  updatedAt: UtcDateTimeSchema,
  contentHash: z.string().regex(sha256Pattern).optional(),
}).strict().superRefine((value, context) => {
  if (Date.parse(value.createdAt) > Date.parse(value.updatedAt)) {
    context.addIssue({ code: "custom", path: ["updatedAt"], message: "updatedAt نمی‌تواند قبل از createdAt باشد." });
  }
  if (value.origin === "generated_then_reviewed" && !value.sourceSystem) {
    context.addIssue({ code: "custom", path: ["sourceSystem"], message: "منبع تولید محتوای تولیدشده باید ثبت شود." });
  }
});

export const EditorialStatusSchema = z.enum([
  "idea", "briefing", "draft", "in_review", "changes_requested", "approved",
  "scheduled", "published", "deprecated", "archived",
]);

export const LifecycleSchema = z.object({
  status: EditorialStatusSchema,
  ownerActorId: EntityIdSchema,
  publishedAt: UtcDateTimeSchema.optional(),
  scheduledFor: UtcDateTimeSchema.optional(),
  deprecatedAt: UtcDateTimeSchema.optional(),
  archivedAt: UtcDateTimeSchema.optional(),
  nextReviewAt: UtcDateTimeSchema.optional(),
  supersededById: EntityIdSchema.optional(),
}).strict().superRefine((value, context) => {
  const isPublicState = ["published", "deprecated", "archived"].includes(value.status);
  if (isPublicState !== Boolean(value.publishedAt)) {
    context.addIssue({ code: "custom", path: ["publishedAt"], message: "publishedAt باید دقیقاً برای وضعیت‌های عمومی ثبت شود." });
  }
  if ((value.status === "scheduled") !== Boolean(value.scheduledFor)) {
    context.addIssue({ code: "custom", path: ["scheduledFor"], message: "scheduledFor فقط برای وضعیت scheduled است." });
  }
});

export const DomainReviewSchema = z.object({
  sourceChecked: z.boolean(),
  sourceCheckedByActorId: EntityIdSchema.optional(),
  sourceCheckedAt: UtcDateTimeSchema.optional(),
  status: z.enum(["required", "changes_requested", "approved"]),
  reviewerActorId: EntityIdSchema.optional(),
  reviewedAt: UtcDateTimeSchema.optional(),
}).strict().superRefine((value, context) => {
  const hasSourceEvidence = Boolean(value.sourceCheckedByActorId && value.sourceCheckedAt);
  if (value.sourceChecked !== hasSourceEvidence) {
    context.addIssue({ code: "custom", message: "وضعیت بررسی منبع باید actor و زمان قابل audit داشته باشد." });
  }
  const hasReviewEvidence = Boolean(value.reviewerActorId && value.reviewedAt);
  if ((value.status === "approved") !== hasReviewEvidence) {
    context.addIssue({ code: "custom", message: "تأیید تخصصی باید reviewer و reviewedAt داشته باشد." });
  }
  if (value.status === "approved" && !value.sourceChecked) {
    context.addIssue({ code: "custom", path: ["sourceChecked"], message: "تأیید تخصصی بدون بررسی منبع مجاز نیست." });
  }
});

const baseEntityShape = {
  id: EntityIdSchema,
  schemaVersion: z.literal(CONTENT_SCHEMA_VERSION),
  revisionNumber: z.number().int().min(1),
  provenance: ProvenanceSchema,
};

export const CitationSourceSchema = z.object({
  ...baseEntityShape,
  entityType: z.literal("citation_source"),
  sourceType: z.enum(["standard", "research_paper", "official_guide", "book", "manufacturer_document", "internal_test_report", "public_product_feed", "expert_review", "web_page"]),
  title: LocalizedTextSchema,
  publisher: z.string().trim().min(1).optional(),
  url: z.string().url().startsWith("https://").optional(),
  doi: z.string().trim().min(1).optional(),
  accessedAt: UtcDateTimeSchema.optional(),
  language: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/).optional(),
  credibility: z.enum(["primary", "authoritative_secondary", "context_only"]),
  lifecycle: LifecycleSchema,
}).strict().superRefine((value, context) => {
  if (value.sourceType !== "internal_test_report" && !value.url && !value.doi) {
    context.addIssue({ code: "custom", message: "منبع خارجی باید URL یا DOI داشته باشد." });
  }
});

export const CitationRefSchema = z.object({
  sourceId: EntityIdSchema,
  supports: z.enum(["claim", "number", "procedure", "historical_context", "product_fact"]),
  claimKey: z.string().regex(/^[a-z][a-z0-9_.-]+$/),
  noteFa: z.string().trim().min(1).optional(),
}).strict();

export const TaxonomyKindSchema = z.enum([
  "knowledge_domain", "origin", "species", "variety", "process", "roast",
  "flavor_family", "flavor_note", "sensory_attribute", "brew_method", "equipment",
  "grind_range", "brew_variable", "process_stage", "difficulty", "audience_need",
  "content_format", "troubleshooting_symptom",
]);

export const TaxonomyNodeSchema = z.object({
  ...baseEntityShape,
  entityType: z.literal("taxonomy_node"),
  vocabularyKey: z.literal("coffee-atlas-v1"),
  kind: TaxonomyKindSchema,
  conceptKey: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  slug: SlugRecordSchema,
  labels: LocalizedTextSchema,
  shortDefinitionFa: z.string().trim().min(12),
  parentId: EntityIdSchema.optional(),
  aliasesFa: z.array(z.string().trim().min(1)).default([]),
  aliasesEn: z.array(z.string().trim().min(1)).default([]),
  relatedNodeIds: z.array(EntityIdSchema).default([]),
  citations: z.array(CitationRefSchema).min(1),
  lifecycle: LifecycleSchema,
  review: DomainReviewSchema,
}).strict().superRefine((value, context) => {
  if (value.relatedNodeIds.includes(value.id)) {
    context.addIssue({ code: "custom", path: ["relatedNodeIds"], message: "گره نمی‌تواند به خودش مرتبط باشد." });
  }
  if (new Set(value.relatedNodeIds).size !== value.relatedNodeIds.length) {
    context.addIssue({ code: "custom", path: ["relatedNodeIds"], message: "relatedNodeIds تکراری است." });
  }
});

export const DifficultySchema = z.enum(["beginner", "intermediate", "advanced"]);

export const GlossaryTermSchema = z.object({
  ...baseEntityShape,
  entityType: z.literal("glossary_term"),
  slug: SlugRecordSchema,
  lifecycle: LifecycleSchema,
  title: LocalizedTextSchema,
  termNameEn: z.string().trim().min(1),
  oneLineDefinition: LocalizedTextSchema,
  explanation: LocalizedRichTextSchema,
  consumerImportance: LocalizedRichTextSchema,
  practicalExample: LocalizedRichTextSchema,
  commonMisconception: LocalizedRichTextSchema,
  difficulty: DifficultySchema,
  taxonomyNodeIds: z.array(EntityIdSchema).min(1),
  relatedTermIds: z.array(EntityIdSchema).default([]),
  citations: z.array(CitationRefSchema).min(1),
  review: DomainReviewSchema,
}).strict().superRefine((value, context) => {
  if (value.relatedTermIds.includes(value.id)) {
    context.addIssue({ code: "custom", path: ["relatedTermIds"], message: "مدخل نمی‌تواند به خودش مرتبط باشد." });
  }
  if (new Set(value.relatedTermIds).size !== value.relatedTermIds.length) {
    context.addIssue({ code: "custom", path: ["relatedTermIds"], message: "relatedTermIds تکراری است." });
  }
});

export const RecipeStepSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]+$/),
  order: z.number().int().min(1),
  phaseKey: z.string().regex(/^[a-z][a-z0-9-]+$/),
  title: LocalizedTextSchema,
  instruction: LocalizedTextSchema,
  startOffsetSeconds: z.number().int().nonnegative().optional(),
  durationSeconds: z.number().int().nonnegative().optional(),
  targetCumulativeWaterGrams: z.number().nonnegative().optional(),
  targetAddedWaterGrams: z.number().nonnegative().optional(),
  waterPercentOfTotal: z.number().positive().max(100).optional(),
  actionType: z.enum(["prepare", "pour", "wait", "agitate", "finish"]),
  mediaId: EntityIdSchema.optional(),
  successCue: LocalizedTextSchema.optional(),
}).strict();

export const ProductRecommendationLinkSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]+$/),
  productSnapshotId: EntityIdSchema,
  placement: z.enum(["lesson_end", "glossary_end", "brew_method", "recipe_end", "troubleshooting_result", "taste_result"]),
  disclosureLabel: LocalizedTextSchema,
  reasonCode: z.string().regex(/^[a-z][a-z0-9_.-]+$/),
  reasonText: LocalizedTextSchema,
  matchDimensions: z.array(z.enum(["flavor", "roast", "brew_method", "origin", "process"])).min(1),
  editoriallyApproved: z.boolean(),
  activeFrom: UtcDateTimeSchema.optional(),
  activeUntil: UtcDateTimeSchema.optional(),
  priority: z.number().int().min(1),
}).strict().superRefine((value, context) => {
  if (!value.disclosureLabel["fa-IR"].includes("پیشنهاد بحار")) {
    context.addIssue({ code: "custom", path: ["disclosureLabel"], message: "برچسب تجاری باید «پیشنهاد بحار» را صریح بیان کند." });
  }
});

const NumericRangeSchema = z.object({ min: z.number().nonnegative(), max: z.number().nonnegative() }).strict().refine(
  ({ min, max }) => min <= max,
  "حداقل بازه نمی‌تواند بیشتر از حداکثر باشد.",
);

export const RecipeRevisionSchema = z.object({
  ...baseEntityShape,
  entityType: z.literal("recipe_revision"),
  recipeId: EntityIdSchema,
  recipeVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  lifecycle: LifecycleSchema,
  coffeeGrams: z.number().positive().max(1000),
  waterGrams: z.number().positive().max(10000),
  ratioWaterToCoffee: z.number().positive().max(30),
  waterTemperatureC: NumericRangeSchema.optional(),
  grind: z.object({
    label: LocalizedTextSchema,
    taxonomyNodeId: EntityIdSchema.optional(),
    referenceMicrons: NumericRangeSchema.optional(),
  }).strict(),
  totalSeconds: NumericRangeSchema.optional(),
  adjustableInputs: z.array(z.enum(["coffeeGrams", "waterGrams", "ratioWaterToCoffee"])).min(1),
  scalingPolicy: z.enum(["proportional", "fixed_only"]),
  steps: z.array(RecipeStepSchema).min(1),
  expectedResult: LocalizedRichTextSchema,
  caveats: LocalizedRichTextSchema,
  substitutions: LocalizedRichTextSchema.optional(),
  testEvidenceIds: z.array(EntityIdSchema).default([]),
  approvedByCoffeeDomainReviewId: EntityIdSchema.optional(),
  citations: z.array(CitationRefSchema).min(1),
  suitableProductLinks: z.array(ProductRecommendationLinkSchema).max(2).default([]),
}).strict().superRefine((value, context) => {
  const orders = value.steps.map((step) => step.order);
  if (new Set(orders).size !== orders.length || !orders.every((order, index) => order === index + 1)) {
    context.addIssue({ code: "custom", path: ["steps"], message: "ترتیب مراحل باید پیوسته و یکتا باشد." });
  }
  if (Math.abs(value.ratioWaterToCoffee - value.waterGrams / value.coffeeGrams) > 0.01) {
    context.addIssue({ code: "custom", path: ["ratioWaterToCoffee"], message: "نسبت باید با آب و قهوه سازگار باشد." });
  }

  const percentageSteps = value.steps.filter((step) => step.waterPercentOfTotal !== undefined);
  if (percentageSteps.length > 0) {
    const totalWaterPercent = percentageSteps.reduce((total, step) => total + (step.waterPercentOfTotal ?? 0), 0);
    if (Math.abs(totalWaterPercent - 100) > 0.1) {
      context.addIssue({ code: "custom", path: ["steps"], message: "مجموع درصد آب مراحل باید ۱۰۰ باشد." });
    }
  }

  const cumulativeTargets = value.steps.flatMap((step) => step.targetCumulativeWaterGrams === undefined ? [] : [step.targetCumulativeWaterGrams]);
  if (cumulativeTargets.some((target, index) => index > 0 && target < cumulativeTargets[index - 1])) {
    context.addIssue({ code: "custom", path: ["steps"], message: "وزن تجمعی آب نباید کاهش پیدا کند." });
  }
  if (cumulativeTargets.length > 0 && Math.abs(cumulativeTargets[cumulativeTargets.length - 1] - value.waterGrams) > 0.5) {
    context.addIssue({ code: "custom", path: ["steps"], message: "آخرین وزن تجمعی باید با آب نهایی برابر باشد." });
  }

  const offsets = value.steps.flatMap((step) => step.startOffsetSeconds === undefined ? [] : [step.startOffsetSeconds]);
  if (offsets.some((offset, index) => index > 0 && offset < offsets[index - 1])) {
    context.addIssue({ code: "custom", path: ["steps"], message: "زمان شروع مراحل نباید به عقب برگردد." });
  }
  const timelineEnd = Math.max(0, ...value.steps.map((step) => (step.startOffsetSeconds ?? 0) + (step.durationSeconds ?? 0)));
  if (value.totalSeconds && (timelineEnd < value.totalSeconds.min || timelineEnd > value.totalSeconds.max)) {
    context.addIssue({ code: "custom", path: ["totalSeconds"], message: "بازه زمان کل باید timeline را پوشش دهد." });
  }

  if (new Set(value.adjustableInputs).size !== value.adjustableInputs.length) {
    context.addIssue({ code: "custom", path: ["adjustableInputs"], message: "ورودی قابل تنظیم تکراری است." });
  }
  if (value.lifecycle.status === "published") {
    if (value.testEvidenceIds.length === 0) context.addIssue({ code: "custom", path: ["testEvidenceIds"], message: "Recipe منتشرشده به گزارش تست عملی نیاز دارد." });
    if (!value.approvedByCoffeeDomainReviewId) context.addIssue({ code: "custom", path: ["approvedByCoffeeDomainReviewId"], message: "Recipe منتشرشده به تأیید Coffee Domain Lead نیاز دارد." });
    if (value.suitableProductLinks.some((link) => !link.editoriallyApproved)) {
      context.addIssue({ code: "custom", path: ["suitableProductLinks"], message: "پیشنهاد محصول منتشرشده باید تأیید تحریریه داشته باشد." });
    }
  }
});

export const MediaAssetSchema = z.object({
  ...baseEntityShape,
  entityType: z.literal("media_asset"),
  kind: z.enum(["photo", "illustration", "diagram", "video", "audio"]),
  alt: LocalizedTextSchema,
  rightsStatus: z.enum(["pending", "approved", "rejected", "expired"]),
  rightsOwner: z.string().trim().min(1),
  mimeType: z.string().regex(/^[a-z]+\/[a-z0-9.+-]+$/),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  checksumSha256: z.string().regex(sha256Pattern),
  lifecycle: LifecycleSchema,
}).strict().superRefine((value, context) => {
  if (value.lifecycle.status === "published" && value.rightsStatus !== "approved") {
    context.addIssue({ code: "custom", path: ["rightsStatus"], message: "رسانه بدون حق استفاده تأییدشده منتشر نمی‌شود." });
  }
});

export function createProductPublicSnapshotSchema(allowedCommerceHosts: readonly string[]) {
  return z.object({
    ...baseEntityShape,
    entityType: z.literal("product_public_snapshot"),
    publicProductId: EntityIdSchema,
    slug: SlugRecordSchema,
    title: LocalizedTextSchema,
    taxonomyNodeIds: z.array(EntityIdSchema),
    publicFacts: z.object({
      originLabelFa: z.string().trim().min(1).optional(),
      processLabelFa: z.string().trim().min(1).optional(),
      roastLabelFa: z.string().trim().min(1).optional(),
      flavorLabelsFa: z.array(z.string().trim().min(1)).default([]),
    }).strict(),
    availability: z.enum(["unknown", "available", "unavailable"]),
    availabilityCheckedAt: UtcDateTimeSchema.optional(),
    purchaseUrl: z.string().url().startsWith("https://"),
    sourceId: EntityIdSchema,
    lifecycle: LifecycleSchema,
  }).strict().superRefine((value, context) => {
    const url = new URL(value.purchaseUrl);
    if (!allowedCommerceHosts.includes(url.hostname)) {
      context.addIssue({ code: "custom", path: ["purchaseUrl"], message: "دامنه خرید در allowlist تجارت نیست." });
    }
    const forbiddenQueryKeys = ["token", "email", "phone", "journal", "note", "customer"];
    for (const key of forbiddenQueryKeys) {
      if (url.searchParams.has(key)) {
        context.addIssue({ code: "custom", path: ["purchaseUrl"], message: `پارامتر حساس ${key} در لینک خرید مجاز نیست.` });
      }
    }
  });
}

// Until the Product Owner configures a real allowlist, the safe default rejects every commerce host.
export const ProductPublicSnapshotSchema = createProductPublicSnapshotSchema([]);

export const ContentGraphSchema = z.object({
  schemaVersion: z.literal(CONTENT_SCHEMA_VERSION),
  citationSources: z.array(CitationSourceSchema),
  taxonomyNodes: z.array(TaxonomyNodeSchema),
  glossaryTerms: z.array(GlossaryTermSchema),
  productPublicSnapshots: z.array(ProductPublicSnapshotSchema).default([]),
}).strict().superRefine((graph, context) => {
  const allEntities = [...graph.citationSources, ...graph.taxonomyNodes, ...graph.glossaryTerms, ...graph.productPublicSnapshots];
  const ids = allEntities.map((entity) => entity.id);
  const knownIds = new Set(ids);
  if (knownIds.size !== ids.length) {
    context.addIssue({ code: "custom", path: ["id"], message: "تمام entity IDها باید در graph یکتا باشند." });
  }

  const sourceIds = new Set(graph.citationSources.map((source) => source.id));
  const sourcesById = new Map(graph.citationSources.map((source) => [source.id, source]));
  const taxonomyIds = new Set(graph.taxonomyNodes.map((node) => node.id));
  const taxonomyById = new Map(graph.taxonomyNodes.map((node) => [node.id, node]));
  const glossaryIds = new Set(graph.glossaryTerms.map((term) => term.id));

  const glossarySlugs = graph.glossaryTerms.map((term) => term.slug.canonical);
  if (new Set(glossarySlugs).size !== glossarySlugs.length) {
    context.addIssue({ code: "custom", path: ["glossaryTerms"], message: "slug مدخل‌های glossary باید یکتا باشد." });
  }

  const conceptKeys = graph.taxonomyNodes.map((node) => `${node.vocabularyKey}:${node.conceptKey}`);
  if (new Set(conceptKeys).size !== conceptKeys.length) {
    context.addIssue({ code: "custom", path: ["taxonomyNodes"], message: "conceptKey در vocabulary باید یکتا باشد." });
  }
  const taxonomySlugs = graph.taxonomyNodes.map((node) => `${node.kind}:${node.slug.canonical}`);
  if (new Set(taxonomySlugs).size !== taxonomySlugs.length) {
    context.addIssue({ code: "custom", path: ["taxonomyNodes"], message: "slug در محدوده kind باید یکتا باشد." });
  }

  for (const [index, node] of graph.taxonomyNodes.entries()) {
    for (const relationId of [...node.relatedNodeIds, ...(node.parentId ? [node.parentId] : [])]) {
      if (!taxonomyIds.has(relationId)) context.addIssue({ code: "custom", path: ["taxonomyNodes", index], message: `ارجاع taxonomy ناشناخته: ${relationId}` });
    }
    if (node.parentId) {
      const parent = taxonomyById.get(node.parentId);
      const crossKindAllowed = (node.kind === "variety" && parent?.kind === "species") || (node.kind === "flavor_note" && parent?.kind === "flavor_family");
      if (parent && parent.kind !== node.kind && !crossKindAllowed) {
        context.addIssue({ code: "custom", path: ["taxonomyNodes", index, "parentId"], message: "نوع parent با قواعد taxonomy سازگار نیست." });
      }
    }
    for (const citation of node.citations) {
      if (!sourceIds.has(citation.sourceId)) context.addIssue({ code: "custom", path: ["taxonomyNodes", index, "citations"], message: `منبع ناشناخته: ${citation.sourceId}` });
      if (citation.supports === "number" && sourcesById.get(citation.sourceId)?.credibility === "context_only") {
        context.addIssue({ code: "custom", path: ["taxonomyNodes", index, "citations"], message: "منبع context_only برای ادعای عددی کافی نیست." });
      }
    }
  }

  for (const node of graph.taxonomyNodes) {
    const visited = new Set<string>();
    let current = node;
    while (current.parentId) {
      if (visited.has(current.parentId) || current.parentId === node.id) {
        context.addIssue({ code: "custom", path: ["taxonomyNodes"], message: `چرخه parent در taxonomy: ${node.id}` });
        break;
      }
      visited.add(current.parentId);
      const parent = taxonomyById.get(current.parentId);
      if (!parent) break;
      current = parent;
    }
  }

  for (const [index, term] of graph.glossaryTerms.entries()) {
    for (const taxonomyId of term.taxonomyNodeIds) {
      if (!taxonomyIds.has(taxonomyId)) context.addIssue({ code: "custom", path: ["glossaryTerms", index, "taxonomyNodeIds"], message: `taxonomy ناشناخته: ${taxonomyId}` });
    }
    for (const relatedId of term.relatedTermIds) {
      if (!glossaryIds.has(relatedId)) context.addIssue({ code: "custom", path: ["glossaryTerms", index, "relatedTermIds"], message: `مدخل مرتبط ناشناخته: ${relatedId}` });
    }
    for (const citation of term.citations) {
      if (!sourceIds.has(citation.sourceId)) context.addIssue({ code: "custom", path: ["glossaryTerms", index, "citations"], message: `منبع ناشناخته: ${citation.sourceId}` });
    }
  }

  for (const [index, product] of graph.productPublicSnapshots.entries()) {
    if (!sourceIds.has(product.sourceId)) {
      context.addIssue({ code: "custom", path: ["productPublicSnapshots", index, "sourceId"], message: `منبع محصول ناشناخته: ${product.sourceId}` });
    }
    for (const taxonomyId of product.taxonomyNodeIds) {
      if (!taxonomyIds.has(taxonomyId)) context.addIssue({ code: "custom", path: ["productPublicSnapshots", index, "taxonomyNodeIds"], message: `taxonomy محصول ناشناخته: ${taxonomyId}` });
    }
  }

  for (const entity of [...graph.taxonomyNodes, ...graph.glossaryTerms]) {
    if (entity.lifecycle.status === "published" && entity.review.status !== "approved") {
      context.addIssue({ code: "custom", message: `${entity.id} بدون تأیید Coffee Domain Lead قابل انتشار نیست.` });
    }
    if (entity.lifecycle.status === "published") {
      for (const citation of entity.citations) {
        if (sourcesById.get(citation.sourceId)?.lifecycle.status !== "published") {
          context.addIssue({ code: "custom", message: `${entity.id} به منبع منتشرنشده ارجاع دارد.` });
        }
      }
    }
  }
});

export type CitationSource = z.infer<typeof CitationSourceSchema>;
export type TaxonomyNode = z.infer<typeof TaxonomyNodeSchema>;
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;
export type RecipeRevision = z.infer<typeof RecipeRevisionSchema>;
export type MediaAsset = z.infer<typeof MediaAssetSchema>;
export type ProductPublicSnapshot = z.infer<typeof ProductPublicSnapshotSchema>;
export type ContentGraph = z.infer<typeof ContentGraphSchema>;
