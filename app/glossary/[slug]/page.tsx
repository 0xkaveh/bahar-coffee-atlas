import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGlossaryMedia } from "../../data/media";
import type { GlossaryTerm } from "../../domain/content/schema";
import {
  getCitationSourceById,
  getGlossaryTermById,
  getGlossaryTermBySlug,
  getReviewStatusLabel,
  getTaxonomyNodeById,
  isGlossaryTermPublic,
  previewGlossaryTerms,
} from "../glossary-data";
import styles from "../glossary.module.css";

type PageProps = { params: Promise<{ slug: string }> };
type RichText = GlossaryTerm["explanation"]["fa-IR"];

export const dynamicParams = false;

export function generateStaticParams() {
  return previewGlossaryTerms.map((term) => ({ slug: term.slug.canonical }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const term = getGlossaryTermBySlug((await params).slug);
  if (!term) return { title: "اصطلاح پیدا نشد | اطلس قهوه بحار", robots: { index: false, follow: false } };
  const title = `${term.title["fa-IR"]} (${term.termNameEn}) | اطلس قهوه بحار`;
  const description = term.oneLineDefinition["fa-IR"];
  const isPublic = isGlossaryTermPublic(term);
  return {
    title,
    description,
    robots: { index: isPublic, follow: isPublic },
    openGraph: { title, description, locale: "fa_IR", type: "article" },
  };
}

function RichTextBlocks({ blocks }: { blocks: RichText }) {
  return <div className={styles.richText}>{blocks.map((block) => {
    if (block.type === "heading") return block.level === 2 ? <h2 key={block.key}>{block.text}</h2> : <h3 key={block.key}>{block.text}</h3>;
    if (block.type === "list") {
      const items = block.items.map((item) => <li key={item}>{item}</li>);
      return block.style === "number" ? <ol key={block.key}>{items}</ol> : <ul key={block.key}>{items}</ul>;
    }
    return <p key={block.key}>{block.text}</p>;
  })}</div>;
}

export default async function GlossaryDetailPage({ params }: PageProps) {
  const term = getGlossaryTermBySlug((await params).slug);
  if (!term) notFound();
  const relatedTerms = term.relatedTermIds.flatMap((id) => {
    const related = getGlossaryTermById(id);
    return related ? [related] : [];
  });
  const taxonomy = term.taxonomyNodeIds.flatMap((id) => {
    const node = getTaxonomyNodeById(id);
    return node ? [node] : [];
  });
  const sources = term.citations.flatMap((citation) => {
    const source = getCitationSourceById(citation.sourceId);
    return source ? [source] : [];
  });
  const termMedia = getGlossaryMedia(term.id);
  const compactMedia = termMedia?.variants.find((variant) => variant.key === "compact-640");
  const grindLegend = term.id === "cnt:glossary_term:grind-size" ? ["درشت", "متوسط", "ریز"] : undefined;

  return (
    <div className={styles.page}>
      <p className={styles.previewNotice}>نسخه داخلی Foundation — این مدخل در انتظار بازبینی تخصصی است.</p>
      <header className={styles.header}>
        <Link className={styles.brand} href="/"><span>بحار</span><small>اطلس قهوه</small></Link>
        <nav aria-label="ناوبری اصلی"><Link href="/">خانه</Link><Link href="/glossary" aria-current="page">دانشنامه</Link><Link href="/brew/v60">دم‌آوری V60</Link></nav>
      </header>
      <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
        <ol><li><Link href="/">خانه</Link></li><li><Link href="/glossary">دانشنامه</Link></li><li aria-current="page">{term.title["fa-IR"]}</li></ol>
      </nav>
      <main id="main-content" className={styles.detail}>
        <header className={styles.detailHeader}>
          <span className={styles.kicker}>اصطلاح قهوه</span>
          <h1>{term.title["fa-IR"]}</h1>
          <p className={styles.termEn} lang="en" dir="ltr">{term.termNameEn}</p>
          <p className={styles.lead}>{term.oneLineDefinition["fa-IR"]}</p>
        </header>
        <div className={styles.reviewBox}><strong>{getReviewStatusLabel(term)}</strong><span>منبع این متن ثبت شده، اما Coffee Domain Lead هنوز آن را برای انتشار عمومی تأیید نکرده است.</span></div>
        {termMedia && (
          <figure className={styles.detailMedia}>
            <picture>
              {compactMedia && <source media="(max-width: 700px)" srcSet={compactMedia.path} />}
              <img src={termMedia.path} width={termMedia.width} height={termMedia.height} alt={termMedia.alt["fa-IR"]} loading="eager" />
            </picture>
            {grindLegend && <ol className={styles.mediaLegend} dir="ltr">{grindLegend.map((label) => <li key={label}><span dir="rtl">{label}</span></li>)}</ol>}
            <figcaption>تصویر آموزشی تولیدشده برای Foundation؛ در انتظار تأیید حقوق و بازبینی رسانه.</figcaption>
          </figure>
        )}
        <div className={styles.detailLayout}>
          <div>
            <section className={styles.contentSection} aria-labelledby="meaning-title"><h2 id="meaning-title">تعریف کامل</h2><RichTextBlocks blocks={term.explanation["fa-IR"]} /></section>
            <section className={styles.contentSection} aria-labelledby="importance-title"><h2 id="importance-title">چرا مهم است؟</h2><RichTextBlocks blocks={term.consumerImportance["fa-IR"]} /></section>
            <section className={styles.contentSection} aria-labelledby="example-title"><h2 id="example-title">مثال عملی</h2><RichTextBlocks blocks={term.practicalExample["fa-IR"]} /></section>
            <section className={styles.contentSection} aria-labelledby="misconception-title"><h2 id="misconception-title">سوءبرداشت رایج</h2><RichTextBlocks blocks={term.commonMisconception["fa-IR"]} /></section>
          </div>
          <aside className={styles.sidePanel} aria-label="اطلاعات تکمیلی اصطلاح">
            <section><h2>موضوع‌ها</h2><ul className={styles.tagList}>{taxonomy.map((node) => <li key={node.id}>{node.labels["fa-IR"]}</li>)}</ul></section>
            {relatedTerms.length > 0 && <section><h2>اصطلاح‌های مرتبط</h2><ul className={styles.relatedList}>{relatedTerms.map((related) => <li key={related.id}><Link href={`/glossary/${related.slug.canonical}`}>{related.title["fa-IR"]}</Link></li>)}</ul></section>}
            <section><h2>منابع</h2><ul className={styles.sourceList}>{sources.map((source) => <li key={source.id}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title["fa-IR"]}<span className="sr-only"> (در زبانه جدید باز می‌شود)</span></a> : source.title["fa-IR"]}<small>{[source.publisher, source.language, source.sourceType].filter(Boolean).join(" · ")}</small></li>)}</ul></section>
          </aside>
        </div>
        <Link className={styles.backLink} href="/glossary">بازگشت به همه اصطلاح‌ها ←</Link>
      </main>
      <footer className={styles.footer}><strong>اطلس قهوه بحار</strong><small>آموزش معتبر برای یک فنجان بهتر.</small></footer>
    </div>
  );
}
