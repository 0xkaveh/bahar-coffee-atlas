import BrewCalculator from "./components/BrewCalculator";
import { brewMethods, featuredCoffee, learningSteps } from "./data/content";
import { learningPreviewEnabled } from "./domain/learning/preview";
import Link from "next/link";

function BeanMark() {
  return <span className="bean-mark" aria-hidden="true"><i /></span>;
}

export default function HomePage() {
  const showLearningPreview = learningPreviewEnabled();

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="بحار، صفحه اصلی"><BeanMark /><span><strong>بحار</strong><small>راهنمای قهوه</small></span></a>
        <nav aria-label="ناوبری اصلی">
          {showLearningPreview ? <Link className="active" href="/learn">یادگیری</Link> : <a className="active" href="#learn">یادگیری</a>}
          <Link href="/glossary">دانشنامه</Link>
          <a href="#brew">دم‌آوری</a>
          <a href="#discover">کشف</a>
        </nav>
        <a className="profile-link" href="#profile" aria-label="پروفایل من">من</a>
      </header>

      <main id="main-content">
        <section id="top" className="hero">
          <div className="hero-copy">
            <span className="eyebrow">از دانه تا فنجان</span>
            <h1>قهوه را بفهم.<br /><em>بهتر دم کن.</em></h1>
            <p>راهنمای فارسی و ساده‌ای برای شناخت قهوه، پیدا کردن ذائقه و ساختن یک فنجان بهتر.</p>
            <div className="hero-actions">
              {showLearningPreview ? <Link className="button primary" href="/learn">از صفر شروع کن</Link> : <a className="button primary" href="#learn">از صفر شروع کن</a>}
              <a className="button secondary" href="#brew">امروز چی دم کنم؟</a>
            </div>
            <div className="hero-proof" aria-label="ویژگی‌های راهنما">
              <span>آموزش مرحله‌ای</span><span>ابزار کاربردی</span><span>قابل نصب</span>
            </div>
          </div>
          <div className="hero-art" aria-label="تصویرسازی دانه و فنجان قهوه" role="img">
            <div className="sun-ring" /><div className="coffee-cup"><span /></div>
            <div className="floating-bean bean-one" /><div className="floating-bean bean-two" />
            <p>هر فنجان،<br />یک قصه تازه.</p>
          </div>
        </section>

        <section id="learn" className="section learning-section" aria-labelledby="learn-title">
          <div className="section-heading"><div><span className="eyebrow">مسیر پیشنهادی</span><h2 id="learn-title">قهوه از صفر</h2></div><p>نقشه‌ای ده‌درسی از گیاه و دانه تا دم‌آوری، چشیدن و ساختن یک فنجان تکرارپذیر.</p>{showLearningPreview ? <Link href="/learn">دیدن پیش‌نمایش مسیر ←</Link> : <span>در حال آماده‌سازی</span>}</div>
          <ol className="learning-grid">
            {learningSteps.map((step) => <li key={step.number}><span>{step.number}</span><h3>{step.title}</h3><p>{step.text}</p>{showLearningPreview ? <Link href="/learn" aria-label={`پیش‌نمایش بخش ${step.title}`}>پیش‌نمایش <b aria-hidden="true">←</b></Link> : null}</li>)}
          </ol>
        </section>

        <section id="brew" className="section brew-section" aria-labelledby="brew-title">
          <div className="section-heading"><div><span className="eyebrow">انتخاب روش</span><h2 id="brew-title">با چی دم می‌کنی؟</h2></div><a href="/brew/v60">راهنمای کامل V60 ←</a></div>
          <div className="brew-grid">
            {brewMethods.map((method) => <article key={method.id} className="brew-card"><div className="method-icon" aria-hidden="true">{method.icon}</div><div><span className="level">{method.level}</span><h3>{method.title}</h3><p>{method.summary}</p><dl><div><dt>زمان</dt><dd dir="ltr">{method.time}</dd></div><div><dt>نسبت</dt><dd dir="ltr">1:{method.ratio}</dd></div></dl></div><a href={method.id === "v60" ? "/brew/v60" : "#calculator-title"} aria-label={method.id === "v60" ? "بازکردن راهنمای کامل وی‌۶۰" : `محاسبه دستور ${method.title}`}>{method.id === "v60" ? "راهنمای کامل" : "محاسبه دستور"}</a></article>)}
          </div>
        </section>

        <section className="section"><BrewCalculator /></section>

        <section id="discover" className="section discovery" aria-labelledby="discover-title">
          <div className="flavor-panel"><span className="eyebrow">کشف ذائقه</span><h2 id="discover-title">طعم موردعلاقه‌ات را پیدا کن</h2><p>با چند سؤال ساده بفهم چه خاستگاه، رست و خانواده طعمی بیشتر به سلیقه‌ات نزدیک است.</p><a className="button light" href="#taste-test">شروع تست یک‌دقیقه‌ای</a></div>
          <aside className="product-panel" aria-labelledby="product-title"><span className="commercial-label">{featuredCoffee.eyebrow}</span><div className="pack-placeholder" aria-hidden="true"><BeanMark /><b>BAHAR</b><small>COFFEE</small></div><div><h2 id="product-title">{featuredCoffee.name}</h2><p>{featuredCoffee.description}</p><ul aria-label="ویژگی‌های طعمی">{featuredCoffee.flavors.map((flavor) => <li key={flavor}>{flavor}</li>)}</ul><a href="#product">دیدن مشخصات، نه خرید فوری ←</a></div></aside>
        </section>
      </main>

      <footer><a className="brand footer-brand" href="#top"><BeanMark /><strong>بحار</strong></a><p>آموزش معتبر برای یک فنجان بهتر.</p><small>نسخه آزمایشی اطلس قهوه بحار</small></footer>
    </>
  );
}
