import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { contentFoundation } from "../../data/content-foundation";
import { coffeeFromZeroLessons } from "../../data/learning";
import { learningPreviewEnabled } from "../../domain/learning/preview";
import { getMediaAssetById } from "../../data/media";
import LearningProgress from "../LearningProgress";
import LessonCheck from "../LessonCheck";
import styles from "../learn.module.css";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

function getPreviewLesson(slug: string) {
  return coffeeFromZeroLessons.find((lesson) => lesson.slug === slug && lesson.contentState === "preview_complete");
}

export function generateStaticParams() {
  if (!learningPreviewEnabled()) return [];
  return coffeeFromZeroLessons.filter((lesson) => lesson.contentState === "preview_complete").map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const lesson = getPreviewLesson((await params).slug);
  if (!lesson) return { title: "درس پیدا نشد | اطلس قهوه بحار", robots: { index: false, follow: false } };
  return {
    title: `${lesson.title["fa-IR"]} | اطلس قهوه بحار`,
    description: lesson.outcome["fa-IR"],
    robots: { index: false, follow: false },
  };
}

export default async function LessonPage({ params }: PageProps) {
  if (!learningPreviewEnabled()) notFound();
  const lesson = getPreviewLesson((await params).slug);
  if (!lesson) notFound();

  const sources = contentFoundation.citationSources.filter((source) => lesson.citationSourceIds.includes(source.id));
  const media = lesson.order === 1 ? getMediaAssetById("media:illustration:coffee-journey") : undefined;
  const mobileMedia = media?.variants.find((variant) => variant.key === "mobile-640");
  const tabletMedia = media?.variants.find((variant) => variant.key === "content-960");

  return (
    <div className={styles.page}>
      <header className={styles.siteHeader}>
        <Link href="/" className={styles.brand}><strong>بحار</strong><small>اطلس قهوه</small></Link>
        <nav aria-label="ناوبری مسیر یادگیری"><Link href="/learn">همه درس‌ها</Link><Link href="/glossary">دانشنامه</Link></nav>
      </header>
      <main id="main-content" className={styles.lessonMain}>
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه"><Link href="/learn">قهوه از صفر</Link><span aria-hidden="true">/</span><span>درس {lesson.order.toLocaleString("fa-IR")}</span></nav>
        <p className={styles.reviewNotice}>نسخه داخلی Foundation — منابع بررسی شده‌اند؛ تأیید Coffee Domain Lead هنوز باقی است.</p>
        <div className={styles.lessonLayout}>
          <article className={styles.lessonArticle}>
            <div className={styles.lessonMeta}><span>درس {lesson.order.toLocaleString("fa-IR")} از ۱۰</span><span>{lesson.durationMinutes.toLocaleString("fa-IR")} دقیقه</span><span>مبتدی</span></div>
            <h1>{lesson.title["fa-IR"]}</h1>
            <p className={styles.outcome}><strong>در پایان این درس:</strong> {lesson.outcome["fa-IR"]}</p>

            {media && (
              <figure className={styles.lessonMedia}>
                <picture>
                  {mobileMedia && <source media="(max-width: 700px)" srcSet={mobileMedia.path} />}
                  {tabletMedia && <source media="(max-width: 1100px)" srcSet={tabletMedia.path} />}
                  <img src={media.path} width={media.width} height={media.height} alt={media.alt["fa-IR"]} />
                </picture>
                <figcaption>نقشه تصویری مسیر دانه تا فنجان؛ در انتظار تأیید نهایی رسانه.</figcaption>
              </figure>
            )}

            <h2>پنج ایستگاه اصلی مسیر</h2>
            <ol className={styles.keyPoints}>
              {lesson.keyPoints.map((point, index) => <li key={point["fa-IR"]}><span>{(index + 1).toLocaleString("fa-IR")}</span><p>{point["fa-IR"]}</p></li>)}
            </ol>

            <aside className={styles.misconception} aria-labelledby="misconception-title">
              <h2 id="misconception-title">یک سوءبرداشت رایج</h2>
              <p>{lesson.misconception["fa-IR"]}</p>
            </aside>

            <section aria-labelledby="check-title">
              <h2 id="check-title">کنترل فهم کوتاه</h2>
              <LessonCheck
                question={lesson.knowledgeCheck.question["fa-IR"]}
                options={lesson.knowledgeCheck.options.map((option) => ({ id: option.id, text: option.text["fa-IR"] }))}
                correctOptionId={lesson.knowledgeCheck.correctOptionId}
                explanation={lesson.knowledgeCheck.explanation["fa-IR"]}
              />
            </section>

            <section className={styles.sources} aria-labelledby="sources-title">
              <h2 id="sources-title">منابع این درس</h2>
              <ul>{sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title["fa-IR"]}</a><span>{source.publisher}</span></li>)}</ul>
            </section>
          </article>
          <aside className={styles.progressAside}>
            <LearningProgress
              lessonId={lesson.id}
              validLessonIds={coffeeFromZeroLessons.map((item) => item.id)}
              totalLessons={coffeeFromZeroLessons.length}
              nextHref="/learn"
              labels={{ nextLesson: "بازگشت به نقشه درس‌ها" }}
            />
          </aside>
        </div>
      </main>
      <footer className={styles.footer}><strong>اطلس قهوه بحار</strong><small>این درس بدون مشاهده یا خرید محصول کامل است.</small></footer>
    </div>
  );
}
