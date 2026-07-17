"use client";

import { FormEvent, useState } from "react";
import styles from "./learn.module.css";

type CheckOption = { id: string; text: string };

type LessonCheckProps = {
  question: string;
  options: CheckOption[];
  correctOptionId: string;
  explanation: string;
};

export default function LessonCheck({ question, options, correctOptionId, explanation }: LessonCheckProps) {
  const [selectedId, setSelectedId] = useState("");
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    setResult(selectedId === correctOptionId ? "correct" : "incorrect");
  }

  return (
    <form className={styles.knowledgeCheck} onSubmit={submit}>
      <fieldset>
        <legend>{question}</legend>
        <div className={styles.checkOptions}>
          {options.map((option) => (
            <label key={option.id}>
              <input
                type="radio"
                name="lesson-check"
                value={option.id}
                checked={selectedId === option.id}
                onChange={() => {
                  setSelectedId(option.id);
                  setResult(null);
                }}
              />
              <span>{option.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" disabled={!selectedId}>بررسی پاسخ</button>
      <div className={styles.checkFeedback} aria-live="polite" aria-atomic="true">
        {result && (
          <p data-result={result}>
            <strong>{result === "correct" ? "درست گفتی." : "یک‌بار دیگر به ترتیب مسیر نگاه کن."}</strong>
            {explanation}
          </p>
        )}
      </div>
    </form>
  );
}
