"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  LEARNING_PROGRESS_STORAGE_KEY,
  LEARNING_PROGRESS_STORAGE_VERSION,
  normalizeStoredLearningProgress,
  type StoredLearningProgress,
} from "../domain/learning/progress";
import styles from "./learn.module.css";

export type LearningProgressLabels = {
  regionLabel: string;
  progressLabel: string;
  progressSummary: string;
  completeLesson: string;
  completedLesson: string;
  nextLesson: string;
  storageUnavailable: string;
};

type LearningProgressProps = {
  lessonId: string;
  validLessonIds: readonly string[];
  nextHref?: string;
  totalLessons?: number;
  labels?: Partial<LearningProgressLabels>;
};

const DEFAULT_LABELS: LearningProgressLabels = {
  regionLabel: "پیشرفت دوره",
  progressLabel: "پیشرفت یادگیری",
  progressSummary: "{completed} از {total} درس کامل شده",
  completeLesson: "این درس کامل شد",
  completedLesson: "درس کامل شده است",
  nextLesson: "رفتن به درس بعدی",
  storageUnavailable: "ذخیره پیشرفت در این مرورگر در دسترس نیست.",
};

function formatSummary(template: string, completed: number, total: number) {
  return template
    .replaceAll("{completed}", completed.toLocaleString("fa-IR"))
    .replaceAll("{total}", total.toLocaleString("fa-IR"));
}

export default function LearningProgress({
  lessonId,
  validLessonIds,
  nextHref,
  totalLessons = 10,
  labels: labelOverrides,
}: LearningProgressProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const safeTotal = Math.max(1, Math.floor(totalLessons));
  const allowedLessonIds = useMemo(() => new Set(validLessonIds), [validLessonIds]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const lessonIsComplete = completedLessonIds.includes(lessonId);
  const completedCount = Math.min(completedLessonIds.length, safeTotal);
  const summary = formatSummary(labels.progressSummary, completedCount, safeTotal);

  useEffect(() => {
    let cancelled = false;

    window.queueMicrotask(() => {
      if (cancelled) return;

      try {
        const saved = window.localStorage.getItem(LEARNING_PROGRESS_STORAGE_KEY);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          setCompletedLessonIds(normalizeStoredLearningProgress(parsed, validLessonIds, safeTotal));
        }
      } catch {
        setStorageAvailable(false);
      } finally {
        setHydrated(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [allowedLessonIds, safeTotal, validLessonIds]);

  useEffect(() => {
    if (!hydrated) return;

    try {
      const payload: StoredLearningProgress = {
        version: LEARNING_PROGRESS_STORAGE_VERSION,
        completedLessonIds,
      };
      window.localStorage.setItem(LEARNING_PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      window.queueMicrotask(() => setStorageAvailable(false));
    }
  }, [completedLessonIds, hydrated]);

  function completeLesson() {
    if (lessonIsComplete || !allowedLessonIds.has(lessonId)) return;

    setCompletedLessonIds((current) => [...new Set([...current, lessonId])].slice(0, safeTotal));
    setAnnouncement(labels.completedLesson);
  }

  return (
    <section className={styles.progressCard} aria-label={labels.regionLabel} aria-busy={!hydrated}>
      <div className={styles.progressHeading}>
        <div>
          <span>{labels.progressLabel}</span>
          <strong>{hydrated ? summary : "—"}</strong>
        </div>
        <span className={lessonIsComplete ? styles.completeBadge : styles.pendingBadge}>
          {lessonIsComplete ? labels.completedLesson : labels.completeLesson}
        </span>
      </div>

      <progress
        className={styles.progressBar}
        value={hydrated ? completedCount : 0}
        max={safeTotal}
        aria-label={summary}
      />

      <div className={styles.progressActions}>
        <button type="button" className={styles.primaryAction} onClick={completeLesson} disabled={!hydrated || lessonIsComplete}>
          {lessonIsComplete ? labels.completedLesson : labels.completeLesson}
        </button>
        {lessonIsComplete && nextHref ? <Link href={nextHref}>{labels.nextLesson} ←</Link> : null}
      </div>

      {!storageAvailable ? <p className={styles.storageNotice}>{labels.storageUnavailable}</p> : null}
      <p className={styles.srOnly} aria-live="polite" aria-atomic="true">{announcement}</p>
    </section>
  );
}
