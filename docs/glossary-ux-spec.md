# مشخصات UX/UI دانشنامه اطلس قهوه بحار

وضعیت: مشخصات اجرایی Foundation  
قابلیت: `GLOSSARY-01`  
مسیرها: `/glossary` و `/glossary/[slug]`  
زبان و جهت پایه: فارسی (`fa-IR`)، راست‌به‌چپ  
وابستگی داده: `ContentGraph` نسخه ۱، Taxonomy و Citation Sourceهای تأییدشده

## ۱. هدف و مرز نسخه

دانشنامه باید به کاربر کمک کند یک اصطلاح قهوه را با نام فارسی، نام انگلیسی یا نام‌های رایج دیگر پیدا کند، تعریف ساده و کاربرد عملی آن را بفهمد و به اصطلاح‌های مرتبط برسد. ارزش آموزشی صفحه باید بدون مشاهده یا خرید محصول کامل باشد.

Foundation فعلی شامل ۸ مدخل است و پوشش کامل دانش قهوه محسوب نمی‌شود. همه این مدخل‌ها در داده فعلی `in_review / domain-review-required` هستند؛ بنابراین نمایش عمومی آن‌ها تا تأیید Coffee Domain Lead مجاز نیست. در محیط Preview، وضعیت واقعی با برچسب «در انتظار بازبینی تخصصی» نمایش داده می‌شود و صفحه Preview باید `noindex` باشد.

## ۲. اصول تجربه و طراحی

1. هر صفحه فقط یک هدف اصلی دارد: فهرست برای «پیدا کردن اصطلاح» و جزئیات برای «فهمیدن اصطلاح».
2. جست‌وجو و تعریف، از برند و تجارت جلوترند؛ هیچ تبلیغ، بنر خرید یا محصولی بالاتر از محتوای آموزشی قرار نمی‌گیرد.
3. از رنگ‌های فعلی اطلس استفاده شود؛ رنگ تأکیدی هر view فقط `rust` است و سبز تیره رنگ متن/اقدام اصلی باقی می‌ماند.
4. Gradient، glow، animation، carousel، infinite scroll و widget سفارشی ممنوع است.
5. headingها `text-wrap: balance`، متن‌های توضیحی `text-wrap: pretty` و عدد/تاریخ/تعداد نتیجه `tabular-nums` باشند. `letter-spacing` سفارشی اضافه نشود.
6. کنترل‌های تعاملی native باشند. فیلترها با checkbox، جست‌وجو با `input type="search"` و اقدامات با `button` یا `a` پیاده شوند.
7. focus کاملاً قابل مشاهده باشد و هدف‌های لمسی حداقل `44 × 44 CSS px` داشته باشند.

## ۳. معماری اطلاعات مشترک

ترتیب landmarkها در هر دو مسیر:

1. Skip link به `#main-content`
2. Header و navigation اصلی اطلس
3. `main#main-content`
4. Footer

قواعد مشترک:

- فقط یک `h1` در هر صفحه؛ سطح headingها پرش نکند.
- Breadcrumb در desktop و mobile قابل مشاهده و با `nav aria-label="مسیر صفحه"` و `ol` پیاده شود.
- عنوان انگلیسی داخل `span lang="en" dir="ltr"` قرار گیرد؛ بلوک مستقل انگلیسی با `dir="ltr"` نمایش داده شود.
- بازگشت مرورگر باید query، فیلترها و موقعیت scroll فهرست را حفظ کند.
- URL حالت قابل اشتراک فهرست را نگه دارد: `?q=...&topic=...`. حذف همه حالت‌ها به canonical `/glossary` برگردد.
- pagination یا «نمایش موارد بیشتر» نقطه بازگشت مشخص داشته باشد؛ برای پنج مدخل امن Preview pagination لازم نیست و سه مدخل متوقف‌شده رندر نمی‌شوند.

## ۴. مسیر `/glossary` — فهرست و جست‌وجو

### ۴.۱. سلسله‌مراتب صفحه

1. Breadcrumb: «خانه / دانشنامه»
2. Intro:
   - eyebrow: «دانشنامه قهوه»
   - `h1`: «اصطلاحات قهوه را ساده پیدا کن»
   - توضیح یک‌خطی درباره جست‌وجوی فارسی و انگلیسی
   - شمار کل مدخل‌های قابل نمایش؛ در Preview فعلی صریحاً «۵ از ۸» و دلیل توقف سه مدخل دیگر
3. فرم جست‌وجو
4. فیلتر موضوعی و اقدام «پاک‌کردن همه» در صورت فعال بودن state
5. خلاصه نتیجه با `h2`: حالت عادی «همه اصطلاحات»، حالت جست‌وجو «نتیجه‌های جست‌وجو»
6. grid/list کارت‌ها
7. zero-results، loading، error یا offline state در همان ناحیه نتایج

### ۴.۲. جست‌وجو

فرم با `role="search"`، label قابل مشاهده «جست‌وجوی اصطلاح» و placeholder نمونه «مثلاً نسبت دم‌آوری یا TDS» ارائه شود. دکمه پاک‌کردن فقط وقتی مقدار وجود دارد نمایش داده شود و نام قابل دسترس آن «پاک‌کردن عبارت جست‌وجو» باشد.

دامنه index هر مدخل:

- `title.fa-IR`
- `title.en` و `termNameEn`
- نام اختصاری و aliasهای تحریریه
- canonical slug و slug aliasها
- label و aliasهای فارسی/انگلیسی Taxonomyهای متصل

نکته مدل داده: `GlossaryTerm` نسخه ۱ فیلد alias مستقیم ندارد. Search read-model باید `aliasesFa[]` و `aliasesEn[]` نسخه‌دار داشته باشد یا این داده را از index تحریریه دریافت کند؛ alias نباید با حدس runtime ساخته شود. برای Seed فعلی حداقل نگاشت‌های تأییدشده‌ای مانند `TDS`، «تن‌واری/بادی»، «درجه آسیاب/اندازه آسیاب» و «شکوفایی/بلوم» لازم است.

Normalization فقط روی index مشتق‌شده انجام شود و متن canonical تغییر نکند:

- trim و collapse فاصله‌ها
- یکسان‌سازی `ي/ی` و `ك/ک`
- هم‌ارز دانستن فاصله و نیم‌فاصله برای match
- حذف اعراب و کشیده از query/index
- lowercase برای Latin
- یکسان‌سازی ارقام فارسی، عربی و لاتین برای جست‌وجو

رتبه‌بندی نتیجه:

1. تطابق دقیق نام فارسی یا انگلیسی
2. تطابق دقیق alias یا abbreviation
3. شروع‌شدن نام با query
4. وجود query در نام
5. تطابق Taxonomy متصل

نتیجه‌ها در رتبه برابر با `Intl.Collator("fa")` مرتب شوند. transliteration حدسی فارسی↔Latin در Foundation لازم نیست.

جست‌وجو می‌تواند پس از debounce کوتاه ۳۰۰ تا ۵۰۰ میلی‌ثانیه به‌روزرسانی شود، اما نباید برای هر کلید focus را جابه‌جا کند. query و state فیلتر در URL با `replaceState` همگام شود؛ submit صریح فرم نیز کار کند.

### ۴.۳. فیلتر موضوعی

فیلترها داخل `fieldset` با `legend` قابل مشاهده «فیلتر بر اساس موضوع» و checkboxهای native ارائه شوند. checkbox می‌تواند ظاهر chip داشته باشد، اما semantics و ترتیب Tab آن native باقی بماند. انتخاب چند موضوع مجاز و رابطه بین آن‌ها `OR` است؛ query جست‌وجو با مجموعه فیلترها رابطه `AND` دارد.

فقط موضوع‌هایی که حداقل یک مدخل قابل نمایش دارند نشان داده شوند. label از Taxonomy canonical بیاید، نه رشته تکراری در UI. شمار کنار هر گزینه، شمار نتیجه در state جاری پیش از اعمال همان گزینه است و با رقم فارسی و `tabular-nums` نمایش داده می‌شود.

موضوع‌های Seed:

- دم‌آوری
- V60 / دم‌آوری چکه‌ای، فقط اگر Product تصمیم بگیرد topic سطح دوم را نمایش دهد
- ارزیابی حسی

در موبایل فیلترها wrap می‌شوند؛ scroll افقی اجباری، drawer یا modal برای این مجموعه کوچک لازم نیست. دکمه «پاک‌کردن همه» فقط هنگام وجود query یا فیلتر فعال دیده شود.

### ۴.۴. خلاصه و اعلام نتایج

یک متن بصری مانند «۵ اصطلاح پیدا شد» بالای grid قرار گیرد. نسخه announcement در `role="status" aria-live="polite" aria-atomic="true"` پس از پایدارشدن جست‌وجو به‌روزرسانی شود. فقط تعداد و state نهایی اعلام شود؛ نام همه نتایج خوانده نشود.

تغییر فیلتر یا query نباید focus را خودکار به نتایج ببرد. پس از submit صریح با Enter، focus نیز روی input باقی می‌ماند و screen reader تعداد را از live region می‌شنود.

### ۴.۵. کارت اصطلاح

هر کارت یک `article` درون `ul > li` است و شامل موارد زیر می‌شود:

1. topic اصلی به‌صورت متن/label غیرتعاملی
2. عنوان فارسی در `h3`
3. نام انگلیسی با `lang="en" dir="ltr"`
4. تعریف یک‌خطی؛ حداکثر ۳ خط بصری، ولی متن کامل برای technology کمکی در DOM باقی بماند یا clamp فقط بصری باشد
5. metadata کم‌حجم: سطح (`مقدماتی/میانی/پیشرفته`) و وضعیت بازبینی
6. لینک معنادار «خواندن دربارهٔ {نام اصطلاح}»؛ کل کارت با overlay click target ساخته نشود

تصویر برای کارت Foundation اجباری نیست. اگر تصویر مرتبط و دارای حق استفاده موجود نیست، فضای placeholder یا تصویر تزئینی عمومی قهوه نمایش داده نشود.

وضعیت بازبینی:

- `approved`: «بازبینی تخصصی شده»
- `required`: «در انتظار بازبینی تخصصی»
- `changes_requested`: «نیازمند اصلاح»؛ فقط Preview/Editorial، نه صفحه عمومی

badge صرفاً رنگی نباشد و icon تزئینی آن `aria-hidden="true"` باشد. نام reviewer، actor ID، source system و provenance داخلی هرگز در پاسخ عمومی نمایش داده نشود.

### ۴.۶. حالت بدون نتیجه

بلوک zero-results درون ناحیه نتایج شامل:

- `h2`: «چیزی با این جست‌وجو پیدا نشد»
- متن کوتاه: پیشنهاد بررسی املای فارسی/انگلیسی
- نمایش امن query به‌صورت text، نه HTML
- فقط یک اقدام اصلی: «پاک‌کردن جست‌وجو و فیلترها»

پیشنهاد محصول، CTA خرید یا کارت محبوب‌ها در zero-results ممنوع است.

### ۴.۷. loading، error و offline

- Loading: container نتایج `aria-busy="true"` و status متنی «در حال بارگذاری اصطلاحات»؛ skeleton ساختار کارت را تقلید کند و animation نداشته باشد.
- Error: پیام کنار نتایج و دکمه native «تلاش دوباره»؛ toast تنها کانال خطا نباشد.
- Offline با cache: banner کم‌اهمیت «نسخه ذخیره‌شده را می‌بینی» و نتایج cached قابل استفاده بمانند.
- Offline بدون cache: پیام روشن و یک اقدام «تلاش دوباره»؛ query کاربر حفظ شود.

## ۵. مسیر `/glossary/[slug]` — صفحه اصطلاح

### ۵.۱. سلسله‌مراتب صفحه

1. Breadcrumb: «خانه / دانشنامه / {عنوان فارسی}»
2. header اصطلاح:
   - topic اصلی
   - `h1` فارسی
   - نام انگلیسی با `lang="en" dir="ltr"`
   - تعریف یک‌خطی با وزن بصری بالاتر از متن بدنه
   - metadata: سطح و badge بازبینی
3. «این اصطلاح چرا مهم است؟» از `consumerImportance`
4. «یک مثال عملی» از `practicalExample`
5. callout «برداشت اشتباه رایج» از `commonMisconception`
6. توضیح کامل `explanation`، در صورت طولانی‌تر بودن از تعریف
7. topicهای مرتبط
8. «اصطلاح‌های مرتبط»
9. «منابع و وضعیت بازبینی»
10. اشتراک‌گذاری
11. حداکثر یک بلوک پیشنهاد زمینه‌مند بحار در انتهای کامل محتوای آموزشی و منابع

اگر `explanation` و تعریف یکسان‌اند، متن تکراری دو بار نمایش داده نشود؛ renderer با حفظ heading بعدی، بخش توضیح کامل را حذف می‌کند.

### ۵.۲. بدنه و خوانایی

- ستون اصلی متن در desktop حداکثر حدود `68ch` و در mobile تمام عرض با padding حداقل ۱۶px باشد.
- metadata می‌تواند در desktop کنار header و در mobile زیر تعریف wrap شود.
- callout misconception با border و heading متنی متمایز شود؛ فقط به رنگ یا icon تکیه نکند.
- لینک‌های داخل rich text underline قابل تشخیص و focus visible داشته باشند.
- acronym مانند TDS در اولین استفاده با شکل کامل انگلیسی همراه شود؛ از `<abbr title>` فقط وقتی عنوان برای فهم لازم است استفاده شود و معنی در متن نیز موجود باشد.

### ۵.۳. اصطلاح‌ها و موضوع‌های مرتبط

`relatedTermIds` فقط به مدخل‌های published resolve شود. کارت مرتبط شامل عنوان فارسی، نام انگلیسی و تعریف یک‌خطی است و با `ul` ارائه می‌شود. ترتیب پیشنهادی: رابطه مستقیم تعریف‌شده، سپس اشتراک Taxonomy؛ نتیجه تکراری حذف شود. حداکثر ۴ کارت نمایش داده شود.

اگر هیچ اصطلاح مرتبط منتشرشده وجود ندارد، بخش کامل حذف شود؛ empty card نمایش داده نشود. topicها لینک به `/glossary?topic={canonical-id-or-slug}` هستند و label فارسی canonical را نشان می‌دهند.

### ۵.۴. منابع، provenance عمومی و badge بازبینی

بخش منابع باید برای هر Citation Source این داده‌های عمومی را نشان دهد:

- عنوان منبع
- publisher، اگر موجود است
- نوع منبع با label فارسی
- لینک مستقیم HTTPS یا DOI
- تاریخ دسترسی/بازبینی فقط اگر داده معتبر موجود است

لینک خارجی نام معنادار دارد. اگر در tab جدید باز شود، عبارت «در پنجره جدید» در نام قابل دسترس اعلام و `rel="noopener noreferrer"` تنظیم شود.

خلاصه provenance عمومی:

- `sourceChecked=true` و review required: «منابع بررسی شده‌اند؛ بازبینی تخصصی نهایی نشده است.»
- review approved: «تعریف و منابع، بازبینی تخصصی شده‌اند.» همراه تاریخ بازبینی معتبر
- changes requested: فقط Preview؛ «این مدخل برای اصلاح برگشته است.»

actor ID، نام ابزار تولید، hash، revision audit، یادداشت داخلی reviewer و metadata import عمومی نیستند. Badge نباید عبارت «تأییدشده» را تنها بر اساس `sourceChecked` نشان دهد.

### ۵.۵. اشتراک‌گذاری

اقدام «اشتراک‌گذاری این اصطلاح» یک `button` متنی native است. در مرورگرهای دارای Web Share، عنوان فارسی، تعریف یک‌خطی plain-text و canonical URL ارسال شود. fallback، canonical URL را copy می‌کند و نتیجه در `role="status"` با متن «پیوند کپی شد» اعلام می‌شود. شکست copy با پیام inline و امکان انتخاب لینک نمایش داده شود؛ toast تنها بازخورد نباشد.

دکمه اشتراک‌گذاری CTA اصلی آموزشی نیست و از نظر وزن بصری secondary است. هیچ متن تبلیغاتی یا پارامتر پنهان affiliate به URL اضافه نشود؛ UTM فقط با تصمیم Analytics/Privacy و بدون تغییر canonical مجاز است.

### ۵.۶. مرز پیشنهاد بحار

پیشنهاد محصول روی `/glossary` و داخل نتایج جست‌وجو ممنوع است. در `/glossary/[slug]` فقط در صورت تحقق همه شرایط زیر یک بلوک در انتهای صفحه مجاز است:

1. اصطلاح و Product Snapshot هر دو published و بازبینی‌شده‌اند.
2. `ProductRecommendationLink.placement === "glossary_end"` و `editoriallyApproved=true` است.
3. دلیل تناسب از داده نمایش داده می‌شود، نه متن عمومی «برای شما».
4. برچسب آشکار «پیشنهاد بحار» پیش از عنوان محصول وجود دارد.
5. محتوای آموزشی، related terms و منابع بدون آن کامل‌اند.

این بلوک حداکثر یک محصول نشان می‌دهد و شامل نام، یک دلیل آموزشی و لینک ثانویه «آشنایی با این قهوه» است. قیمت، تخفیف، شمارش معکوس، موجودی ساختگی، popup، sticky CTA، autoplay و عبارت‌های فوریتی ممنوع‌اند. نبود محصول نباید layout خالی بسازد.

## ۶. رفتار RTL و responsive

### Mobile: عرض کمتر از ۵۶۰px

- padding افقی حداقل ۱۴ تا ۱۶px و فاصله عمودی بخش‌ها حداقل ۳۲px.
- search input و دکمه‌های اصلی تمام‌عرض؛ دکمه پاک‌کردن داخل input نباید متن را بپوشاند.
- فیلتر checkboxها wrap می‌شوند و ترتیب DOM همان ترتیب دیداری RTL است.
- کارت‌ها تک‌ستونه‌اند؛ metadata wrap می‌شود و truncate باعث حذف وضعیت review نشود.
- bottom navigation موجود باید `safe-area-inset-bottom` را رعایت کند و محتوای انتهایی زیر آن نرود.
- هیچ بخش `h-screen` یا ارتفاع ثابت viewport ندارد؛ در صورت نیاز `min-height: 100dvh` استفاده شود.

### Tablet/Desktop

- container با همان عرض مرجع فعلی اطلس، حداکثر حدود ۱۱۸۰px.
- نتایج در دو یا سه ستون فقط وقتی هر کارت حداقل حدود ۲۸۰px عرض دارد.
- متن صفحه جزئیات در ستون خوانا باقی می‌ماند؛ aside منابع نباید ترتیب خواندن DOM را خراب کند.
- hover فقط enhancement است و هر affordance با keyboard/focus نیز دیده می‌شود.

برای mixed-direction text از `dir="auto"` روی query بازتاب‌داده‌شده و از wrapperهای صریح `dir="ltr"` برای انگلیسی، URL، DOI و abbreviation استفاده شود. logical CSS properties به‌جای `left/right` ترجیح داده شوند.

## ۷. صفحه‌کلید، focus و screen reader

ترتیب Tab فهرست: skip link ← header/navigation ← search input ← پاک‌کردن query (در صورت وجود) ← فیلترها ← پاک‌کردن همه ← لینک کارت‌ها ← footer.

ترتیب Tab جزئیات: skip link ← header/navigation ← breadcrumb ← لینک‌های بدنه/topic ← اصطلاح‌های مرتبط ← منابع ← اشتراک‌گذاری ← پیشنهاد اختیاری بحار ← footer.

قواعد:

- `tabindex` بزرگ‌تر از صفر ممنوع است.
- هیچ `div` یا `span` نقش button/link نمی‌گیرد.
- focus پس از route navigation روی `main` یا `h1` قابل برنامه‌ریزی است؛ بازگشت browser به فهرست، focus را روی لینک کارت آغازکننده و scroll را به موقعیت قبلی بازمی‌گرداند.
- query/filter update، focus را جابه‌جا نمی‌کند.
- focus outline حذف نمی‌شود و contrast آن روی cream، paper، rust و green بررسی می‌شود.
- disabled action وجود ندارد مگر توضیح inline و `aria-describedby` داشته باشد؛ ترجیح این صفحه پنهان‌کردن اقدام نامعتبر است.
- icon-only control مجاز نیست؛ اگر در breakpoint خاص استفاده شد `aria-label` الزامی و icon `aria-hidden` است.
- `aria-live`ها محدود به شمار نتیجه، بارگذاری/خطا و نتیجه copy هستند تا اعلان تکراری ایجاد نشود.

## ۸. SEO، canonical و Social Share

### `/glossary`

- title پیشنهادی: `دانشنامه قهوه | اطلس قهوه بحار`
- description پیشنهادی: `معنی ساده اصطلاحات قهوه را به فارسی پیدا کنید؛ از نسبت دم‌آوری و آسیاب تا استخراج و ویژگی‌های حسی.`
- canonical: URL مطلق `/glossary`
- query و filter pageها canonical را به `/glossary` برمی‌گردانند؛ Foundation صفحه‌بندی indexable ندارد.
- Open Graph type: `website`

### `/glossary/[slug]`

- title: `{عنوان فارسی} ({نام انگلیسی کوتاه}) | اطلس قهوه بحار`
- description: نسخه plain-text و کوتاه `oneLineDefinition.fa-IR`
- canonical و `og:url`: URL مطلق canonical slug؛ slug alias با redirect دائمی به آن می‌رود.
- Open Graph type: `article`
- `og:locale`: `fa_IR`
- Twitter card: `summary_large_image`
- OG/Twitter image: تصویر اختصاصی تأییدحقوق‌شده اصطلاح؛ در نبود آن، تصویر social ثابت و برندشده اطلس با URL مطلق. تصویر محتوای نامرتبط استفاده نشود.

Next.js Metadata API تنها منبع metadata باشد. `metadataBase` باید از origin production پیکربندی شود؛ localhost برای social validation کافی نیست. title، description، canonical و `og:url` باید هم‌خوان باشند. صفحه Preview یا مدخل غیرpublished `robots: noindex, nofollow` دارد و نباید در sitemap باشد.

Structured data مجاز:

- `DefinedTerm` برای صفحه اصطلاح با `name`، `alternateName` فقط از alias تأییدشده، `description` و `url` واقعی
- `BreadcrumbList` مطابق breadcrumb رندرشده
- در صفحه فهرست، `DefinedTermSet` فقط وقتی اعضا و نام مجموعه واقعاً در صفحه رندر می‌شوند

rating، review count، price، availability، author یا تاریخ ساختگی ممنوع است. hreflang انگلیسی تا زمانی که route انگلیسی واقعی وجود ندارد اضافه نشود. HTML ریشه `lang="fa" dir="rtl"` باقی بماند.

## ۹. معیارهای پذیرش قابل آزمون

### Functional و Search

- [ ] `GL-01` ورود به `/glossary` یک `h1`، search label قابل مشاهده و ۵ مدخل امن Preview را نشان می‌دهد؛ ۳ مدخل Foundation باقی‌مانده تا رفع ایراد تحریریه در UI رندر نمی‌شوند.
- [ ] `GL-02` جست‌وجوی `نسبت دم‌آوری` و `Brew Ratio` هر دو مدخل نسبت دم‌آوری را در رتبه اول برمی‌گردانند.
- [ ] `GL-03` جست‌وجوی alias تأییدشده `TDS` مدخل «کل مواد جامد محلول» را پیدا می‌کند.
- [ ] `GL-04` queryهای `اندازه آسیاب`، `اندازه‌ی آسیاب` و شکل‌های دارای `ي/ك` نتیجه یکسان می‌دهند و متن canonical را تغییر نمی‌دهند.
- [ ] `GL-05` انتخاب موضوع اندازه‌گیری و تحلیل فقط بازده استخراج و کل مواد جامد محلول را نشان می‌دهد؛ شمار نتیجه ۲ است. موضوع ارزیابی حسی تا اصلاح دو مدخل متوقف‌شده نمایش داده نمی‌شود.
- [ ] `GL-06` ترکیب query و چند فیلتر مطابق قرارداد `query AND (topic A OR topic B)` عمل می‌کند.
- [ ] `GL-07` query و topic در URL ذخیره و پس از refresh و Back بازیابی می‌شوند.
- [ ] `GL-08` zero-results فقط پیام، query امن و یک اقدام پاک‌سازی دارد؛ هیچ پیشنهاد محصولی دیده نمی‌شود.

### Detail، Review و Commerce

- [ ] `GL-09` هر canonical slug موجود صفحه ۲۰۰ با عنوان فارسی، انگلیسی، تعریف، اهمیت، مثال، misconception، related terms و منبع معتبر می‌سازد.
- [ ] `GL-10` slug alias با redirect دائمی به canonical می‌رود و slug ناشناخته ۴۰۴ معنادار دارد.
- [ ] `GL-11` مدخل `review.required` در Preview عبارت «در انتظار بازبینی تخصصی» و توضیح منبع‌بررسی‌شده را نشان می‌دهد، اما عبارت «تأییدشده» ندارد.
- [ ] `GL-12` actor ID، source system، content hash و یادداشت داخلی review در DOM یا response عمومی وجود ندارند.
- [ ] `GL-13` related term unpublished نمایش داده نمی‌شود و self/duplicate relation در UI وجود ندارد.
- [ ] `GL-14` صفحه فهرست هیچ محصولی ندارد؛ صفحه جزئیات حداکثر یک پیشنهاد انتهایی با disclosure و دلیل معتبر نشان می‌دهد.
- [ ] `GL-15` حذف یا نامعتبر بودن پیشنهاد محصول هیچ فضای خالی یا CTA خرید باقی نمی‌گذارد.

### Accessibility و Responsive

- [ ] `GL-16` axe-core روی هر دو route در desktop و mobile هیچ violation با impact `critical` یا `serious` گزارش نمی‌کند.
- [ ] `GL-17` تمام جریان جست‌وجو، فیلتر، بازکردن مدخل، منبع، اشتراک و بازگشت فقط با keyboard قابل انجام است؛ focus همیشه قابل مشاهده است.
- [ ] `GL-18` screen reader یک label برای input، یک legend برای فیلترها، شمار نتیجه polite و نتیجه copy را اعلام می‌کند؛ اعلان در هر keystroke انباشته نمی‌شود.
- [ ] `GL-19` heading outline بدون پرش، list/card semantics و breadcrumb label در Accessibility Tree صحیح‌اند.
- [ ] `GL-20` در viewportهای ۳۲۰، ۳۶۰، ۷۶۸ و ۱۲۸۰px overflow افقی، پوشاندن محتوا توسط bottom nav یا touch target کوچک‌تر از ۴۴px وجود ندارد.
- [ ] `GL-21` متن فارسی RTL و نام/URL/DOI انگلیسی LTR خوانده و نمایش داده می‌شوند؛ ترتیب دیداری با ترتیب DOM ناسازگار نیست.
- [ ] `GL-22` loading، error، zero-results و offline بدون وابستگی به رنگ و بدون animation اطلاعات و اقدام روشن دارند.

### Metadata و Share

- [ ] `GL-23` هر route دقیقاً یک title، description، canonical و robots intent صحیح دارد؛ canonical و `og:url` یکسان‌اند.
- [ ] `GL-24` مدخل غیرpublished `noindex,nofollow` است و در sitemap قرار نمی‌گیرد؛ published canonical indexable است.
- [ ] `GL-25` OG/Twitter image URL مطلق، قابل دسترس، پایدار و دارای نسبت مناسب social است؛ preview روی URL deployment واقعی آزموده می‌شود.
- [ ] `GL-26` JSON-LD با validator بررسی می‌شود و فقط داده رندرشده را منعکس می‌کند؛ هیچ rating، قیمت یا review ساختگی ندارد.
- [ ] `GL-27` Web Share یا fallback copy همیشه canonical URL را استفاده می‌کند و موفقیت/شکست را inline و در live region اعلام می‌کند.

### Performance و Publication Gate

- [ ] `GL-28` جست‌وجو و فیلتر روی dataset هدف ۴۰ مدخلی بدون network round-trip پس از بارگذاری و بدون jank محسوس اجرا می‌شود.
- [ ] `GL-29` تصاویر، در صورت وجود، ابعاد صریح، alt مناسب، format بهینه و rights approved دارند؛ placeholder تصویری بی‌معنا وجود ندارد.
- [ ] `GL-30` انتشار عمومی فقط برای lifecycle `published` با review `approved` و Citation Source قابل انتشار انجام می‌شود.

## ۱۰. Definition of UX Ready

پیاده‌سازی زمانی آماده شروع است که Product Owner این موارد را تثبیت کند:

1. canonical production origin برای metadata و share
2. aliasهای فارسی/انگلیسی هر ۸ مدخل و قرارداد Search read-model
3. سطح topic قابل نمایش در Foundation (domain یا subtopic)
4. متن دقیق badgeهای Preview و public
5. تصمیم درباره تصویر social ثابت و rights آن
6. تأیید اینکه هیچ مدخل `in_review` در deployment عمومی index نمی‌شود
