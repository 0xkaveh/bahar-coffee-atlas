import type { Metadata } from "next";
import Link from "next/link";
import { getMediaAssetById } from "../data/media";
import GlossaryExplorer from "./GlossaryExplorer";
import { getPreviewCategory, getPreviewTopicTermIds, glossaryTopics, previewGlossaryTerms } from "./glossary-data";
import styles from "./glossary.module.css";

export const metadata: Metadata = {
  title: "دانشنامه قهوه | اطلس قهوه بحار",
  description: "معنی ساده اصطلاحات قهوه به فارسی؛ از نسبت دم‌آوری و آسیاب تا استخراج و اندازه‌گیری.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "دانشنامه قهوه | اطلس قهوه بحار",
    description: "معنی ساده اصطلاحات قهوه به فارسی؛ از نسبت دم‌آوری و آسیاب تا استخراج و اندازه‌گیری.",
    locale: "fa_IR",
    type: "website",
  },
};

export default function GlossaryPage() {
  const heroMedia = getMediaAssetById("media:illustration:coffee-journey");
  const heroMobile = heroMedia?.variants.find((variant) => variant.key === "mobile-640");
  const heroTablet = heroMedia?.variants.find((variant) => variant.key === "content-960");
  const topics = glossaryTopics.map((topic) => ({
    id: topic.id,
    label: topic.label,
    termIds: getPreviewTopicTermIds(topic.id),
  }));
  const categories = Object.fromEntries(previewGlossaryTerms.map((term) => [term.id, getPreviewCategory(term.id)]));

  return (
    <div className={styles.page}>
      <p className={styles.previewNotice}>نسخه داخلی Foundation — محتوا هنوز برای انتشار عمومی تأیید تخصصی نشده است.</p>
      <header className={styles.header}>
        <Link className={styles.brand} href="/"><span>بحار</span><small>اطلس قهوه</small></Link>
        <nav aria-label="ناوبری اصلی">
          <Link href="/">خانه</Link>
          <Link href="/glossary" aria-current="page">دانشنامه</Link>
          <Link href="/brew/v60">دم‌آوری V60</Link>
        </nav>
      </header>
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="glossary-title">
          <div className={styles.heroCopy}>
            <span className={styles.kicker}>از واژه تا درک بهتر فنجان</span>
            <h1 id="glossary-title">دانشنامه قهوه</h1>
            <p>اصطلاح‌های قهوه را ساده، دقیق و منبع‌دار پیدا کن. فارسی یا انگلیسی جست‌وجو کن و هر مفهوم را با مثال عملی یاد بگیر.</p>
          </div>
          <aside className={styles.heroAside} aria-label="وضعیت محتوای نسخه Foundation">
            <strong>۵ از ۸</strong>
            <p>مدخل برای پیش‌نمایش داخلی آماده است؛ سه مدخل دیگر تا رفع ابهام علمی نمایش داده نمی‌شوند.</p>
          </aside>
          {heroMedia && (
            <figure className={styles.heroMedia}>
              <picture>
                {heroMobile && <source media="(max-width: 700px)" srcSet={heroMobile.path} />}
                {heroTablet && <source media="(max-width: 1100px)" srcSet={heroTablet.path} />}
                <img
                  src={heroMedia.path}
                  width={heroMedia.width}
                  height={heroMedia.height}
                  alt={heroMedia.alt["fa-IR"]}
                  fetchPriority="high"
                />
              </picture>
              <figcaption>تصویر آموزشی تولیدشده برای Preview؛ در انتظار تأیید حقوق و بازبینی رسانه.</figcaption>
            </figure>
          )}
        </section>
        <GlossaryExplorer terms={previewGlossaryTerms} topics={topics} categories={categories} />
      </main>
      <footer className={styles.footer}><strong>اطلس قهوه بحار</strong><small>آموزش معتبر برای یک فنجان بهتر.</small></footer>
    </div>
  );
}
