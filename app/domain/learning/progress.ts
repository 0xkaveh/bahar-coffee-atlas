export const LEARNING_PROGRESS_STORAGE_KEY = "bahar:atlas:learning-progress:v1";
export const LEARNING_PROGRESS_STORAGE_VERSION = 1;

export type StoredLearningProgress = {
  version: number;
  completedLessonIds: string[];
};

export function normalizeStoredLearningProgress(
  value: unknown,
  validLessonIds: readonly string[],
  maximum: number,
) {
  if (!value || typeof value !== "object") return [];

  const candidate = value as Partial<StoredLearningProgress>;
  if (candidate.version !== LEARNING_PROGRESS_STORAGE_VERSION || !Array.isArray(candidate.completedLessonIds)) return [];

  const allowed = new Set(validLessonIds);
  return [...new Set(candidate.completedLessonIds.filter((id): id is string => typeof id === "string" && allowed.has(id)))]
    .slice(0, Math.max(0, Math.floor(maximum)));
}
