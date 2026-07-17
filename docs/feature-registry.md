# Feature Registry — PWA آموزشی قهوه بحار

## هدف و قواعد ثبت

این فایل مرجع واحد وضعیت قابلیت‌های MVP است. هر feature دقیقاً یک مالک Agent دارد؛ مشارکت دیگر Agentها از طریق dependency و Gate ثبت می‌شود تا مالکیت مبهم یا کار تکراری ایجاد نشود.

### وضعیت‌های مجاز

- `Planned`: Scope و معیار پذیرش اولیه ثبت شده، اما ساخت آغاز نشده است.
- `Ready`: dependencyهای شروع و Definition of Ready کامل‌اند.
- `In Progress`: ساخت یا اعتبارسنجی فعال است و هنوز foundation کامل نشده است.
- `Foundation Complete`: پیاده‌سازی پایه قابل مشاهده است، اما تمام Gateهای انتشار و معیارهای Done عبور نکرده‌اند.
- `Blocked`: مانع مشخص، مالک رفع مانع و اقدام بعدی ثبت شده است.
- `Done`: تمام معیارهای پذیرش، تست‌ها، Gate مستقل و تأیید Product Owner کامل‌اند.

`Foundation Complete` معادل `Done` یا آمادگی انتشار عمومی نیست.

## Registry قابلیت‌های MVP

| ID | نام Feature | مالک Agent | Dependency | وضعیت اولیه | Gate خروج | Acceptance summary |
|---|---|---|---|---|---|---|
| `HOME-01` | خانه و ورودی‌های اصلی تجربه | Frontend/UI Agent | UX foundation، محتوای اولیه، routeهای مقصد، `ANALYTICS-01` | **Foundation Complete** | UX Reviewer + Accessibility QA + Product Owner | خانه فارسی و RTL روی موبایل/دسکتاپ، وعده اصلی، CTAهای مسیر یادگیری و دم‌آوری، معرفی کنترل‌شده بحار، navigation قابل استفاده با صفحه‌کلید، stateهای loading/error و eventهای اصلی را ارائه کند؛ همه CTAها باید به مقصد واقعی برسند. |
| `LEARN-01` | مسیر «قهوه از صفر» | Learning Content Agent | Content templates، `MEDIA-01`، taxonomy، CMS، `GLOSSARY-01` | **In Progress** | Coffee Domain Reviewer + Managing Editor + Product Owner | قرارداد و نقشه ۱۰ درس با پیش‌نیاز، زمان، نتیجه، کنترل فهم، منبع و Gate انتشار آماده است؛ درس اول پشت فلگ صریح `LEARNING_PREVIEW_ENABLED=1` به‌صورت Preview تعاملی و با پیشرفت نسخه‌دار بدون حساب کاربری ساخته شده. برای Foundation Complete هنوز تأیید Coffee Domain Lead، تکمیل محتوای درس‌های ۲ تا ۱۰ و cache آفلاین chunkهای تعاملی لازم است. |
| `GLOSSARY-01` | دانشنامه و اصطلاح‌نامه پایه | Content Architecture Agent | Taxonomy، CMS schema، جست‌وجوی فارسی، `MEDIA-01` | **In Progress** | Coffee Domain Reviewer + Editorial QA + Search/SEO QA | Taxonomy و runtime schema نسخه ۱ همراه ۸ مدخل Foundation و ۱۲ گره منبع‌دار ساخته شده‌اند؛ UI جست‌وجو/فیلتر و صفحه جزئیات برای ۵ مدخل امن پیش‌نمایش آماده است. برای Gate نهایی هنوز اصلاح ۳ مدخل متوقف‌شده، ۳۲ مدخل دیگر، رسانه و تأیید Coffee Domain Lead لازم است. |
| `BREW-01` | راهنماها و Recipeهای دم‌آوری | Brewing Domain Agent | CMS recipe schema، `MEDIA-01`، `CALC-01`، taxonomy محصولات | **In Progress** | Coffee Domain Lead + UX Reviewer + Independent QA | هفت راهنمای روش و حداقل ۱۴ recipe آزمایش‌شده با نسبت، آسیاب، دما، زمان، مراحل، نتیجه مورد انتظار و عیب‌های رایج؛ نسخه و تأیید آزمایش ثبت شده و پیشنهاد بحار دلیل روشن داشته باشد. راهنمای تعاملی V60 ساخته و از نظر فنی آزموده شده، اما آزمایش عملی قهوه و شش روش دیگر باقی است. |
| `CALC-01` | ماشین‌حساب نسبت آب و قهوه | Frontend Tools Agent | قواعد محاسبه تأییدشده، presetهای `BREW-01`، analytics contract | **Foundation Complete** | Coffee Domain Reviewer + Accessibility QA + Test/QA Agent | محاسبه پایه آب از دوز و نسبت اکنون وجود دارد؛ برای خروج از Gate باید validation ورودی، preset هفت روش، واحدهای روشن، edge caseها، کارکرد آفلاین، keyboard/screen-reader، unit test و analytics تکمیل شوند. |
| `TROUBLE-01` | عیب‌یابی طعم و عصاره‌گیری | Coffee Diagnostics Agent | Decision rules، `BREW-01`، `GLOSSARY-01`، analytics contract | **Planned** | Coffee Domain Lead + Safety/Editorial Reviewer + Independent QA | حداقل ۲۰ سناریو در شش دسته طعمی، سؤال تشخیصی کوتاه، علت‌های اولویت‌دار و اصلاح یک متغیر در هر مرحله؛ نتیجه قابل فهم و بدون ادعای قطعی نامعتبر باشد. |
| `TASTE-01` | تست ذائقه و پیشنهاد توضیح‌پذیر | Recommendation Agent | Flavor taxonomy، محصولات تأییدشده `PRODUCT-01`، قواعد پیشنهاد، `ANALYTICS-01` | **Planned** | Coffee Domain Lead + Brand/Commerce Reviewer + Privacy/QA | ۵ تا ۷ سؤال در کمتر از دو دقیقه، خروجی خانواده طعمی/رست/روش و حداکثر سه محصول مرتبط با دلیل؛ بدون اجبار شماره یا حساب و بدون تغییر نتیجه بر اساس موجودی یا حاشیه سود. |
| `PRODUCT-01` | کاتالوگ محتوایی محصولات بحار و handoff نرم | Catalog/Commerce Agent | Public product contract، داده تأییدشده بحار، `MEDIA-01`، recommendation rules، allowlist فروشگاه | **Planned** | Brand Data Owner + Coffee Domain Reviewer + Security QA + Product Owner | ۸ تا ۱۲ صفحه محصول با منشأ، فرآوری، رست، طعم، روش مناسب، تازگی، موجودی معتبر و مسیر تهیه؛ پیشنهادها برچسب‌دار و توضیح‌پذیر و handoff فقط به مقصد allowlist‌شده باشد. |
| `PWA-01` | نصب‌پذیری و تجربه آفلاین | PWA/Platform Agent | App shell، HTTPS deployment، icon set، cache policy، routeهای `HOME-01` و `CALC-01` | **In Progress** | Platform Reviewer + Security QA + E2E QA | manifest، icon، ثبت Service Worker و cache پایه موجود است؛ برای خروج از Gate باید installability واقعی، offline fallback مستقل، cache versioning/eviction، update flow، رفتار آفلاین calculator، عدم cache داده حساس و آزمون E2E آنلاین/آفلاین اثبات شوند. |
| `MEDIA-01` | کتابخانه رسانه و pipeline تصویر | Visual Content Agent | Brand art direction، asset schema، storage/CDN decision، content briefs | **In Progress** | Brand Reviewer + Rights/Editorial QA + Performance QA | آرت‌دایرکشن ۴۲ دارایی، manifest نسخه ۱، validator فایل/checksum/حقوق و سه تصویر آموزشی Pilot با WebP responsive آماده‌اند. تصاویر Pilot هنوز `rights pending / review required` هستند؛ تصاویر واقعی محصول و مراحل هفت روش برای Gate نهایی باقی مانده‌اند. |
| `ANALYTICS-01` | قرارداد رویداد و سنجش KPI | Product Analytics Agent | KPI definitions، consent/privacy decision، route و interaction map همه featureها | **Planned** | Data QA + Privacy/Security Reviewer + Product Owner | رویدادهای activation، تکمیل درس/ابزار، جست‌وجو، نصب، پیشنهاد و handoff با schema نسخه‌دار، بدون PII و بدون ثبت تکراری؛ dashboard بتواند North Star، guardrailها و funnel آموزشی تا تجارت را بازسازی کند. |

## ترتیب dependency پیشنهادی

1. `ANALYTICS-01` قرارداد eventها را پیش از توسعه interactionهای جدید تثبیت می‌کند.
2. `MEDIA-01` schema و قواعد حقوقی/بهینه‌سازی asset را پیش از تولید انبوه محتوا آماده می‌کند.
3. `GLOSSARY-01` taxonomy مشترک را برای `LEARN-01`، `BREW-01` و `TROUBLE-01` فراهم می‌کند.
4. `BREW-01` preset و قواعد تأییدشده را به `CALC-01` و `TROUBLE-01` می‌دهد.
5. `PRODUCT-01` داده محصول معتبر را پیش از فعال‌شدن پیشنهادهای `TASTE-01` فراهم می‌کند.
6. `HOME-01` فقط زمانی Gate نهایی را می‌گذراند که CTAهای آن به featureهای واقعی و قابل استفاده متصل باشند.
7. `PWA-01` پس از پایدارشدن routeها، آزمون نصب و سناریوهای آنلاین/آفلاین را روی vertical slice اجرا می‌کند.

## شواهد وضعیت vertical slice در زمان ایجاد Registry

### `HOME-01` — Foundation Complete

- route خانه در `app/page.tsx` وجود دارد.
- hero، مسیر یادگیری، انتخاب روش، calculator، کشف ذائقه و پیشنهاد نرم محصول در صفحه ترکیب شده‌اند.
- markup اولیه RTL و چند برچسب دسترس‌پذیری وجود دارد.
- هنوز مقصد واقعی تمام CTAها، stateها، analytics و تأیید مستقل UX/accessibility اثبات نشده‌اند.

### `CALC-01` — Foundation Complete

- component مستقل در `app/components/BrewCalculator.tsx` وجود دارد.
- ورودی دوز و نسبت و محاسبه واکنشی آب پیاده شده است.
- خروجی دارای `aria-live` و inputها دارای محدودیت اولیه‌اند.
- preset روش‌ها، validation کامل، تست خودکار و شواهد offline/analytics هنوز ثبت نشده‌اند.

### `PWA-01` — In Progress

- `public/manifest.webmanifest` با حالت standalone، زبان فارسی و جهت RTL وجود دارد.
- Service Worker در `app/pwa-register.tsx` ثبت می‌شود.
- `public/sw.js` app shell پایه را cache و fallback عمومی ارائه می‌کند.
- iconهای کامل platform، fallback مستقل، سیاست cache production، update UX، security review و آزمون install/offline هنوز اثبات نشده‌اند.

## قانون تغییر وضعیت

- مالک Agent درخواست تغییر وضعیت را با لینک شواهد ارائه می‌کند.
- Orchestrator بررسی می‌کند dependency و Gate دور زده نشده باشند.
- تغییر به `Foundation Complete` به شواهد پیاده‌سازی پایه نیاز دارد.
- فقط Independent QA و Product Owner پس از عبور همه Gateها می‌توانند وضعیت `Done` را تأیید کنند.
- هیچ feature صرفاً به دلیل وجود UI، فایل یا demo به `Done` منتقل نمی‌شود.
