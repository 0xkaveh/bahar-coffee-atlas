import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { coffeeFromZeroLessons } from "../data/learning";
import { learningPreviewEnabled } from "../domain/learning/preview";
import styles from "./learn.module.css";

export const metadata: Metadata = {
  title: "قهوه از صفر | اطلس قهوه بحار",
  description: "مسیر ده‌درسی و فارسی شناخت قهوه؛ از گیاه و فرآوری تا دم‌آوری و چشیدن.",
  robots: { index: false, follow: false },
};

export default function LearnPage() {
  if (!learningPreviewEnabled()) notFound();

  return (
    <div className={styles.page}>
      <header className={styles.siteHeader}>
        <Link href="/" className={styles.brand}><strong>بحار</strong><small>اطلس قهوه</small></Link>
        <nav aria-label="ناوبری مسیر یادگیری">
          <Link href="/">خانه</Link>
          <Link href="/glossary">دانشنامه</Link>
          <Link href="/brew/v60">دم‌آوری V60</Link>
        </nav>
      </header>
      <main id="main-content" className={styles.shell}>
        <section className={styles.header} aria-labelledby="learning-title">
          <span>مسیر یادگیری بنیادین</span>
          <h1 id="learning-title">قهوه از صفر</h1>
          <p>ده ایستگاه کوتاه برای اینکه مسیر قهوه را از گیاه تا فنجان ببینی، مفاهیم اصلی را از هم جدا کنی و بعد با اطمینان بیشتری دم‌آوری را شروع کنی.</p>
          <div className={styles.pathSummary} aria-label="مشخصات مسیر">
            <span>۱۰ درس</span><span>سطح مبتدی</span><span>بدون نیاز به حساب</span>
          </div>
        </section>
        <ol className={styles.lessonGrid}>
          {coffeeFromZeroLessons.map((lesson) => {
            const available = lesson.contentState === "preview_complete";
            const body = (
              <>
                <span className={styles.lessonIndex}>{lesson.order.toLocaleString("fa-IR")}</span>
                <span>
                  <span className={styles.lessonMeta}>
                    <span>{lesson.durationMinutes.toLocaleString("fa-IR")} دقیقه</span>
                    <span>{available ? "آماده پیش‌نمایش" : "در نقشه راه"}</span>
                  </span>
                  <h2>{lesson.title["fa-IR"]}</h2>
                  <p>{lesson.outcome["fa-IR"]}</p>
                </span>
              </>
            );

            return (
              <li key={lesson.id} className={`${styles.lessonCard} ${!available ? styles.plannedCard : ""}`}>
                {available ? <Link className={styles.lessonLink} href={`/learn/${lesson.slug}`}>{body}</Link> : <div className={styles.lessonLink}>{body}</div>}
              </li>
            );
          })}
        </ol>
      </main>
      <footer className={styles.footer}><strong>اطلس قهوه بحار</strong><small>آموزش اول، پیشنهاد محصول فقط وقتی واقعاً مرتبط باشد.</small></footer>
    </div>
  );
}
