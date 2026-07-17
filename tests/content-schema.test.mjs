import test from "node:test";
import assert from "node:assert/strict";

import { contentFoundation } from "../app/data/content-foundation.ts";
import {
  ContentGraphSchema,
  createProductPublicSnapshotSchema,
  GlossaryTermSchema,
  RecipeRevisionSchema,
} from "../app/domain/content/schema.ts";

test("foundation graph validates 12 taxonomy nodes and 8 glossary terms", () => {
  const result = ContentGraphSchema.safeParse(contentFoundation);

  assert.equal(result.success, true);
  assert.equal(contentFoundation.taxonomyNodes.length, 12);
  assert.equal(contentFoundation.glossaryTerms.length, 8);
  assert.equal(contentFoundation.citationSources.length, 11);
});

test("all foundation entities have globally unique IDs", () => {
  const ids = [
    ...contentFoundation.citationSources,
    ...contentFoundation.taxonomyNodes,
    ...contentFoundation.glossaryTerms,
  ].map(({ id }) => id);

  assert.equal(new Set(ids).size, ids.length);
});

test("foundation content stays gated for Coffee Domain Lead review", () => {
  for (const entity of [...contentFoundation.taxonomyNodes, ...contentFoundation.glossaryTerms]) {
    assert.equal(entity.lifecycle.status, "in_review");
    assert.equal(entity.review.sourceChecked, true);
    assert.equal(entity.review.status, "required");
  }
});

test("content graph rejects orphan taxonomy relations", () => {
  const brokenGraph = structuredClone(contentFoundation);
  brokenGraph.taxonomyNodes[0].relatedNodeIds.push("tax:brew_method:missing");

  const result = ContentGraphSchema.safeParse(brokenGraph);

  assert.equal(result.success, false);
  assert.match(result.error.issues.map(({ message }) => message).join(" "), /ناشناخته/);
});

test("content graph rejects taxonomy parent cycles", () => {
  const brokenGraph = structuredClone(contentFoundation);
  const speciesRoot = brokenGraph.taxonomyNodes.find(({ id }) => id === "tax:species:coffee-species");
  speciesRoot.parentId = "tax:species:arabica";

  const result = ContentGraphSchema.safeParse(brokenGraph);

  assert.equal(result.success, false);
  assert.match(result.error.issues.map(({ message }) => message).join(" "), /چرخه/);
});

test("content graph rejects duplicate glossary slugs and taxonomy relations", () => {
  const duplicateSlugGraph = structuredClone(contentFoundation);
  duplicateSlugGraph.glossaryTerms[1].slug.canonical = duplicateSlugGraph.glossaryTerms[0].slug.canonical;
  assert.equal(ContentGraphSchema.safeParse(duplicateSlugGraph).success, false);

  const duplicateRelationGraph = structuredClone(contentFoundation);
  duplicateRelationGraph.taxonomyNodes[0].relatedNodeIds.push(duplicateRelationGraph.taxonomyNodes[0].relatedNodeIds[0]);
  assert.equal(ContentGraphSchema.safeParse(duplicateRelationGraph).success, false);
});

test("content graph rejects publication without domain approval", () => {
  const brokenGraph = structuredClone(contentFoundation);
  brokenGraph.glossaryTerms[0].lifecycle = {
    ...brokenGraph.glossaryTerms[0].lifecycle,
    status: "published",
    publishedAt: "2026-07-17T14:00:00.000Z",
  };

  const result = ContentGraphSchema.safeParse(brokenGraph);

  assert.equal(result.success, false);
  assert.match(result.error.issues.map(({ message }) => message).join(" "), /Coffee Domain Lead/);
});

test("publication requires source checking and published citation sources", () => {
  const brokenGraph = structuredClone(contentFoundation);
  const term = brokenGraph.glossaryTerms[0];
  term.lifecycle = { ...term.lifecycle, status: "published", publishedAt: "2026-07-17T14:00:00.000Z" };
  term.review = {
    sourceChecked: false,
    status: "approved",
    reviewerActorId: "actor:coffee-domain-lead",
    reviewedAt: "2026-07-17T13:30:00.000Z",
  };

  const result = ContentGraphSchema.safeParse(brokenGraph);

  assert.equal(result.success, false);
  assert.match(result.error.issues.map(({ message }) => message).join(" "), /بررسی منبع|منتشرنشده/);
});

test("portable content rejects executable HTML", () => {
  const malicious = structuredClone(contentFoundation.glossaryTerms[0]);
  malicious.explanation["fa-IR"][0].text = '<script>alert("x")</script>';

  assert.equal(GlossaryTermSchema.safeParse(malicious).success, false);

  malicious.explanation["fa-IR"][0].text = '<object data="javascript:alert(1)">';
  assert.equal(GlossaryTermSchema.safeParse(malicious).success, false);
});

test("product snapshot rejects non-allowlisted hosts, sensitive queries, and financial fields", () => {
  const ProductSchema = createProductPublicSnapshotSchema(["shop.example.test"]);
  const baseProduct = {
    id: "cnt:product_public_snapshot:foundation",
    entityType: "product_public_snapshot",
    schemaVersion: 1,
    revisionNumber: 1,
    provenance: {
      origin: "import",
      sourceSystem: "public-product-feed",
      externalRef: "public-coffee-1",
      createdByActorId: "actor:catalog-importer",
      createdAt: "2026-07-17T13:00:00.000Z",
      updatedByActorId: "actor:catalog-importer",
      updatedAt: "2026-07-17T13:00:00.000Z",
    },
    publicProductId: "product:public:coffee-1",
    slug: { canonical: "coffee-foundation", aliases: [] },
    title: { "fa-IR": "قهوه آزمایشی" },
    taxonomyNodeIds: ["tax:brew_method:v60"],
    publicFacts: { flavorLabelsFa: [] },
    availability: "unknown",
    purchaseUrl: "https://shop.example.test/coffee-foundation",
    sourceId: "src:feed:products",
    lifecycle: { status: "in_review", ownerActorId: "actor:catalog-editor" },
  };

  assert.equal(ProductSchema.safeParse(baseProduct).success, true);
  assert.equal(ProductSchema.safeParse({ ...baseProduct, purchaseUrl: "https://evil.example/coffee" }).success, false);
  assert.equal(ProductSchema.safeParse({ ...baseProduct, purchaseUrl: "https://shop.example.test/coffee?token=secret" }).success, false);
  assert.equal(ProductSchema.safeParse({ ...baseProduct, cost: 100 }).success, false);
});

test("recipe revision enforces exact water percentages and duration", () => {
  const baseRecipe = {
    id: "cnt:recipe_revision:v60-foundation-1",
    entityType: "recipe_revision",
    schemaVersion: 1,
    revisionNumber: 1,
    provenance: {
      origin: "manual",
      sourceSystem: "bahar-atlas-foundation-seed",
      createdByActorId: "actor:brew-editor",
      createdAt: "2026-07-17T13:00:00.000Z",
      updatedByActorId: "actor:brew-editor",
      updatedAt: "2026-07-17T13:00:00.000Z",
    },
    recipeId: "cnt:recipe:v60-foundation",
    recipeVersion: "1.0.0",
    coffeeGrams: 15,
    waterGrams: 250,
    ratioWaterToCoffee: 250 / 15,
    waterTemperatureC: { min: 92, max: 96 },
    grind: { label: { "fa-IR": "متوسط رو به ریز" } },
    totalSeconds: { min: 195, max: 195 },
    adjustableInputs: ["coffeeGrams", "waterGrams", "ratioWaterToCoffee"],
    scalingPolicy: "proportional",
    steps: [
      { id: "bloom", order: 1, phaseKey: "bloom", title: { "fa-IR": "شکوفه‌زنی" }, instruction: { "fa-IR": "بستر را خیس کن" }, startOffsetSeconds: 0, durationSeconds: 40, targetCumulativeWaterGrams: 45, waterPercentOfTotal: 18, actionType: "pour" },
      { id: "first-pour", order: 2, phaseKey: "first-pour", title: { "fa-IR": "ریزش اول" }, instruction: { "fa-IR": "ریزش اول" }, startOffsetSeconds: 40, durationSeconds: 20, targetCumulativeWaterGrams: 110, waterPercentOfTotal: 26, actionType: "pour" },
      { id: "second-pour", order: 3, phaseKey: "second-pour", title: { "fa-IR": "ریزش دوم" }, instruction: { "fa-IR": "ریزش دوم" }, startOffsetSeconds: 60, durationSeconds: 20, targetCumulativeWaterGrams: 170, waterPercentOfTotal: 24, actionType: "pour" },
      { id: "third-pour", order: 4, phaseKey: "third-pour", title: { "fa-IR": "ریزش سوم" }, instruction: { "fa-IR": "ریزش سوم" }, startOffsetSeconds: 80, durationSeconds: 20, targetCumulativeWaterGrams: 220, waterPercentOfTotal: 20, actionType: "pour" },
      { id: "final-pour", order: 5, phaseKey: "final-pour", title: { "fa-IR": "پایان" }, instruction: { "fa-IR": "پایان و تخلیه" }, startOffsetSeconds: 100, durationSeconds: 95, targetCumulativeWaterGrams: 250, waterPercentOfTotal: 12, actionType: "finish" },
    ],
    expectedResult: { "fa-IR": [{ type: "paragraph", key: "expected", text: "فنجانی شفاف و متعادل" }] },
    caveats: { "fa-IR": [{ type: "paragraph", key: "caveat", text: "این اعداد نقطه شروع‌اند و باید با مزه تنظیم شوند." }] },
    testEvidenceIds: [],
    citations: [{ sourceId: "src:hario:v60-expert", supports: "procedure", claimKey: "v60-foundation.procedure" }],
    lifecycle: { status: "in_review", ownerActorId: "actor:brew-editor", nextReviewAt: "2026-10-17T13:00:00.000Z" },
    suitableProductLinks: [],
  };

  assert.equal(RecipeRevisionSchema.safeParse(baseRecipe).success, true);

  const invalid = structuredClone(baseRecipe);
  invalid.steps[0].waterPercentOfTotal = 17;
  invalid.steps[4].targetCumulativeWaterGrams = 245;
  invalid.ratioWaterToCoffee = 15;
  const result = RecipeRevisionSchema.safeParse(invalid);

  assert.equal(result.success, false);
  assert.match(result.error.issues.map(({ message }) => message).join(" "), /۱۰۰|آب نهایی|نسبت/);
});

test("published recipe requires practical evidence and Coffee Domain approval", () => {
  const recipe = structuredClone(RecipeRevisionSchema.parse({
    id: "cnt:recipe_revision:minimal",
    entityType: "recipe_revision",
    schemaVersion: 1,
    revisionNumber: 1,
    provenance: {
      origin: "manual", sourceSystem: "test", createdByActorId: "actor:brew-editor", createdAt: "2026-07-17T13:00:00.000Z",
      updatedByActorId: "actor:brew-editor", updatedAt: "2026-07-17T13:00:00.000Z",
    },
    recipeId: "cnt:recipe:v60-minimal",
    recipeVersion: "1.0.0",
    lifecycle: { status: "in_review", ownerActorId: "actor:brew-editor" },
    coffeeGrams: 15,
    waterGrams: 250,
    ratioWaterToCoffee: 250 / 15,
    grind: { label: { "fa-IR": "متوسط" } },
    adjustableInputs: ["coffeeGrams"],
    scalingPolicy: "fixed_only",
    steps: [{ id: "pour", order: 1, phaseKey: "pour", title: { "fa-IR": "ریزش" }, instruction: { "fa-IR": "آب را بریز" }, waterPercentOfTotal: 100, actionType: "pour" }],
    expectedResult: { "fa-IR": [{ type: "paragraph", key: "expected", text: "فنجان متعادل" }] },
    caveats: { "fa-IR": [{ type: "paragraph", key: "caveat", text: "با مزه تنظیم شود." }] },
    citations: [{ sourceId: "src:hario:v60-expert", supports: "procedure", claimKey: "minimal.procedure" }],
  }));
  recipe.lifecycle = { ...recipe.lifecycle, status: "published", publishedAt: "2026-07-17T14:00:00.000Z" };

  const result = RecipeRevisionSchema.safeParse(recipe);

  assert.equal(result.success, false);
  assert.match(result.error.issues.map(({ message }) => message).join(" "), /گزارش تست عملی|Coffee Domain Lead/);
});
