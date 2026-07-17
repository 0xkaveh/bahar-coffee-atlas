import assert from "node:assert/strict";
import test from "node:test";

import { contentFoundation } from "../app/data/content-foundation.ts";
import { coffeeFromZeroPath, coffeeJourneyPreview } from "../app/data/learning.ts";
import {
  LEARNING_PROGRESS_STORAGE_VERSION,
  normalizeStoredLearningProgress,
} from "../app/domain/learning/progress.ts";
import { createLearningPathSchema, KnowledgeCheckSchema } from "../app/domain/learning/schema.ts";

const referenceCatalog = {
  taxonomyNodeIds: new Set(contentFoundation.taxonomyNodes.map((node) => node.id)),
  glossaryTermIds: new Set(contentFoundation.glossaryTerms.map((term) => term.id)),
  citationSourceIds: new Set(contentFoundation.citationSources.map((source) => source.id)),
  publishedCitationSourceIds: new Set(contentFoundation.citationSources.filter((source) => source.lifecycle.status === "published").map((source) => source.id)),
};

const PathSchema = createLearningPathSchema(referenceCatalog);

test("coffee-from-zero seed satisfies the strict ten-lesson contract", () => {
  assert.equal(PathSchema.safeParse(coffeeFromZeroPath).success, true);
  assert.equal(coffeeFromZeroPath.lessons.length, 10);
  assert.deepEqual(coffeeFromZeroPath.lessons.map((lesson) => lesson.order), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(coffeeJourneyPreview.contentState, "preview_complete");
  assert.equal(coffeeJourneyPreview.review.sourceChecked, true);
  assert.equal(coffeeJourneyPreview.review.status, "required");
  assert.equal(coffeeJourneyPreview.lifecycle.status, "in_review");
  assert.ok(coffeeFromZeroPath.lessons.slice(1).every((lesson) => lesson.contentState === "outline" && lesson.lifecycle.status === "draft" && !lesson.review.sourceChecked));
});

test("lesson order and next pointers must form one contiguous chain", () => {
  const wrongOrder = structuredClone(coffeeFromZeroPath);
  wrongOrder.lessons[4].order = 7;
  assert.equal(PathSchema.safeParse(wrongOrder).success, false);

  const wrongNext = structuredClone(coffeeFromZeroPath);
  wrongNext.lessons[2].nextLessonId = wrongNext.lessons[5].id;
  assert.equal(PathSchema.safeParse(wrongNext).success, false);
});

test("prerequisites must resolve backwards and cannot create a cycle", () => {
  const unknown = structuredClone(coffeeFromZeroPath);
  unknown.lessons[3].prerequisiteLessonIds = ["learn:lesson:not-found"];
  assert.equal(PathSchema.safeParse(unknown).success, false);

  const cycle = structuredClone(coffeeFromZeroPath);
  cycle.lessons[2].prerequisiteLessonIds = [cycle.lessons[4].id];
  assert.equal(PathSchema.safeParse(cycle).success, false);
});

test("taxonomy, glossary, and source references must resolve to Content Foundation", () => {
  for (const [field, badId] of [
    ["taxonomyNodeIds", "tax:knowledge_domain:not-found"],
    ["glossaryTermIds", "cnt:glossary_term:not-found"],
    ["citationSourceIds", "src:not-found"],
  ]) {
    const broken = structuredClone(coffeeFromZeroPath);
    broken.lessons[0][field] = [badId];
    assert.equal(PathSchema.safeParse(broken).success, false, `${field} should reject unknown IDs`);
  }
});

test("knowledge checks require unique options and a correct answer that exists", () => {
  assert.equal(KnowledgeCheckSchema.safeParse(coffeeJourneyPreview.knowledgeCheck).success, true);

  const missingCorrect = structuredClone(coffeeJourneyPreview.knowledgeCheck);
  missingCorrect.correctOptionId = "option-missing";
  assert.equal(KnowledgeCheckSchema.safeParse(missingCorrect).success, false);

  const duplicateOptions = structuredClone(coffeeJourneyPreview.knowledgeCheck);
  duplicateOptions.options[1].id = duplicateOptions.options[0].id;
  assert.equal(KnowledgeCheckSchema.safeParse(duplicateOptions).success, false);
});

test("publication gate rejects outlines, unapproved review, and non-public sources", () => {
  const publishedOutline = structuredClone(coffeeFromZeroPath);
  publishedOutline.lessons[1].contentState = "outline";
  publishedOutline.lessons[1].lifecycle = {
    status: "published",
    ownerActorId: "actor:learning-architecture",
    publishedAt: "2026-07-18T00:00:00.000Z",
  };
  assert.equal(PathSchema.safeParse(publishedOutline).success, false);

  const unapproved = structuredClone(coffeeFromZeroPath);
  unapproved.lessons[0].lifecycle = {
    status: "published",
    ownerActorId: "actor:learning-architecture",
    publishedAt: "2026-07-18T00:00:00.000Z",
  };
  assert.equal(PathSchema.safeParse(unapproved).success, false);

  const sourcesNotPublic = structuredClone(coffeeFromZeroPath);
  sourcesNotPublic.lessons[0].lifecycle = {
    status: "published",
    ownerActorId: "actor:learning-architecture",
    publishedAt: "2026-07-18T00:00:00.000Z",
  };
  sourcesNotPublic.lessons[0].review = {
    ...sourcesNotPublic.lessons[0].review,
    status: "approved",
    reviewerActorId: "actor:coffee-domain-lead",
    reviewedAt: "2026-07-18T00:00:00.000Z",
  };
  const result = PathSchema.safeParse(sourcesNotPublic);
  assert.equal(result.success, false);
  assert.match(result.error.issues.map((issue) => issue.message).join("\n"), /منبع غیرعمومی/);
});

test("learning progress keeps only unique allowlisted stable lesson IDs", () => {
  const validIds = coffeeFromZeroPath.lessons.map((lesson) => lesson.id);
  const firstId = validIds[0];
  const restored = normalizeStoredLearningProgress({
    version: LEARNING_PROGRESS_STORAGE_VERSION,
    completedLessonIds: [firstId, "coffee-journey", "learn:lesson:unknown", firstId],
  }, validIds, validIds.length);

  assert.deepEqual(restored, [firstId]);
});

test("learning progress ignores corrupt and incompatible payloads", () => {
  const validIds = coffeeFromZeroPath.lessons.map((lesson) => lesson.id);
  assert.deepEqual(normalizeStoredLearningProgress(null, validIds, 10), []);
  assert.deepEqual(normalizeStoredLearningProgress({ version: 999, completedLessonIds: validIds }, validIds, 10), []);
  assert.deepEqual(normalizeStoredLearningProgress({ version: LEARNING_PROGRESS_STORAGE_VERSION, completedLessonIds: "bad" }, validIds, 10), []);
});
