import { z } from "zod";

import {
  DifficultySchema,
  DomainReviewSchema,
  EntityIdSchema,
  LifecycleSchema,
  LocalizedTextSchema,
  ProvenanceSchema,
  SlugSchema,
} from "../content/schema.ts";

export const LEARNING_SCHEMA_VERSION = 1 as const;

const LessonIdSchema = z.string().regex(/^learn:lesson:[a-z0-9]+(?:-[a-z0-9]+)*$/);
const OptionIdSchema = z.string().regex(/^option-[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const KnowledgeCheckSchema = z.object({
  question: LocalizedTextSchema,
  options: z.array(z.object({
    id: OptionIdSchema,
    text: LocalizedTextSchema,
  }).strict()).min(3).max(5),
  correctOptionId: OptionIdSchema,
  explanation: LocalizedTextSchema,
}).strict().superRefine((check, context) => {
  const optionIds = check.options.map((option) => option.id);
  if (new Set(optionIds).size !== optionIds.length) {
    context.addIssue({ code: "custom", path: ["options"], message: "شناسه گزینه‌های پرسش باید یکتا باشد." });
  }
  if (!optionIds.includes(check.correctOptionId)) {
    context.addIssue({ code: "custom", path: ["correctOptionId"], message: "پاسخ درست باید یکی از گزینه‌های موجود باشد." });
  }
});

export const LearningLessonSchema = z.object({
  id: LessonIdSchema,
  entityType: z.literal("learning_lesson"),
  schemaVersion: z.literal(LEARNING_SCHEMA_VERSION),
  revisionNumber: z.number().int().min(1),
  order: z.number().int().min(1).max(10),
  slug: SlugSchema,
  title: LocalizedTextSchema,
  outcome: LocalizedTextSchema,
  level: DifficultySchema,
  durationMinutes: z.number().int().min(2).max(30),
  prerequisiteLessonIds: z.array(LessonIdSchema).max(9),
  keyPoints: z.array(LocalizedTextSchema).min(3).max(5),
  misconception: LocalizedTextSchema,
  knowledgeCheck: KnowledgeCheckSchema,
  nextLessonId: LessonIdSchema.nullable(),
  taxonomyNodeIds: z.array(EntityIdSchema).min(1),
  glossaryTermIds: z.array(EntityIdSchema).min(1),
  citationSourceIds: z.array(EntityIdSchema).min(1),
  contentState: z.enum(["outline", "preview_complete"]),
  provenance: ProvenanceSchema,
  lifecycle: LifecycleSchema,
  review: DomainReviewSchema,
}).strict().superRefine((lesson, context) => {
  for (const [field, values] of [
    ["prerequisiteLessonIds", lesson.prerequisiteLessonIds],
    ["taxonomyNodeIds", lesson.taxonomyNodeIds],
    ["glossaryTermIds", lesson.glossaryTermIds],
    ["citationSourceIds", lesson.citationSourceIds],
  ] as const) {
    if (new Set(values).size !== values.length) {
      context.addIssue({ code: "custom", path: [field], message: `${field} نباید مقدار تکراری داشته باشد.` });
    }
  }
  if (lesson.prerequisiteLessonIds.includes(lesson.id) || lesson.nextLessonId === lesson.id) {
    context.addIssue({ code: "custom", message: "درس نمی‌تواند پیش‌نیاز یا درس بعدی خودش باشد." });
  }
  if (lesson.contentState === "outline" && lesson.lifecycle.status !== "draft") {
    context.addIssue({ code: "custom", path: ["lifecycle", "status"], message: "outline باید در وضعیت draft بماند." });
  }
  if (lesson.contentState === "preview_complete" && !lesson.review.sourceChecked) {
    context.addIssue({ code: "custom", path: ["review", "sourceChecked"], message: "preview کامل باید بررسی منبع شده باشد." });
  }
  if (lesson.lifecycle.status === "published") {
    if (lesson.contentState !== "preview_complete") {
      context.addIssue({ code: "custom", path: ["contentState"], message: "فقط درس کامل قابل انتشار است." });
    }
    if (!lesson.review.sourceChecked || lesson.review.status !== "approved") {
      context.addIssue({ code: "custom", path: ["review"], message: "انتشار به بررسی منبع و تأیید Coffee Domain Lead نیاز دارد." });
    }
  }
});

export type LearningReferenceCatalog = {
  taxonomyNodeIds: ReadonlySet<string>;
  glossaryTermIds: ReadonlySet<string>;
  citationSourceIds: ReadonlySet<string>;
  publishedCitationSourceIds: ReadonlySet<string>;
};

export function createLearningPathSchema(references: LearningReferenceCatalog) {
  return z.object({
    id: z.literal("learn:path:coffee-from-zero"),
    entityType: z.literal("learning_path"),
    schemaVersion: z.literal(LEARNING_SCHEMA_VERSION),
    revisionNumber: z.number().int().min(1),
    slug: z.literal("coffee-from-zero"),
    title: LocalizedTextSchema,
    lessons: z.array(LearningLessonSchema).length(10),
  }).strict().superRefine((path, context) => {
    const ids = path.lessons.map((lesson) => lesson.id);
    const idSet = new Set(ids);
    if (idSet.size !== ids.length) {
      context.addIssue({ code: "custom", path: ["lessons"], message: "شناسه درس‌ها باید یکتا باشد." });
    }
    const slugs = path.lessons.map((lesson) => lesson.slug);
    if (new Set(slugs).size !== slugs.length) {
      context.addIssue({ code: "custom", path: ["lessons"], message: "slug درس‌ها باید یکتا باشد." });
    }

    for (const [index, lesson] of path.lessons.entries()) {
      const expectedOrder = index + 1;
      if (lesson.order !== expectedOrder) {
        context.addIssue({ code: "custom", path: ["lessons", index, "order"], message: "ترتیب درس‌ها باید از ۱ تا ۱۰ پیوسته باشد." });
      }
      const expectedNext = path.lessons[index + 1]?.id ?? null;
      if (lesson.nextLessonId !== expectedNext) {
        context.addIssue({ code: "custom", path: ["lessons", index, "nextLessonId"], message: "nextLessonId باید زنجیره مرتب مسیر را دنبال کند." });
      }
      for (const prerequisiteId of lesson.prerequisiteLessonIds) {
        const prerequisiteIndex = ids.indexOf(prerequisiteId);
        if (!idSet.has(prerequisiteId) || prerequisiteIndex >= index) {
          context.addIssue({ code: "custom", path: ["lessons", index, "prerequisiteLessonIds"], message: "پیش‌نیاز باید یک درس موجود و قبلی باشد؛ چرخه مجاز نیست." });
        }
      }
      for (const taxonomyId of lesson.taxonomyNodeIds) {
        if (!references.taxonomyNodeIds.has(taxonomyId)) context.addIssue({ code: "custom", path: ["lessons", index, "taxonomyNodeIds"], message: `taxonomy ناشناخته: ${taxonomyId}` });
      }
      for (const glossaryId of lesson.glossaryTermIds) {
        if (!references.glossaryTermIds.has(glossaryId)) context.addIssue({ code: "custom", path: ["lessons", index, "glossaryTermIds"], message: `glossary ناشناخته: ${glossaryId}` });
      }
      for (const sourceId of lesson.citationSourceIds) {
        if (!references.citationSourceIds.has(sourceId)) context.addIssue({ code: "custom", path: ["lessons", index, "citationSourceIds"], message: `منبع ناشناخته: ${sourceId}` });
        if (lesson.lifecycle.status === "published" && !references.publishedCitationSourceIds.has(sourceId)) {
          context.addIssue({ code: "custom", path: ["lessons", index, "citationSourceIds"], message: `انتشار با منبع غیرعمومی مجاز نیست: ${sourceId}` });
        }
      }
    }
  });
}

export type LearningLesson = z.infer<typeof LearningLessonSchema>;
export type LearningPath = z.infer<ReturnType<typeof createLearningPathSchema>>;
