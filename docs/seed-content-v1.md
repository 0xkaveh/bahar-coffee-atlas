# Bahar Coffee Atlas — Seed Content v1

## Scope and review policy

این سند یک بسته‌ی کوچک **Foundation** برای شروع مدل محتوا، مسیر «قهوه از صفر» و راهنمای V60 است. این ۱۲ گره‌ی Taxonomy و ۸ مدخل Glossary نماینده‌ی مجموعه‌ی نهایی ۴۰ مدخلی نیستند و نباید به‌عنوان پوشش کامل دانش قهوه منتشر شوند.

- همه‌ی تعریف‌ها برای مخاطب مبتدی و به زبان ساده نوشته شده‌اند.
- `sourceUrl` به منبع مستقیم و معتبر صنعت یا مقاله‌ی علمی اصلی اشاره می‌کند؛ تعریف‌ها ترجمه‌ی لفظ‌به‌لفظ منبع نیستند.
- وضعیت همه‌ی مدخل‌ها `source-checked / domain-review-required` است: منبع بررسی شده، اما پیش از انتشار عمومی باید Coffee Domain Lead ترجمه، دقت فنی و مثال‌های ایرانی را تأیید کند.
- رابطه‌ها فقط با IDهای همین Seed ساخته شده‌اند تا نسخه‌ی Foundation بدون ارجاع شکسته قابل واردکردن باشد.
- `relatedIds` در این سند shorthand تحریریه است؛ importer آن را در runtime به `relatedNodeIds`، `taxonomyNodeIds` و `relatedTermIds` تفکیک می‌کند.

## Taxonomy nodes (12)

### 1. Coffee knowledge

- `id`: `tax:knowledge_domain:coffee-knowledge`
- `slug`: `coffee-knowledge`
- `nameFa`: `دانش قهوه`
- `nameEn`: `Coffee Knowledge`
- `definitionFa`: ریشه‌ی محتوایی اطلس؛ موضوعاتی از گیاه و گونه تا فرآوری، برشته‌کاری، دم‌آوری و تجربه‌ی حسی را زیر یک ساختار آموزشی جمع می‌کند.
- `misconception`: قهوه فقط «روش دم‌آوری» نیست؛ ویژگی فنجان حاصل چند مرحله و چند متغیر در زنجیره‌ی قهوه است.
- `relatedIds`: `tax:species:coffee-species`, `tax:process:post-harvest-processing`, `tax:knowledge_domain:roasting`, `tax:knowledge_domain:brewing`, `tax:knowledge_domain:sensory-evaluation`
- `sourceUrl`: https://sca.coffee/value-assessment/
- `reviewStatus`: `source-checked / domain-review-required`

### 2. Coffee species

- `id`: `tax:species:coffee-species`
- `slug`: `coffee-species`
- `nameFa`: `گونه‌های قهوه`
- `nameEn`: `Coffee Species`
- `definitionFa`: شاخه‌ای برای شناخت گونه‌ها و تنوع ژنتیکی قهوه؛ در Foundation اطلس، عربیکا و روبوستا نقطه‌ی شروع‌اند.
- `misconception`: «گونه» و «واریته» یک چیز نیستند؛ یک گونه می‌تواند واریته‌های متعدد داشته باشد.
- `relatedIds`: `tax:knowledge_domain:coffee-knowledge`, `tax:species:arabica`, `tax:species:robusta`
- `sourceUrl`: https://varieties.worldcoffeeresearch.org/
- `reviewStatus`: `source-checked / domain-review-required`

### 3. Arabica

- `id`: `tax:species:arabica`
- `slug`: `arabica`
- `nameFa`: `عربیکا`
- `nameEn`: `Arabica`
- `definitionFa`: گونه‌ی *Coffea arabica* که خاستگاه تنوع ژنتیکی اصلی آن اتیوپی است و واریته‌های کشت‌شده‌ی فراوانی دارد.
- `misconception`: «عربیکا» نام یک طعم یا تضمین خودکار کیفیت نیست؛ واریته، محیط، فرآوری، رست و دم‌آوری نیز مهم‌اند.
- `relatedIds`: `tax:species:coffee-species`, `tax:species:robusta`, `tax:process:post-harvest-processing`
- `sourceUrl`: https://varieties.worldcoffeeresearch.org/arabica
- `reviewStatus`: `source-checked / domain-review-required`

### 4. Robusta

- `id`: `tax:species:robusta`
- `slug`: `robusta`
- `nameFa`: `روبوستا`
- `nameEn`: `Robusta`
- `definitionFa`: نام رایج قهوه‌های گونه‌ی *Coffea canephora*؛ گونه‌ای با تنوع ژنتیکی گسترده که واریته‌ها و کاربردهای متفاوت دارد.
- `misconception`: روبوستا یک محصول کاملاً یکنواخت یا ذاتاً «بد» نیست؛ تنوع ژنتیکی، کشت و فرآوری می‌توانند نتیجه‌های متفاوتی بسازند.
- `relatedIds`: `tax:species:coffee-species`, `tax:species:arabica`, `tax:process:post-harvest-processing`
- `sourceUrl`: https://varieties.worldcoffeeresearch.org/robusta
- `reviewStatus`: `source-checked / domain-review-required`

### 5. Post-harvest processing

- `id`: `tax:process:post-harvest-processing`
- `slug`: `post-harvest-processing`
- `nameFa`: `فرآوری پس از برداشت`
- `nameEn`: `Post-harvest Processing`
- `definitionFa`: مجموعه‌ی کارهایی که پس از برداشت گیلاس قهوه برای جداکردن و خشک‌کردن دانه‌ی سبز انجام می‌شود؛ روش‌های مختلف می‌توانند ویژگی‌های فیزیکی و حسی متفاوتی ایجاد کنند.
- `misconception`: نام فرآوری به‌تنهایی طعم قطعی فنجان را پیش‌بینی نمی‌کند؛ پژوهش‌ها اثر فرآوری را در کنار ماده‌ی اولیه و شرایط اجرا بررسی می‌کنند.
- `relatedIds`: `tax:process:washed`, `tax:process:natural`, `tax:knowledge_domain:roasting`, `tax:knowledge_domain:sensory-evaluation`
- `sourceUrl`: https://doi.org/10.25186/.v18i.2111
- `reviewStatus`: `source-checked / domain-review-required`

### 6. Washed process

- `id`: `tax:process:washed`
- `slug`: `washed-process`
- `nameFa`: `فرآوری شسته`
- `nameEn`: `Washed Process`
- `definitionFa`: خانواده‌ای از روش‌های فرآوری تر که در آن بخش‌های میوه و موسیلاژ پیش از خشک‌شدن نهایی دانه، با عملیات مکانیکی، تخمیر و شست‌وشو مدیریت یا جدا می‌شوند.
- `misconception`: «شسته» یعنی فقط آب‌کشیدن ساده‌ی دانه نیست؛ ترتیب جداسازی، تخمیر، شست‌وشو و خشک‌کردن بخشی از فرآیند است.
- `relatedIds`: `tax:process:post-harvest-processing`, `tax:process:natural`, `tax:knowledge_domain:sensory-evaluation`
- `sourceUrl`: https://doi.org/10.1016/j.foodchem.2019.125943
- `reviewStatus`: `source-checked / domain-review-required`

### 7. Natural process

- `id`: `tax:process:natural`
- `slug`: `natural-process`
- `nameFa`: `فرآوری طبیعی`
- `nameEn`: `Natural Process`
- `definitionFa`: خانواده‌ای از روش‌های خشک که در آن گیلاس قهوه معمولاً به‌صورت کامل خشک می‌شود و سپس لایه‌های خشک‌شده از دانه جدا می‌شوند.
- `misconception`: واژه‌ی «طبیعی» به معنی نبود تخمیر، نبود کنترل یا تضمین طعم میوه‌ای نیست؛ شیوه و شرایط اجرا بر نتیجه اثر دارند.
- `relatedIds`: `tax:process:post-harvest-processing`, `tax:process:washed`, `tax:knowledge_domain:sensory-evaluation`
- `sourceUrl`: https://www.sciencedirect.com/science/article/pii/S2214785323009422
- `reviewStatus`: `source-checked / domain-review-required`

### 8. Roasting

- `id`: `tax:knowledge_domain:roasting`
- `slug`: `roasting`
- `nameFa`: `برشته‌کاری`
- `nameEn`: `Roasting`
- `definitionFa`: گرم‌کردن کنترل‌شده‌ی قهوه‌ی سبز برای ایجاد تغییرهای فیزیکی و شیمیایی که بر عطر، طعم و ساختار دانه اثر می‌گذارند.
- `misconception`: «هرچه تیره‌تر، قوی‌تر» گزاره‌ی دقیقی نیست؛ درجه‌ی رست بر ویژگی‌های حسی اثر دارد، اما غلظت نوشیدنی به Recipe و استخراج هم وابسته است.
- `relatedIds`: `tax:knowledge_domain:coffee-knowledge`, `tax:knowledge_domain:brewing`, `tax:knowledge_domain:sensory-evaluation`
- `sourceUrl`: https://doi.org/10.1016/j.foodchem.2020.127329
- `reviewStatus`: `source-checked / domain-review-required`

### 9. Brewing

- `id`: `tax:knowledge_domain:brewing`
- `slug`: `brewing`
- `nameFa`: `دم‌آوری`
- `nameEn`: `Brewing`
- `definitionFa`: تماس کنترل‌شده‌ی آب با قهوه‌ی آسیاب‌شده برای انتقال بخشی از مواد محلول قهوه به نوشیدنی.
- `misconception`: دم‌آوری فقط انتخاب دستگاه نیست؛ نسبت، اندازه‌ی آسیاب، دما، زمان و شیوه‌ی تماس نیز نتیجه را تغییر می‌دهند.
- `relatedIds`: `tax:brew_method:pour-over`, `tax:brew_method:v60`, `cnt:glossary_term:brew-ratio`, `cnt:glossary_term:grind-size`, `cnt:glossary_term:extraction-yield`
- `sourceUrl`: https://www.nature.com/articles/s41598-021-85787-1
- `reviewStatus`: `source-checked / domain-review-required`

### 10. Pour-over

- `id`: `tax:brew_method:pour-over`
- `slug`: `pour-over`
- `nameFa`: `دم‌آوری چکه‌ای دستی`
- `nameEn`: `Pour-over`
- `definitionFa`: روش دم‌آوری فیلتری که در آن آب روی بستر قهوه ریخته می‌شود و نوشیدنی با عبور از قهوه و فیلتر به ظرف پایین می‌چکد.
- `misconception`: Pour-over نام یک Recipe ثابت نیست؛ ابزار، مقدارها و الگوی ریزش می‌توانند متفاوت باشند.
- `relatedIds`: `tax:knowledge_domain:brewing`, `tax:brew_method:v60`, `cnt:glossary_term:coffee-dose`, `cnt:glossary_term:brew-ratio`, `cnt:glossary_term:coffee-bloom`
- `sourceUrl`: https://www.hario.co.uk/pages/brew-guides-v60
- `reviewStatus`: `source-checked / domain-review-required`

### 11. V60

- `id`: `tax:brew_method:v60`
- `slug`: `v60`
- `nameFa`: `وی‌۶۰`
- `nameEn`: `V60`
- `definitionFa`: یک دم‌افزار مخروطی Pour-over است که با فیلتر کاغذی استفاده می‌شود؛ راهنمای رسمی Hario برای V60 02 نمونه‌ای با ۱۵ گرم قهوه و ۲۵۰ گرم آب ارائه می‌کند.
- `misconception`: نسبت و زمان راهنمای رسمی نقطه‌ی شروع‌اند، نه قانون همیشگی برای همه‌ی قهوه‌ها و آسیاب‌ها.
- `relatedIds`: `tax:brew_method:pour-over`, `cnt:glossary_term:coffee-dose`, `cnt:glossary_term:brew-ratio`, `cnt:glossary_term:grind-size`, `cnt:glossary_term:coffee-bloom`
- `sourceUrl`: https://www.hario.co.uk/pages/brew-guides-v60-expert
- `reviewStatus`: `source-checked / domain-review-required`

### 12. Sensory evaluation

- `id`: `tax:knowledge_domain:sensory-evaluation`
- `slug`: `sensory-evaluation`
- `nameFa`: `ارزیابی حسی`
- `nameEn`: `Sensory Evaluation`
- `definitionFa`: توصیف و سنجش منظم چیزهایی که در عطر، مزه و حس دهانی قهوه تجربه می‌شوند؛ واژگان WCR برای ایجاد زبان مشترک و قابل تکرار طراحی شده است.
- `misconception`: یک توصیف حسی لزوماً حکم «خوب» یا «بد» نیست؛ WCR Lexicon ابزار توصیفی و بی‌طرف از نظر ارزش‌گذاری است.
- `relatedIds`: `tax:process:post-harvest-processing`, `tax:knowledge_domain:roasting`, `cnt:glossary_term:sensory-acidity`, `cnt:glossary_term:body`
- `sourceUrl`: https://worldcoffeeresearch.org/download/bf904452-fc8c-488f-b591-c0b20d9bcab2
- `reviewStatus`: `source-checked / domain-review-required`

## Glossary entries (8)

### 1. Dose

- `id`: `cnt:glossary_term:coffee-dose`
- `slug`: `coffee-dose`
- `nameFa`: `دوز قهوه`
- `nameEn`: `Coffee Dose`
- `definitionFa`: جرم قهوه‌ی خشک که برای یک دم‌آوری استفاده می‌شود و بهتر است با گرم ثبت شود.
- `misconception`: «یک پیمانه» همیشه دوز یکسانی نمی‌دهد؛ وزن‌کردن، تکرارپذیرتر از تخمین حجمی است.
- `relatedIds`: `tax:knowledge_domain:brewing`, `tax:brew_method:v60`, `cnt:glossary_term:brew-ratio`
- `sourceUrl`: https://www.hario.co.uk/pages/brew-guides-v60-expert
- `reviewStatus`: `source-checked / domain-review-required`

### 2. Brew ratio

- `id`: `cnt:glossary_term:brew-ratio`
- `slug`: `brew-ratio`
- `nameFa`: `نسبت دم‌آوری`
- `nameEn`: `Brew Ratio`
- `definitionFa`: رابطه‌ی جرم قهوه با جرم آب ورودی؛ برای نمونه ۱۵ گرم قهوه و ۲۵۰ گرم آب تقریباً نسبت ۱ به ۱۶٫۷ است.
- `misconception`: نسبت دم‌آوری با درصد استخراج یا غلظت نهایی نوشیدنی یکی نیست.
- `relatedIds`: `tax:knowledge_domain:brewing`, `tax:brew_method:v60`, `cnt:glossary_term:coffee-dose`, `cnt:glossary_term:tds`, `cnt:glossary_term:extraction-yield`
- `sourceUrl`: https://www.hario.co.uk/pages/brew-guides-v60-expert
- `reviewStatus`: `source-checked / domain-review-required`

### 3. Grind size

- `id`: `cnt:glossary_term:grind-size`
- `slug`: `grind-size`
- `nameFa`: `اندازه‌ی آسیاب`
- `nameEn`: `Grind Size`
- `definitionFa`: اندازه‌ی ذرات قهوه پس از آسیاب؛ راهنمای Hario برای Recipe مبنای V60 آسیاب متوسط رو به ریز را پیشنهاد می‌کند و تنظیم آن را بخشی از عیب‌یابی می‌داند.
- `misconception`: یک شماره‌ی آسیاب برای همه‌ی آسیاب‌ها و قهوه‌ها معادل نیست؛ باید با زمان عبور و مزه تنظیم شود.
- `relatedIds`: `tax:knowledge_domain:brewing`, `tax:brew_method:v60`, `cnt:glossary_term:extraction-yield`
- `sourceUrl`: https://www.hario.co.uk/pages/brew-guides-v60-expert
- `reviewStatus`: `source-checked / domain-review-required`

### 4. Bloom

- `id`: `cnt:glossary_term:coffee-bloom`
- `slug`: `coffee-bloom`
- `nameFa`: `بلوم`
- `nameEn`: `Bloom`
- `definitionFa`: مرحله‌ی آغازین Pour-over که در آن آب کافی برای خیس‌شدن کامل بستر ریخته می‌شود و پیش از ادامه‌ی ریزش، مدت کوتاهی صبر می‌کنیم؛ راهنمای Hario حدود ۳۰ ثانیه را به‌عنوان نقطه‌ی شروع ذکر می‌کند.
- `misconception`: بلوم یک حجم و زمان مقدس و ثابت ندارد؛ هدف عملی آن خیس‌شدن بستر پیش از ادامه‌ی Recipe است.
- `relatedIds`: `tax:brew_method:pour-over`, `tax:brew_method:v60`, `cnt:glossary_term:coffee-dose`
- `sourceUrl`: https://www.hario.co.uk/pages/brew-guides-v60-expert
- `reviewStatus`: `source-checked / domain-review-required`

### 5. Extraction yield

- `id`: `cnt:glossary_term:extraction-yield`
- `slug`: `extraction-yield`
- `nameFa`: `بازده استخراج`
- `nameEn`: `Extraction Yield`
- `definitionFa`: سهم جرمی از قهوه‌ی خشک که در فرایند دم‌آوری به نوشیدنی منتقل و حل شده است و معمولاً به درصد بیان می‌شود.
- `misconception`: بازده استخراج همان TDS نیست؛ TDS غلظت مواد محلول در نوشیدنی را بیان می‌کند، ولی بازده استخراج آن را نسبت به جرم قهوه‌ی خشک می‌سنجد.
- `relatedIds`: `tax:knowledge_domain:brewing`, `cnt:glossary_term:brew-ratio`, `cnt:glossary_term:grind-size`, `cnt:glossary_term:tds`
- `sourceUrl`: https://www.nature.com/articles/s41598-021-85787-1
- `reviewStatus`: `source-checked / domain-review-required`

### 6. Total dissolved solids

- `id`: `cnt:glossary_term:tds`
- `slug`: `total-dissolved-solids`
- `nameFa`: `کل مواد جامد محلول`
- `nameEn`: `Total Dissolved Solids (TDS)`
- `definitionFa`: اندازه‌ای برای غلظت مجموع مواد حل‌شده در نوشیدنی قهوه که معمولاً به‌صورت درصد گزارش می‌شود و برای توصیف قدرت یا غلظت نوشیدنی به کار می‌رود.
- `misconception`: TDS به‌تنهایی کیفیت یا خوش‌طعم‌بودن قهوه را ثابت نمی‌کند و با بازده استخراج یکسان نیست.
- `relatedIds`: `tax:knowledge_domain:brewing`, `cnt:glossary_term:brew-ratio`, `cnt:glossary_term:extraction-yield`
- `sourceUrl`: https://www.nature.com/articles/s41598-021-85787-1
- `reviewStatus`: `source-checked / domain-review-required`

### 7. Acidity

- `id`: `cnt:glossary_term:sensory-acidity`
- `slug`: `coffee-acidity`
- `nameFa`: `اسیدیته‌ی حسی`
- `nameEn`: `Sensory Acidity`
- `definitionFa`: برداشت حسی ترش یا اسیدی در مزه و عطر قهوه؛ در واژگان WCR، خانواده‌ی Sour/Acid شامل توصیف‌ها و مرجع‌های قابل مقایسه است.
- `misconception`: اسیدیته‌ی حسی به‌خودی‌خود نشانه‌ی خراب‌بودن یا پایین‌بودن کیفیت نیست؛ واژگان حسی ابتدا توصیف می‌کنند، نه داوری ارزشی.
- `relatedIds`: `tax:knowledge_domain:sensory-evaluation`, `cnt:glossary_term:body`
- `sourceUrl`: https://worldcoffeeresearch.org/download/bf904452-fc8c-488f-b591-c0b20d9bcab2
- `reviewStatus`: `source-checked / domain-review-required`

### 8. Body

- `id`: `cnt:glossary_term:body`
- `slug`: `coffee-body`
- `nameFa`: `بادی یا تن‌واری`
- `nameEn`: `Body / Fullness`
- `definitionFa`: برداشت از پُری، قوام و حضور فیزیکی نوشیدنی در دهان؛ می‌توان آن را با ویژگی‌هایی مانند پُری و ضخامت حس دهانی توصیف کرد.
- `misconception`: بادی همان تلخی یا «قوی‌بودن» عطر نیست؛ یک ویژگی حس دهانی است و باید جداگانه توصیف شود.
- `relatedIds`: `tax:knowledge_domain:sensory-evaluation`, `cnt:glossary_term:sensory-acidity`
- `sourceUrl`: https://worldcoffeeresearch.org/download/bf904452-fc8c-488f-b591-c0b20d9bcab2
- `reviewStatus`: `source-checked / domain-review-required`

## Foundation acceptance checklist

- [x] دقیقاً ۱۲ Taxonomy node و ۸ Glossary entry تعریف شده است.
- [x] هر مدخل ID، slug، نام فارسی/انگلیسی، تعریف ساده، misconception، روابط، منبع مستقیم و وضعیت Review دارد.
- [x] تمام `relatedIds`ها در همین Seed موجودند.
- [x] مرز Foundation و پوشش‌ندادن مجموعه‌ی نهایی ۴۰ مدخلی صریح ثبت شده است.
- [ ] Coffee Domain Lead دقت فنی، برگردان فارسی و مثال‌ها را تأیید کند.
- [ ] Content Designer خوانایی متن را با کاربران مبتدی بررسی کند.
- [ ] پس از تأیید، داده به Schema نهایی CMS تبدیل شود.
