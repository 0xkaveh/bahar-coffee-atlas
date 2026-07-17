# پایه فنی اپلیکیشن آموزشی قهوه بحار

وضعیت: تصمیم اولیه فاز صفر
مالک سند: Principal Engineer / Software Architect
دامنه: Consumer App آموزشی و تجربه‌محور قهوه بحار

## ۱. هدف و اصول تصمیم‌گیری

این سند پایه فنی نسخه اول Consumer App را مشخص می‌کند. چرخه اصلی محصول چنین است:

`یادگیری → تجربه عملی دم‌آوری → شناخت ذائقه → پیشنهاد زمینه‌ای و اختیاری قهوه بحار`

اصول معماری:

- نسخه اول با کمترین پیچیدگی عملیاتی ساخته شود، اما مرزهای دامنه روشن بماند.
- محتوای آموزشی بدون خرید نیز کامل و ارزشمند باشد.
- قابلیت‌های اصلی در اینترنت ضعیف و بخشی از آن‌ها آفلاین کار کنند.
- زبان فارسی، RTL، دسترس‌پذیری و موبایل از ابتدا جزو معماری باشند.
- داده حسابداری، سفارش و اطلاعات حساس مالی وارد Consumer App نشود.
- هر تصمیم پیچیده‌تر، مانند microservice، جست‌وجوی مستقل یا checkout داخلی، باید با نیاز واقعی و داده عملیاتی توجیه شود.

## ۲. جداسازی Consumer App از اپ حسابداری موجود

### تصمیم

Consumer App یک محصول و deployment مستقل از اپ حسابداری موجود است. این دو سیستم repository، پایگاه داده، احراز هویت، چرخه انتشار و سطح دسترسی مشترک ندارند.

Consumer App مجاز نیست:

- مستقیماً به دیتابیس حسابداری متصل شود.
- schema یا modelهای داخلی حسابداری را import کند.
- اطلاعات مالی، بهای تمام‌شده، سود، اسناد، طرف‌حساب‌ها یا دسترسی کارکنان را نگهداری کند.
- availability یا price را از query مستقیم روی دیتابیس حسابداری به دست آورد.

### مرز یکپارچه‌سازی

ارتباط صرفاً از طریق یک قرارداد محدود و نسخه‌دار انجام می‌شود:

- حسابداری یا فروشگاه، یک feed/API فقط‌خواندنی از کاتالوگ عمومی ارائه می‌کند.
- Consumer App فقط داده عمومی محصول را ingest می‌کند.
- کلیک خرید به فروشگاه یا checkout موجود handoff می‌شود.
- سفارش، پرداخت، بازپرداخت و تسویه در سیستم فروش باقی می‌ماند.
- خطای سیستم حسابداری نباید صفحات آموزشی یا ژورنال را از کار بیندازد.

قرارداد حداقلی کاتالوگ:

```ts
type PublicProduct = {
  externalProductId: string;
  slug: string;
  titleFa: string;
  shortDescriptionFa?: string;
  imageUrl?: string;
  price?: number;
  currency: "IRR";
  availability: "in_stock" | "out_of_stock" | "unknown";
  purchaseUrl: string;
  updatedAt: string;
};
```

قواعد:

- `externalProductId` شناسه مرزی است و شناسه داخلی حسابداری افشا نمی‌شود.
- قیمت و موجودی دارای `updatedAt` هستند؛ داده قدیمی به‌عنوان لحظه‌ای نمایش داده نمی‌شود.
- در نبود سرویس upstream، وضعیت `unknown` نمایش داده می‌شود و محتوای آموزشی سالم می‌ماند.
- درخواست‌های sync دارای timeout، retry محدود و idempotency هستند.
- handoff خرید شامل context اندازه‌گیری استاندارد است، اما داده شخصی یا متن ژورنال را حمل نمی‌کند.

## ۳. سبک معماری: Modular Monolith

### تصمیم

Consumer App در نسخه اول یک Modular Monolith است: یک codebase، یک pipeline اصلی و یک backend قابل استقرار، با ماژول‌های دامنه‌ای که از طریق interfaceهای مشخص با هم ارتباط دارند.

ماژول‌های دامنه:

1. `content`: مقاله، درس، مسیر آموزشی و منابع
2. `coffee-taxonomy`: مبدا، منطقه، گونه، فرآوری، رست و طعم
3. `brewing`: روش، دستور، مرحله و ماشین‌حساب
4. `identity`: حساب، session و تنظیمات کاربر
5. `taste-profile`: ترجیحات و نتیجه تست ذائقه
6. `journal`: ثبت فنجان، draft آفلاین و همگام‌سازی
7. `recommendations`: قواعد توضیح‌پذیر پیشنهاد محتوا/محصول
8. `catalog`: snapshot عمومی محصولات بحار
9. `commerce-handoff`: تولید لینک خرید و tracking context
10. `analytics`: قرارداد و انتشار eventهای محصول
11. `media`: metadata و variantهای دارایی تصویری

قواعد مرزبندی:

- UI مستقیم به دیتابیس یا CMS متصل نمی‌شود و فقط از application/API layer استفاده می‌کند.
- هر ماژول مالک model، validation و service خود است.
- دسترسی بین ماژول‌ها از طریق public interface انجام می‌شود، نه import از پوشه داخلی ماژول دیگر.
- عملیات دارای side effect از read model جدا نگه داشته می‌شود.
- jobهای پس‌زمینه همان codebase را استفاده می‌کنند، اما entry point مستقل دارند.
- شکستن یک ماژول به سرویس مستقل فقط در صورت bottleneck واقعی عملکرد، امنیت، مالکیت یا مقیاس انجام می‌شود.

### زیرساخت منطقی

```text
Browser / Installed PWA
        │
        ▼
Next.js Web + BFF/API
        │
        ├── Domain Modules
        ├── PostgreSQL
        ├── Headless CMS Adapter
        ├── Object Storage / Image CDN
        ├── Analytics Adapter
        └── Public Catalog Adapter ──► Store/Accounting Boundary
```

## ۴. ساختار پوشه پیشنهادی

این ساختار قراردادی است؛ انتخاب ابزار نهایی می‌تواند نام برخی فایل‌ها را تغییر دهد، اما مرزها باید حفظ شوند.

```text
/
├─ apps/
│  └─ consumer-web/
│     ├─ app/                    # routes, layouts, metadata
│     ├─ components/             # composition سطح صفحه
│     ├─ public/                 # manifest و assetهای ثابت
│     ├─ styles/
│     └─ tests/
├─ packages/
│  ├─ ui/                        # design tokens و primitiveهای RTL
│  ├─ contracts/                 # API, analytics و integration contracts
│  ├─ config/                    # تنظیمات مشترک lint/test/build
│  └─ domain/
│     ├─ content/
│     ├─ coffee-taxonomy/
│     ├─ brewing/
│     ├─ identity/
│     ├─ taste-profile/
│     ├─ journal/
│     ├─ recommendations/
│     ├─ catalog/
│     ├─ commerce-handoff/
│     ├─ analytics/
│     └─ media/
├─ server/
│  ├─ api/                       # transport و serialization
│  ├─ application/               # use cases و orchestration
│  ├─ infrastructure/            # DB, CMS, storage, external adapters
│  ├─ jobs/                      # sync و پردازش‌های پس‌زمینه
│  └─ observability/
├─ db/
│  ├─ migrations/
│  ├─ schema/
│  └─ seeds/
├─ content/
│  ├─ schemas/                   # schemaهای CMS تحت version control
│  └─ fixtures/                  # نمونه محتوای غیرتولیدی
├─ tests/
│  ├─ contract/
│  ├─ integration/
│  └─ e2e/
├─ docs/
│  ├─ adr/
│  ├─ runbooks/
│  └─ technical-foundation.md
└─ tooling/
```

## ۵. راهبرد PWA و آفلاین

### هدف نسخه اول

PWA باید installable، سریع، قابل به‌روزرسانی و در قطع ارتباط برای مسیرهای آموزشی منتخب قابل استفاده باشد. آفلاین کامل کل محصول هدف MVP نیست.

### قابلیت‌های آفلاین

- app shell، navigation و صفحه آفلاین
- مقاله‌ها و دستورهای اخیراً دیده‌شده
- محتوایی که کاربر صریحاً «ذخیره برای آفلاین» کرده است
- ماشین‌حساب نسبت آب/قهوه و پارامترهای دم‌آوری
- ایجاد و ویرایش draft ژورنال
- نمایش آخرین snapshot قابل اعتماد از داده شخصی کم‌حساسیت

موارد آنلاین:

- OTP و ورود اولیه
- قیمت و موجودی معتبر
- handoff خرید
- sync نهایی حساب و ژورنال
- رسانه‌ای که قبلاً cache نشده است

### سیاست cache

| نوع داده | راهبرد | نکته |
|---|---|---|
| App shell و asset نسخه‌دار | Cache First | cache با build version تعویض شود |
| محتوای منتشرشده | Stale While Revalidate | نسخه cache سریع، سپس refresh |
| تصاویر | Cache First با سقف | eviction بر اساس حجم/قدمت |
| API شخصی | Network First | fallback محدود و بدون داده حساس |
| قیمت/موجودی | Network Only | در شکست، `unknown`؛ قیمت قدیمی لحظه‌ای نیست |
| draft ژورنال | Local First | queue و sync پس از اتصال |

### همگام‌سازی و conflict

- هر mutation یک `idempotencyKey`, `clientUpdatedAt` و `entityVersion` دارد.
- queue محلی وضعیت `pending`, `syncing`, `failed`, `synced` را نگه می‌دارد.
- retry با backoff محدود انجام می‌شود.
- در conflict، سرور داده را بی‌صدا overwrite نمی‌کند؛ نسخه محلی حفظ و امکان انتخاب/ادغام ساده نمایش داده می‌شود.
- کاربر همیشه وضعیت sync و خطای قابل اقدام را می‌بیند.

### به‌روزرسانی Service Worker

- نسخه جدید در پس‌زمینه دریافت می‌شود.
- اگر تغییر امن باشد، در navigation بعدی فعال می‌شود.
- برای تغییر دارای ریسک داده، پیام «نسخه جدید آماده است» نمایش داده می‌شود.
- draftهای محلی پیش از activation مهاجرت یا export می‌شوند.
- سناریوی update در تست E2E پوشش داده می‌شود.

## ۶. قراردادهای سطح بالای محتوا و داده

### اصول مشترک

- تمام قراردادها دارای `id`, `schemaVersion`, `createdAt`, `updatedAt` هستند.
- محتوای عمومی دارای `status`, `publishedAt`, `reviewedAt`, `reviewerId` است.
- slug فارسی/لاتین پایدار و redirect برای تغییر slug الزامی است.
- taxonomy به‌صورت reference ذخیره می‌شود، نه متن تکراری.
- متن فارسی و نام تخصصی انگلیسی فیلدهای مجزا دارند.
- زمان با UTC ذخیره و در UI محلی‌سازی می‌شود.
- API error یک شکل ثابت دارد: `code`, `message`, `fieldErrors?`, `requestId`.

### قرارداد محتوای آموزشی

```ts
type LearningContent = {
  id: string;
  schemaVersion: number;
  type: "article" | "lesson" | "brew_guide";
  slug: string;
  titleFa: string;
  summaryFa: string;
  body: unknown; // structured rich text، نه HTML کنترل‌نشده
  difficulty: "beginner" | "intermediate" | "advanced";
  readingMinutes: number;
  taxonomyIds: string[];
  heroMediaId?: string;
  sourceRefs: SourceRef[];
  status: "draft" | "in_review" | "published" | "archived";
  publishedAt?: string;
  reviewedAt?: string;
  updatedAt: string;
};
```

### قرارداد taxonomy

```ts
type TaxonomyTerm = {
  id: string;
  kind: "origin" | "region" | "variety" | "process" | "roast" | "flavor" | "equipment" | "brew_method";
  nameFa: string;
  nameEn?: string;
  slug: string;
  parentId?: string;
  synonyms: string[];
};
```

### قرارداد دستور دم‌آوری

```ts
type BrewRecipe = {
  id: string;
  titleFa: string;
  methodTaxonomyId: string;
  coffeeGrams: number;
  waterGrams: number;
  waterTemperatureC?: number;
  grindLabelFa: string;
  totalSeconds?: number;
  steps: Array<{ order: number; instructionFa: string; durationSeconds?: number; waterGrams?: number }>;
  suitableProductIds?: string[];
  version: number;
};
```

### قرارداد رسانه

هر `MediaAsset` شامل مالک/منبع، وضعیت مجوز استفاده، alt فارسی، نسبت تصویر، focal point، mime type، ابعاد، checksum و variantهای تولیدشده است. انتشار asset بدون `rightsStatus=approved` و `altFa` مجاز نیست. URL اصل فایل مستقیماً به client ارائه نمی‌شود.

### قرارداد پیشنهاد بحار

پیشنهاد باید توضیح‌پذیر و جدا از بدنه محتوا باشد:

```ts
type Recommendation = {
  recommendationId: string;
  contextType: "content" | "brew_method" | "taste_profile";
  contextId: string;
  productId: string;
  reasonCode: string;
  reasonTextFa: string;
  priority: number;
  activeFrom?: string;
  activeUntil?: string;
};
```

## ۷. قرارداد رویدادهای Analytics

### قواعد

- نام eventها انگلیسی، `snake_case` و نسخه‌دار است.
- propertyهای مشترک: `event_version`, `occurred_at`, `anonymous_id`, `session_id`, `page_id`, `locale`, `online_state`.
- `user_id` فقط پس از رضایت و ورود ارسال می‌شود.
- متن آزاد ژورنال، شماره تماس، ایمیل، token و داده پرداخت وارد analytics نمی‌شود.
- هر event در catalog دارای owner، trigger، purpose و privacy class است.
- رویدادهای client با schema runtime validate می‌شوند.

رویدادهای MVP:

| Event | Trigger | Properties اختصاصی |
|---|---|---|
| `page_viewed` | نمایش route معتبر | `page_type`, `content_id?` |
| `content_started` | تعامل معنادار با محتوا | `content_id`, `content_type` |
| `content_completed` | رسیدن به معیار تکمیل | `content_id`, `completion_method` |
| `search_submitted` | ثبت query | `query_normalized`, `filter_ids`, `result_count` |
| `search_zero_result` | نتیجه صفر | `query_normalized`, `filter_ids` |
| `brew_recipe_started` | آغاز دستور | `recipe_id`, `brew_method_id` |
| `brew_recipe_completed` | پایان تایمر/مراحل | `recipe_id`, `duration_seconds` |
| `offline_content_saved` | ذخیره صریح | `content_id`, `estimated_bytes` |
| `journal_draft_created` | ایجاد draft | `brew_method_id`, بدون متن آزاد |
| `journal_sync_succeeded` | sync موفق | `queue_age_seconds`, `attempt_count` |
| `journal_sync_failed` | شکست نهایی قابل نمایش | `error_code`, `attempt_count` |
| `taste_profile_completed` | پایان تست | `profile_segment`, نه پاسخ‌های حساس |
| `recommendation_viewed` | واقعاً در viewport | `recommendation_id`, `product_id`, `reason_code` |
| `recommendation_clicked` | کلیک پیشنهاد | همان موارد + `placement` |
| `commerce_handoff_started` | خروج به فروشگاه | `product_id`, `recommendation_id?` |
| `pwa_install_prompted` | prompt قابل نمایش | `platform` |
| `pwa_installed` | تأیید نصب در پلتفرم پشتیبان | `platform` |

## ۸. بودجه امنیت

این موارد release gate هستند:

- session فقط با cookie دارای `HttpOnly`, `Secure` و `SameSite` مناسب؛ token حساس در `localStorage` ممنوع.
- RBAC حداقل برای `consumer`, `author`, `reviewer`, `admin`.
- MFA برای مدیر CMS و عملیات حساس.
- validation ورودی و output encoding در مرزهای API.
- CSP محدود، HSTS و headerهای امنیتی استاندارد.
- محافظت CSRF برای mutationهای session-based.
- rate limit برای OTP، login، search، upload و endpointهای عمومی پرهزینه.
- upload با URL امضاشده، allowlist نوع فایل، سقف حجم، malware scan و حذف EXIF حساس.
- secretها فقط در secret manager محیط؛ commit یا log شدن secret ممنوع.
- logها فاقد token، PII و متن آزاد کاربر باشند.
- migration و backup رمزگذاری‌شده؛ restore در staging به‌صورت دوره‌ای آزمایش شود.
- dependency و secret scanning در CI.
- آسیب‌پذیری Critical یا High تأییدنشده در مسیر اصلی مانع release است.
- حذف و export داده حساب توسط workflow مشخص پشتیبانی شود.
- threat model برای auth، CMS، media upload، offline storage و commerce handoff پیش از beta تکمیل شود.

## ۹. بودجه عملکرد و تجربه

اندازه‌گیری روی mobile میان‌رده و شبکه محدود انجام می‌شود، نه فقط دستگاه توسعه‌دهنده.

| معیار | بودجه release |
|---|---|
| LCP صفحه اصلی و مقاله در p75 | حداکثر ۲.۵ ثانیه |
| INP در p75 | حداکثر ۲۰۰ میلی‌ثانیه |
| CLS در p75 | حداکثر ۰.۱ |
| TTFB صفحه cacheable در p75 | حداکثر ۸۰۰ میلی‌ثانیه |
| JS اولیه route محتوایی، gzip | هدف حداکثر ۱۸۰KB؛ سقف موقت ۲۲۰KB |
| CSS اولیه، gzip | حداکثر ۵۰KB |
| تصویر hero موبایل | حداکثر ۲۰۰KB در variant مناسب |
| App shell آفلاین | حداکثر ۱MB بدون محتوای انتخابی کاربر |
| پاسخ API read معمول در p95، بدون upstream | حداکثر ۵۰۰ میلی‌ثانیه |
| نرخ خطای server برای مسیر اصلی | کمتر از ۰.۵٪ در پنجره انتشار |

قواعد اجرایی:

- فونت فارسی subset و self-host شود؛ وزن‌های غیرضروری بارگیری نشوند.
- تصویر responsive با width/height قطعی و فرمت بهینه تحویل شود.
- third-party script بدون owner، purpose و بودجه عملکرد ممنوع است.
- بخش‌های غیرضروری route به‌صورت lazy load وارد شوند.
- queryهای N+1 و fetch waterfall در code review رد شوند.
- performance regression در CI یا تست staging گزارش و برای عبور از سقف نیازمند تصمیم ثبت‌شده است.

## ۱۰. Definition of Ready مهندسی

یک قابلیت زمانی Ready است که همه موارد زیر روشن باشند:

- مسئله کاربر، نتیجه مورد انتظار و معیار موفقیت نوشته شده است.
- scope و out-of-scope مشخص است.
- owner محصول، طراحی و مهندسی مشخص‌اند.
- acceptance criteria شامل حالت‌های success، loading، empty، error، offline و permission است.
- طرح mobile و RTL، متن فارسی و رفتار keyboard مشخص است.
- contractهای API، CMS، analytics و integration تعریف یا تغییر آن‌ها شناسایی شده‌اند.
- نیاز به migration، backfill یا feature flag مشخص است.
- طبقه‌بندی داده و پیامد privacy/security بررسی شده است.
- dependency خارجی، fallback، timeout و رفتار failure مشخص است.
- نیازمندی performance و accessibility قابل آزمون است.
- fixture یا محتوای نمونه برای توسعه و QA موجود است.
- test approach و مسئول تأیید مستقل مشخص‌اند.
- ابهام باز با ریسک تغییر معماری یا دوباره‌کاری وجود ندارد.

## ۱۱. Definition of Done مهندسی

یک قابلیت زمانی Done است که:

- acceptance criteria در staging تأیید شده باشد.
- code review توسط فردی غیر از سازنده انجام شده باشد.
- مرز ماژول و قراردادها حفظ و مستندات تغییر به‌روز شده باشند.
- unit، integration، contract و E2E متناسب با ریسک پاس شده باشند.
- RTL، viewportهای هدف، keyboard و screen reader بررسی شده باشند.
- loading، empty، error، offline و retry قابل استفاده باشند.
- analytics eventها با schema صحیح در staging مشاهده شده باشند.
- security checklist پاس و هیچ secret/PII در log یا analytics نباشد.
- performance budget نقض نشده یا exception زمان‌دار و ownerدار ثبت شده باشد.
- logging، metric و alert قابل اقدام برای failure اصلی وجود داشته باشد.
- migration دارای مسیر rollback یا forward-fix آزمایش‌شده باشد.
- feature پرریسک با flag قابل غیرفعال‌کردن باشد.
- QA مستقل و Product Owner sign-off داده باشند.
- runbook عملیات برای failure جدید به‌روز شده باشد.

## ۱۲. Vertical Slice اول

### هدف

اثبات end-to-end جریان «تولید محتوای معتبر → انتشار → مشاهده سریع/آفلاین → پیشنهاد نرم بحار → اندازه‌گیری» بدون ورود به auth، ژورنال کامل یا checkout داخلی.

### سناریوی کاربر

1. نویسنده در CMS یک راهنمای فارسی V60 ایجاد می‌کند.
2. راهنما دارای taxonomy، مراحل ساختاریافته، تصویر دارای مجوز و alt فارسی است.
3. بازبین آن را تأیید و منتشر می‌کند.
4. کاربر صفحه را روی موبایل می‌بیند، دستور را ذخیره و یک بار آفلاین باز می‌کند.
5. یک پیشنهاد زمینه‌ای قهوه بحار با دلیل «مناسب برای این روش دم‌آوری» می‌بیند.
6. کاربر در صورت تمایل به فروشگاه handoff می‌شود.
7. رویدادهای اصلی بدون PII ثبت و در dashboard توسعه قابل اعتبارسنجی‌اند.

### محدوده ساخت

- یک route خانه کوچک و route راهنمای دم‌آوری
- یک content type برای `brew_guide`
- taxonomy حداقلی `brew_method`, `flavor`, `roast`
- adapter خواندن محتوای منتشرشده از CMS
- یک recipe ساختاریافته V60 با ۴ تا ۶ مرحله
- یک `PublicProduct` fixture یا sandbox feed، بدون اتصال مستقیم حسابداری
- یک recommendation rule ثابت و توضیح‌پذیر
- manifest، icon، service worker، offline fallback و ذخیره یک راهنما
- eventهای `page_viewed`, `content_started`, `offline_content_saved`, `recommendation_viewed`, `recommendation_clicked`, `commerce_handoff_started`
- request ID، error logging و health endpoint
- تست contract محتوا/کاتالوگ و E2E مسیر آنلاین/آفلاین

### خارج از محدوده

- login و OTP
- ژورنال و sync شخصی
- جست‌وجوی عمومی
- تست ذائقه و personalization
- checkout، پرداخت و سفارش داخلی
- notification و باشگاه مشتریان
- microservice، queue مستقل یا search engine مستقل

### معیار پذیرش Vertical Slice

- محتوای draft در محیط production قابل مشاهده نیست.
- تغییر منتشرشده پس از revalidation کنترل‌شده دیده می‌شود.
- صفحه V60 روی موبایل RTL، keyboard و screen reader قابل استفاده است.
- پس از ذخیره، صفحه و مراحل بدون شبکه باز می‌شوند.
- قطع شبکه یا feed محصول، محتوای آموزشی را خراب نمی‌کند.
- قیمت نامعتبر یا قدیمی به‌صورت لحظه‌ای نمایش داده نمی‌شود.
- پیشنهاد بحار دلیل روشن دارد و حذف آن ساختار مقاله را نمی‌شکند.
- handoff فقط به دامنه allowlist‌شده انجام می‌شود.
- eventها دقیقاً یک بار در تعامل معمول ثبت می‌شوند و PII ندارند.
- بودجه‌های عملکرد این سند در تست staging رعایت می‌شوند.
- مسیر rollback محتوا و release اپ آزمایش شده است.

### خروجی تصمیم‌گیری پس از Slice

در پایان Slice، تیم باید با شواهد درباره این موارد تصمیم بگیرد:

- مناسب بودن CMS و مدل rich text ساختاریافته
- پیچیدگی واقعی Service Worker و offline storage
- کفایت Modular Monolith و adapterها
- کیفیت قرارداد feed محصولات بحار
- هزینه عملکردی فونت، تصویر و analytics
- اصلاحات لازم پیش از آغاز MVP آموزشی

## ۱۳. تصمیم‌هایی که عمداً به بعد موکول شده‌اند

- انتخاب قطعی vendor برای CMS، hosting، analytics و object storage
- checkout داخلی و اتصال دوطرفه سفارش
- موتور جست‌وجوی مستقل
- recommendation مبتنی بر ML
- push notification
- جداسازی ماژول‌ها به microservice
- اپ native

هرکدام تنها با ADR شامل مسئله، گزینه‌ها، هزینه عملیاتی، ریسک مهاجرت و معیار خروج از راه‌حل فعلی تصویب می‌شود.
