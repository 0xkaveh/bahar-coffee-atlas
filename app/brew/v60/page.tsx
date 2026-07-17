import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import GuidedV60 from "./GuidedV60";
import { v60Sources, v60Troubleshooting } from "../../data/v60";
import styles from "./v60.module.css";

export const metadata: Metadata = {
  title: "راهنمای دم‌آوری V60 | بحار",
  description: "دستور فارسی و مرحله‌به‌مرحله V60 با محاسبه مقدار آب، زمان‌بندی و عیب‌یابی طعم.",
};

export default function V60Page() {
  return (
    <>
      <header className={styles.siteHeader}>
        <Link className={styles.brand} href="/" aria-label="بحار، بازگشت به صفحه اصلی">
          <span aria-hidden="true">ب</span>
          <strong>بحار</strong>
        </Link>
        <nav aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <span aria-hidden="true">/</span>
          <Link href="/#brew">دم‌آوری</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">V60</span>
        </nav>
      </header>

      <main id="main-content" className={styles.pageMain}>
        <section className={styles.hero} aria-labelledby="v60-title">
          <div className={styles.heroCopy}>
            <span className={styles.kicker}>راهنمای دم‌آوری دستی</span>
            <h1 id="v60-title">یک فنجان شفاف و متعادل با V60</h1>
            <p>از آماده‌سازی فیلتر تا آخرین ریزش، قدم‌به‌قدم همراهت هستیم. مقدارها با دوز قهوه‌ی تو دوباره محاسبه می‌شوند.</p>
            <dl className={styles.heroFacts}>
              <div><dt>دستور پایه</dt><dd>۱۵ گرم / ۲۵۰ گرم</dd></div>
              <div><dt>دمای شروع</dt><dd>۹۲–۹۶ درجه</dd></div>
              <div><dt>زمان هدف</dt><dd>۲:۳۰–۳:۱۵</dd></div>
              <div><dt>سطح</dt><dd>تازه‌کار</dd></div>
            </dl>
            <a className={styles.heroCta} href="#guided-brew-title">آماده‌سازی و شروع</a>
          </div>
          <figure className={styles.heroImage}>
            <Image
              src="/images/brew/v60-hero-v1.webp"
              alt="دریپر V60 روی سرور شیشه‌ای همراه کتل و دانه‌های قهوه"
              width={1536}
              height={1024}
              priority
              sizes="(max-width: 860px) 100vw, 52vw"
            />
            <figcaption>تصویرسازی اختصاصی راهنمای بحار؛ عکس محصول واقعی نیست.</figcaption>
          </figure>
        </section>

        <section className={styles.principles} aria-labelledby="before-title">
          <div>
            <span className={styles.kicker}>پیش از شروع</span>
            <h2 id="before-title">عددها راهنما هستند، مزه تصمیم می‌گیرد</h2>
          </div>
          <p>نوع دانه، رست، آب، آسیاب و شیوه ریزش روی نتیجه اثر می‌گذارند. این دستور یک نقطه شروع قابل تکرار است؛ اگر فنجان را دوست داشتی، لازم نیست فقط برای رسیدن به یک زمان خاص آن را تغییر بدهی.</p>
        </section>

        <GuidedV60 />

        <section className={styles.troubleshooting} aria-labelledby="troubleshooting-title">
          <div className={styles.sectionHeading}>
            <span className={styles.kicker}>بعد از چشیدن</span>
            <h2 id="troubleshooting-title">فنجان آن‌طور که می‌خواستی نشد؟</h2>
            <p>در هر تلاش فقط یک تغییر کوچک انجام بده و دوباره نتیجه را بچش.</p>
          </div>
          <div className={styles.troubleGrid}>
            {v60Troubleshooting.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.action}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.sources} aria-labelledby="sources-title">
          <h2 id="sources-title">منابع و وضعیت بازبینی</h2>
          <p>این دستور پیش از انتشار عمومی هنوز باید با چند دانه و آسیاب خانگی توسط متخصص قهوه بحار آزمایش عملی شود.</p>
          <ul>
            {v60Sources.map((source) => (
              <li key={source.href}><a href={source.href} target="_blank" rel="noreferrer">{source.label}</a></li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={styles.footer}>
        <Link href="/">بحار</Link>
        <p>آموزش معتبر برای یک فنجان بهتر.</p>
      </footer>
    </>
  );
}
