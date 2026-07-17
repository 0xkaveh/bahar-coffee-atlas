"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { calculateElapsedSeconds, scaleRecipeSteps } from "../../lib/brew";
import {
  V60_BASE_DOSE,
  V60_BASE_RATIO,
  v60Equipment,
  v60RecipeSteps,
  v60StepContent,
} from "../../data/v60";
import styles from "./v60.module.css";

type TimerStatus = "idle" | "running" | "paused" | "completed";

const STORAGE_KEY = "bahar:v60-session:v1";
const RECIPE_VERSION = "v60-2026-07-17.1";
const ALLOWED_RATIOS = [15, 16, V60_BASE_RATIO, 17];
const TIMER_STATUSES: TimerStatus[] = ["idle", "running", "paused", "completed"];

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toLocaleString("fa-IR")}:${seconds.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}`;
}

export default function GuidedV60() {
  const [doseInput, setDoseInput] = useState(String(V60_BASE_DOSE));
  const [ratio, setRatio] = useState(V60_BASE_RATIO);
  const [checkedEquipment, setCheckedEquipment] = useState<string[]>([]);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [elapsedAtStart, setElapsedAtStart] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const activeHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const shouldFocusStepRef = useRef(false);

  const dose = Number(doseInput);
  const doseIsValid = Number.isFinite(dose) && dose >= 10 && dose <= 30;
  const scaledSteps = useMemo(
    () => scaleRecipeSteps(v60RecipeSteps, doseIsValid ? dose : V60_BASE_DOSE, ratio),
    [dose, doseIsValid, ratio],
  );
  const totalDuration = scaledSteps[scaledSteps.length - 1]?.endsAtSeconds ?? 0;
  const totalWater = scaledSteps[scaledSteps.length - 1]?.cumulativeWaterGrams ?? 0;
  const pendingStepIndex = scaledSteps.findIndex((step) => elapsedSeconds < step.endsAtSeconds);
  const activeIndex = status === "completed" || pendingStepIndex === -1
    ? scaledSteps.length - 1
    : pendingStepIndex;
  const activeStep = scaledSteps[activeIndex];
  const activeCopy = activeStep ? v60StepContent[activeStep.id as keyof typeof v60StepContent] : undefined;
  const equipmentReady = checkedEquipment.length === v60Equipment.length;
  const announcement = status === "idle" || !activeCopy ? "" : `مرحله ${activeIndex + 1}: ${activeCopy.title}`;
  const sessionIsActive = status === "running" || status === "paused";
  const startHelpIds = [!equipmentReady ? "start-help" : "", !doseIsValid ? "v60-dose-error" : ""].filter(Boolean).join(" ") || undefined;

  useEffect(() => {
    let cancelled = false;
    window.queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const session = JSON.parse(saved) as {
            doseInput?: string;
            ratio?: number;
            checkedEquipment?: string[];
            status?: TimerStatus;
            elapsedSeconds?: number;
            startedAtMs?: number | null;
            elapsedAtStart?: number;
            recipeVersion?: string;
          };
          if (session.recipeVersion !== RECIPE_VERSION) return;
          const restoredDose = Number(session.doseInput);
          if (Number.isFinite(restoredDose) && restoredDose >= 10 && restoredDose <= 30) {
            setDoseInput(String(restoredDose));
          }
          if (typeof session.ratio === "number" && ALLOWED_RATIOS.includes(session.ratio)) {
            setRatio(session.ratio);
          }
          if (Array.isArray(session.checkedEquipment)) {
            const equipmentIds = new Set(v60Equipment.map((item) => item.id));
            setCheckedEquipment([...new Set(session.checkedEquipment.filter((id) => equipmentIds.has(id as typeof v60Equipment[number]["id"])))].slice(0, v60Equipment.length));
          }
          const savedElapsed = typeof session.elapsedSeconds === "number"
            ? Math.min(totalDuration, Math.max(0, Math.floor(session.elapsedSeconds)))
            : 0;
          const restoredStatus = session.status && TIMER_STATUSES.includes(session.status) ? session.status : "idle";
          if (restoredStatus === "running" && typeof session.startedAtMs === "number" && session.startedAtMs <= Date.now()) {
            const restored = calculateElapsedSeconds(
              session.startedAtMs,
              typeof session.elapsedAtStart === "number" ? Math.max(0, session.elapsedAtStart) : savedElapsed,
              Date.now(),
              totalDuration,
            );
            setElapsedSeconds(restored);
            setStatus(restored >= totalDuration ? "completed" : "paused");
          } else {
            setElapsedSeconds(savedElapsed);
            setStatus(restoredStatus === "running" ? "paused" : restoredStatus);
          }
        }
      } catch {
        // A damaged local draft should never block the brewing guide.
      } finally {
        setHydrated(true);
      }
    });
    return () => { cancelled = true; };
  }, [totalDuration]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ recipeVersion: RECIPE_VERSION, doseInput, ratio, checkedEquipment, status, elapsedSeconds, startedAtMs, elapsedAtStart }),
      );
    } catch {
      // Storage can be unavailable in private or restricted browsing contexts.
    }
  }, [checkedEquipment, doseInput, elapsedAtStart, elapsedSeconds, hydrated, ratio, startedAtMs, status]);

  useEffect(() => {
    if (status !== "running" || startedAtMs === null) return;
    const tick = () => {
      const next = calculateElapsedSeconds(startedAtMs, elapsedAtStart, Date.now(), totalDuration);
      setElapsedSeconds(next);
      if (next >= totalDuration) {
        setStatus("completed");
        setStartedAtMs(null);
      }
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [elapsedAtStart, startedAtMs, status, totalDuration]);

  useEffect(() => {
    if (status !== "idle" && shouldFocusStepRef.current) {
      activeHeadingRef.current?.focus();
      shouldFocusStepRef.current = false;
    }
  }, [activeIndex, status]);

  function toggleEquipment(id: string) {
    setCheckedEquipment((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function handlePrimaryAction() {
    if (status === "idle" || status === "completed") {
      shouldFocusStepRef.current = true;
      setElapsedSeconds(0);
      setElapsedAtStart(0);
      setStartedAtMs(Date.now());
      setStatus("running");
      return;
    }
    if (status === "running" && startedAtMs !== null) {
      setElapsedSeconds(calculateElapsedSeconds(startedAtMs, elapsedAtStart, Date.now(), totalDuration));
      setStartedAtMs(null);
      setStatus("paused");
      return;
    }
    setElapsedAtStart(elapsedSeconds);
    setStartedAtMs(Date.now());
    setStatus("running");
  }

  function moveToNextStep() {
    if (!activeStep) return;
    shouldFocusStepRef.current = true;
    const nextElapsed = Math.min(activeStep.endsAtSeconds, totalDuration);
    setElapsedSeconds(nextElapsed);
    if (status === "running") {
      setElapsedAtStart(nextElapsed);
      setStartedAtMs(Date.now());
    }
  }

  return (
    <>
    <section className={styles.guide} aria-labelledby="guided-brew-title">
      <div className={styles.guideHeading}>
        <div>
          <span className={styles.kicker}>دم‌آوری هدایت‌شده</span>
          <h2 id="guided-brew-title">دستور را برای فنجان خودت تنظیم کن</h2>
          <p>این Recipe نقطه شروع است؛ نتیجه را بچش و هر بار فقط یک متغیر را تغییر بده.</p>
        </div>
        <div className={styles.recipeSummary} aria-label="خلاصه دستور محاسبه‌شده">
          <span>آب نهایی</span>
          <strong>{doseIsValid ? `${totalWater.toLocaleString("fa-IR")} گرم` : "—"}</strong>
        </div>
      </div>

      <div className={styles.guideLayout}>
        <aside className={styles.controlPanel} aria-label="آماده‌سازی دستور">
          <div className={styles.fields}>
            <label htmlFor="v60-dose">مقدار قهوه</label>
            <div className={styles.inputShell}>
              <input
                id="v60-dose"
                type="number"
                min="10"
                max="30"
                step="1"
                inputMode="decimal"
                value={doseInput}
                disabled={sessionIsActive}
                onChange={(event) => setDoseInput(event.target.value)}
                aria-invalid={!doseIsValid}
                aria-describedby={!doseIsValid ? "v60-dose-error" : "v60-dose-help"}
              />
              <span aria-hidden="true">گرم</span>
            </div>
            <small id="v60-dose-help">برای V60 سایز ۰۱ یا ۰۲، بین ۱۰ تا ۳۰ گرم.</small>
            {!doseIsValid && <p className={styles.fieldError} id="v60-dose-error">مقدار قهوه باید بین ۱۰ تا ۳۰ گرم باشد.</p>}

            <label htmlFor="v60-ratio">نسبت آب به قهوه</label>
            <select id="v60-ratio" value={ratio} disabled={sessionIsActive} onChange={(event) => setRatio(Number(event.target.value))}>
              <option value={15}>۱:۱۵ — غلیظ‌تر</option>
              <option value={16}>۱:۱۶ — متعادل</option>
              <option value={V60_BASE_RATIO}>۱:۱۶٫۷ — دستور پایه</option>
              <option value={17}>۱:۱۷ — سبک‌تر</option>
            </select>
          </div>

          <fieldset className={styles.checklist}>
            <legend>تجهیزات آماده است؟</legend>
            {v60Equipment.map((item) => (
              <label key={item.id}>
                <input
                  type="checkbox"
                  checked={checkedEquipment.includes(item.id)}
                  onChange={() => toggleEquipment(item.id)}
                />
                <span>{item.id === "coffee" && doseIsValid ? `${dose.toLocaleString("fa-IR")} گرم ${item.label}` : item.label}</span>
              </label>
            ))}
          </fieldset>
        </aside>

        <div className={styles.timelinePanel} aria-busy={!hydrated}>
          <div className={styles.timerCard}>
            <div>
              <span>{status === "idle" ? "زمان هدف" : activeCopy?.kicker}</span>
              <strong role="timer" aria-label={`زمان سپری‌شده ${formatTime(elapsedSeconds)}`}>
                <bdi>{formatTime(elapsedSeconds)}</bdi>
              </strong>
            </div>
            <div>
              <span>مرحله</span>
              <strong>{status === "completed" ? "تمام شد" : `${(activeIndex + 1).toLocaleString("fa-IR")} از ${scaledSteps.length.toLocaleString("fa-IR")}`}</strong>
            </div>
            <progress value={elapsedSeconds} max={totalDuration} aria-label="پیشرفت زمانی دم‌آوری" />
          </div>

          <ol className={styles.timeline}>
            {scaledSteps.map((step, index) => {
              const copy = v60StepContent[step.id as keyof typeof v60StepContent];
              const isCurrent = index === activeIndex && status !== "idle";
              const isComplete = elapsedSeconds >= step.endsAtSeconds;
              return (
                <li key={step.id} className={isCurrent ? styles.currentStep : isComplete ? styles.completeStep : undefined} aria-current={isCurrent ? "step" : undefined}>
                  <div className={styles.stepIndex} aria-hidden="true">{(index + 1).toLocaleString("fa-IR")}</div>
                  <div>
                    <span className={styles.stepKicker}>{copy.kicker}</span>
                    <h3 ref={isCurrent ? activeHeadingRef : undefined} tabIndex={isCurrent ? -1 : undefined}>{copy.title}</h3>
                    <p>{copy.instruction}</p>
                    <dl>
                      <div><dt>تا وزن</dt><dd>{step.cumulativeWaterGrams.toLocaleString("fa-IR")} گرم</dd></div>
                      <div><dt>بازه</dt><dd><bdi>{formatTime(step.startsAtSeconds)}–{formatTime(step.endsAtSeconds)}</bdi></dd></div>
                    </dl>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className={styles.actionBar}>
            <div>
              <span>{activeCopy?.kicker ?? "آماده‌سازی"}</span>
              <strong>{status === "idle" ? "پس از آماده‌شدن تجهیزات شروع کن" : activeCopy?.title}</strong>
            </div>
            <div className={styles.actionButtons}>
              <button
                type="button"
                className={styles.primaryAction}
                onClick={handlePrimaryAction}
                disabled={!equipmentReady || !doseIsValid}
                aria-describedby={startHelpIds}
              >
                {status === "idle" ? "شروع دم‌آوری" : status === "running" ? "مکث" : status === "paused" ? "ادامه" : "شروع دوباره"}
              </button>
              {(status === "running" || status === "paused") && activeIndex < scaledSteps.length - 1 && (
                <button type="button" className={styles.secondaryAction} onClick={moveToNextStep}>مرحله بعد</button>
              )}
            </div>
          </div>
          {!equipmentReady && <p id="start-help" className={styles.startHelp}>برای فعال‌شدن شروع، آماده‌بودن همه تجهیزات را علامت بزن.</p>}
          <p className={styles.srOnly} aria-live="polite">{announcement}</p>
        </div>
      </div>
    </section>
    {status === "completed" && (
      <section className={styles.baharSuggestion} aria-labelledby="suggestion-title">
        <div className={styles.suggestionMark} aria-hidden="true">B</div>
        <div>
          <span className={styles.commercialLabel}>پیشنهاد بحار</span>
          <h2 id="suggestion-title">برای V60، قهوه‌ای با جزئیات عطری روشن انتخاب کن</h2>
          <p>پیشنهاد دقیق باید با پروفایل واقعی محصولات و ذائقه تو تطبیق داده شود. آموزش بدون خرید کامل است؛ اگر خواستی، از کشف طعم شروع کن.</p>
          <Link href="/#discover">رفتن به بخش کشف ذائقه ←</Link>
        </div>
      </section>
    )}
    </>
  );
}
