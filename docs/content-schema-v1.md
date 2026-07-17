# قرارداد مدل داده محتوای اطلس قهوه بحار — v1

## ۱. هدف و دامنه

این سند قرارداد مفهومی داده برای محتوای اطلس را تعریف می‌کند. قرارداد به CMS، API، ORM، پایگاه داده و vendor مشخصی وابسته نیست و باید بتوان آن را به JSON Schema، TypeScript، GraphQL، SQL یا مدل یک Headless CMS نگاشت کرد.

دامنه این نسخه:

- مدخل دانشنامه (`GlossaryTerm`)
- درس (`Lesson`)
- روش دم‌آوری (`BrewMethod`)
- Recipe، نسخه و مراحل آن (`Recipe`, `RecipeRevision`, `RecipeStep`)
- قاعده عیب‌یابی (`TroubleshootingRule`)
- دارایی رسانه‌ای و حقوق استفاده (`MediaAsset`)
- snapshot عمومی محصول (`ProductPublicSnapshot`)
- منبع و استناد (`CitationSource`, `CitationRef`)
- گره Taxonomy (`TaxonomyNode`)
- بازبینی تحریریه و تخصصی (`EditorialReview`)

این سند **طبقه‌بندی محتوایی، نام شاخه‌ها، سلسله‌مراتب نهایی Taxonomy یا لیست اصطلاحات** را تعیین نمی‌کند؛ آن‌ها خروجی Content Architecture هستند. این سند فقط شکل، رابطه و invariant گره‌های Taxonomy را تعریف می‌کند.

خارج از دامنه و ممنوع:

- داده حسابداری، سفارش، پرداخت، بازپرداخت، تسویه، بهای تمام‌شده، حاشیه سود، اسناد مالی، طرف‌حساب و سطح دسترسی کارکنان؛
- import شناسه داخلی دیتابیس حسابداری؛
- اتصال مستقیم CMS یا Consumer App به دیتابیس حسابداری؛
- داده شخصی کاربر، ژورنال، Analytics و پروفایل ذائقه؛
- ذخیره HTML کنترل‌نشده در محتوای غنی؛
- تعریف قرارداد checkout یا موجودی عملیاتی.

## ۲. اصول حاکم

1. **شناسه پایدار، slug قابل تغییر:** رابطه‌ها فقط با `id` نگهداری می‌شوند؛ slug برای URL و کشف انسانی است.
2. **محتوا immutable-by-revision:** محتوای منتشرشده درجا بازنویسی نمی‌شود؛ تغییر معنادار revision جدید می‌سازد.
3. **Schema و محتوا دو نسخه جدا دارند:** `schemaVersion` شکل قرارداد را نشان می‌دهد؛ `revisionNumber` محتوای تحریریه را.
4. **فارسی canonical در MVP:** تمام موجودیت‌های قابل انتشار باید نسخه فارسی کامل داشته باشند؛ انگلیسی اختیاری و مستقل است.
5. **استناد در سطح ادعا:** وجود فهرست منابع در انتهای صفحه کافی نیست؛ ادعاهای علمی، عددی، تاریخی و سلامت باید `CitationRef` قابل ردیابی داشته باشند.
6. **انتشار مبتنی بر Gate:** وضعیت `published` فقط وقتی مجاز است که حقوق رسانه، منابع، بازبینی و invariantهای تخصصی عبور کرده باشند.
7. **تجارت شفاف:** پیشنهاد محصول داده‌ای مجزا از متن آموزشی دارد، برچسب و دلیل دارد و نبود آن محتوای آموزشی را ناقص نمی‌کند.
8. **مرز عمومی محصول:** اطلس تنها snapshot عمومی و read-only محصول را ingest می‌کند؛ شکست upstream نباید محتوای آموزشی را از کار بیندازد.
9. **زمان استاندارد:** تمام timestampها رشته ISO 8601 با UTC (`Z`) هستند؛ تقویم و اعداد فقط در Presentation محلی‌سازی می‌شوند.
10. **حذف منطقی:** موجودیت منتشرشده hard-delete نمی‌شود؛ archive/tombstone و redirect روابط را حفظ می‌کند.

## ۳. قراردادهای پایه

### ۳.۱. انواع عمومی

نمونه‌ها شبه-TypeScript هستند و syntax اجرایی محسوب نمی‌شوند.

```ts
type EntityId = string;       // UUIDv7 ترجیحی؛ ULID قابل قبول
type Locale = "fa-IR" | "en";
type UtcDateTime = string;    // ISO 8601 + Z
type Slug = string;           // ASCII lowercase kebab-case
type EntityType =
  | "glossary_term"
  | "lesson"
  | "brew_method"
  | "recipe"
  | "recipe_revision"
  | "troubleshooting_rule"
  | "media_asset"
  | "product_public_snapshot"
  | "citation_source"
  | "taxonomy_node"
  | "editorial_review";

type EntityRef<T extends EntityType = EntityType> = {
  type: T;
  id: EntityId;
};

type LocalizedText = {
  "fa-IR": string;
  en?: string;
};

type LocalizedRichText = {
  "fa-IR": PortableRichText;
  en?: PortableRichText;
};
```

`PortableRichText` باید AST قابل validate با allowlist بلوک‌ها و inlineها باشد. script، iframe، event handler و HTML خام مجاز نیست. لینک خارجی باید protocol مجاز (`https`) و metadata ایمنی داشته باشد.

### ۳.۲. هویت، نسخه و provenance مشترک

```ts
type Provenance = {
  origin: "manual" | "import" | "generated_then_reviewed" | "derived";
  sourceSystem?: string;       // نام مرزی؛ نه credential یا نام جدول داخلی
  externalRef?: string;        // شناسه عمومی/مرزی، نه PK حسابداری
  importRunId?: string;
  createdByActorId: string;    // شناسه actor تحریریه، نه اطلاعات شخصی نمایشی
  createdAt: UtcDateTime;
  updatedByActorId: string;
  updatedAt: UtcDateTime;
  contentHash?: string;        // sha256 canonical payload برای تشخیص drift
};

type BaseEntity = {
  id: EntityId;
  entityType: EntityType;
  schemaVersion: 1;
  revisionNumber: number;      // integer >= 1؛ در هر entityId یکتا و صعودی
  provenance: Provenance;
};
```

قواعد:

- `id` بعد از ایجاد هرگز عوض یا reuse نمی‌شود.
- `entityType` برای یک `id` immutable است.
- `createdAt <= updatedAt` و actorها اجباری‌اند.
- `generated_then_reviewed` فقط پس از بازبینی انسانی قابل انتشار است؛ نام مدل/ابزار تولید باید در `sourceSystem` یا audit log ثبت شود.
- secret، prompt خصوصی، credential یا داده شخصی داخل provenance ذخیره نمی‌شود.

### ۳.۳. slug و مسیر

```ts
type SlugRecord = {
  canonical: Slug;
  aliases: Slug[];
};
```

- slug در namespace نوع موجودیت یکتا است؛ نمونه namespace: `lesson`, `glossary`, `brew-method`, `recipe`, `product`.
- الگوی v1: `^[a-z0-9]+(?:-[a-z0-9]+)*$`، طول ۳ تا ۱۲۰ کاراکتر.
- تغییر canonical slug باید alias/redirect دائمی بسازد؛ alias به entity دیگر reassignment نمی‌شود.
- slug فارسی در v1 ممنوع نیست، اما canonical route باید ASCII باشد تا URL، cache و share پایدار بماند. نام فارسی در locale data ذخیره می‌شود.

### ۳.۴. Lifecycle عمومی

```ts
type EditorialStatus =
  | "idea"
  | "briefing"
  | "draft"
  | "in_review"
  | "changes_requested"
  | "approved"
  | "scheduled"
  | "published"
  | "deprecated"
  | "archived";

type Lifecycle = {
  status: EditorialStatus;
  ownerActorId: string;
  publishedAt?: UtcDateTime;
  scheduledFor?: UtcDateTime;
  deprecatedAt?: UtcDateTime;
  archivedAt?: UtcDateTime;
  nextReviewAt?: UtcDateTime;
  supersededBy?: EntityRef;
};
```

گذارهای مجاز:

```text
idea → briefing → draft → in_review → approved → scheduled → published
                         ↘ changes_requested → draft
published → deprecated → archived
published → draft فقط با revision جدید، نه بازگرداندن همان revision
```

Invariantهای lifecycle:

- `publishedAt` فقط برای `published|deprecated|archived` وجود دارد.
- `scheduledFor` فقط برای `scheduled` و باید در آینده باشد.
- `deprecated` باید `supersededBy` یا دلیل ثبت‌شده در review/audit داشته باشد.
- محتوای حساس به زمان باید `nextReviewAt` داشته باشد؛ در v1 همه Recipeها، محصولات، روش‌ها و قواعد عیب‌یابی حساس به زمان‌اند.
- publication service باید transition را atomically ثبت کند؛ ویرایش مستقیم status در CMS کافی نیست.

### ۳.۵. محلی‌سازی

```ts
type LocalePayload<T> = {
  locale: Locale;
  state: "missing" | "draft" | "reviewed" | "published";
  value?: T;
  sourceLocale?: Locale;
  translatorActorId?: string;
  reviewedByActorId?: string;
  reviewedAt?: UtcDateTime;
};
```

- `fa-IR` برای انتشار MVP اجباری است؛ `en` می‌تواند missing/draft بماند.
- نبود ترجمه با کپی خودکار متن فارسی یا machine translation پنهان پر نمی‌شود.
- fallback فقط در Presentation و با اعلام locale واقعی پاسخ انجام می‌شود؛ داده fallback به‌عنوان ترجمه ذخیره نمی‌شود.
- نام تخصصی انگلیسی در فیلد semantic جدا از ترجمه متن فارسی نگهداری می‌شود؛ برای مثال `termNameEn` حتی وقتی صفحه انگلیسی وجود ندارد.
- وضعیت انتشار localeها مستقل است؛ انتشار فارسی نباید draft انگلیسی را public کند.
- جست‌وجو می‌تواند normalization index مشتق‌شده برای ی/ي، ک/ك، نیم‌فاصله و اعراب بسازد؛ متن canonical تغییر نمی‌کند.

## ۴. موجودیت‌ها

### ۴.۱. `CitationSource` و `CitationRef`

```ts
type CitationSource = BaseEntity & {
  entityType: "citation_source";
  sourceType: "standard" | "research_paper" | "official_guide" | "book" |
              "manufacturer_document" | "internal_test_report" | "public_product_feed" |
              "expert_review" | "web_page";
  title: LocalizedText;
  authors?: string[];
  publisher?: string;
  url?: string;
  doi?: string;
  isbn?: string;
  publishedDate?: string;      // ISO date یا فقط سال با precision جدا
  datePrecision: "day" | "month" | "year" | "unknown";
  accessedAt?: UtcDateTime;
  language?: string;           // BCP 47
  archiveUrl?: string;
  rightsNote?: string;
  credibility: "primary" | "authoritative_secondary" | "context_only";
  lifecycle: Lifecycle;
};

type CitationRef = {
  sourceId: EntityId;
  locator?: { page?: string; section?: string; fragment?: string };
  supports: "claim" | "number" | "procedure" | "historical_context" | "product_fact";
  claimKey: string;            // کلید پایدار ادعا در بدنه/فیلد
  noteFa?: string;
};
```

Invariantها:

- حداقل یکی از `url|doi|isbn` برای منابع خارجی لازم است؛ گزارش تست داخلی از این قاعده مستثنا و باید reference کنترل‌شده داشته باشد.
- `internal_test_report` public URL نمی‌خواهد، اما شناسه گزارش، مالک و تاریخ test باید قابل audit باشد.
- URL منبع باید HTTPS باشد؛ tracking query در canonical URL حذف می‌شود.
- `claimKey` در revision هدف باید وجود داشته باشد؛ citation orphan مانع انتشار است.
- منبع `context_only` نمی‌تواند به‌تنهایی ادعای عددی یا سلامت را تأیید کند.

### ۴.۲. `TaxonomyNode`

```ts
type TaxonomyNode = BaseEntity & {
  entityType: "taxonomy_node";
  vocabularyKey: string;       // controlled vocabulary متعلق به Content Architecture
  conceptKey: string;          // پایدار، یکتا و غیرقابل ترجمه
  slug: SlugRecord;
  labels: LocalizedText;
  description?: LocalizedText;
  parentId?: EntityId;
  synonyms: Array<{ locale: Locale; value: string; normalizedValue: string }>;
  sortOrder?: number;
  lifecycle: Lifecycle;
};
```

Invariantها:

- `conceptKey` در کل vocabulary یکتا و immutable است.
- `parentId` باید به گره همان `vocabularyKey` اشاره کند.
- graph والد بدون cycle است و depth از سقف پیکربندی‌شده vocabulary عبور نمی‌کند.
- `(vocabularyKey, locale, normalized synonym/label)` collision باید قبل از انتشار resolve شود.
- محتوا taxonomy را فقط با `taxonomyNodeId` reference می‌کند؛ label، slug یا نام فارسی تکرار نمی‌شود.
- merge دو گره باید redirect مفهومی و نگاشت ID قدیمی به canonical ID را حفظ کند.

### ۴.۳. `GlossaryTerm`

```ts
type GlossaryTerm = BaseEntity & {
  entityType: "glossary_term";
  slug: SlugRecord;
  lifecycle: Lifecycle;
  title: LocalizedText;
  termNameEn?: string;
  pronunciationFa?: string;
  oneLineDefinition: LocalizedText;
  explanation: LocalizedRichText;
  consumerImportance: LocalizedRichText;
  practicalExample: LocalizedRichText;
  commonMisconception?: LocalizedRichText;
  difficulty: "beginner" | "intermediate" | "advanced";
  taxonomyNodeIds: EntityId[];
  relatedTermIds: EntityId[];
  relatedContent: EntityRef[];
  primaryMediaId?: EntityId;
  citations: CitationRef[];
};
```

Invariantها:

- title، تعریف یک‌جمله‌ای، explanation، consumerImportance و practicalExample فارسی non-empty هستند.
- self-reference و duplicate در `relatedTermIds` ممنوع است؛ رابطه related-term در read model دوطرفه می‌شود.
- ادعای factual در rich text باید `claimKey` و CitationRef داشته باشد.
- `primaryMediaId` باید asset منتشرشدنی و دارای alt فارسی باشد.

### ۴.۴. `Lesson`

```ts
type Lesson = BaseEntity & {
  entityType: "lesson";
  slug: SlugRecord;
  lifecycle: Lifecycle;
  title: LocalizedText;
  summary: LocalizedText;
  learningOutcome: LocalizedText;
  problemIntro: LocalizedRichText;
  keyPoints: Array<{ id: string; order: number; body: LocalizedRichText }>;
  conclusion: LocalizedRichText;
  knowledgeCheck: Array<{
    id: string;
    prompt: LocalizedText;
    choices: Array<{ id: string; label: LocalizedText }>;
    correctChoiceId: string;
    explanation: LocalizedText;
  }>;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedMinutes: number;
  prerequisiteLessonIds: EntityId[];
  nextLessonIds: EntityId[];
  taxonomyNodeIds: EntityId[];
  glossaryTermIds: EntityId[];
  mediaIds: EntityId[];
  citations: CitationRef[];
};
```

Invariantها:

- `keyPoints` بین ۳ تا ۵ عضو با `order` پیوسته از ۱ دارد.
- `estimatedMinutes` integer در بازه ۱ تا ۶۰ است.
- prerequisite graph بدون cycle است؛ self-reference و duplicate ممنوع است.
- هر knowledge check حداقل ۲ choice و دقیقاً یک `correctChoiceId` موجود دارد.
- Lesson published باید حداقل یک check، یک next action/lesson یا terminal marker تعریف‌شده در learning path read model داشته باشد.
- ترتیب مسیر یادگیری property خود Lesson نیست؛ در entity جداگانه Learning Path یا read model نگهداری می‌شود تا reuse درس ممکن باشد.

### ۴.۵. `BrewMethod`

```ts
type BrewMethod = BaseEntity & {
  entityType: "brew_method";
  slug: SlugRecord;
  lifecycle: Lifecycle;
  title: LocalizedText;
  technicalNameEn?: string;
  summary: LocalizedText;
  expectedCupProfile: LocalizedRichText;
  equipment: Array<{
    id: string;
    name: LocalizedText;
    required: boolean;
    taxonomyNodeId?: EntityId;
    notes?: LocalizedText;
  }>;
  difficulty: "beginner" | "intermediate" | "advanced";
  preparationMinutes: number;
  techniqueGuide: LocalizedRichText;
  successSignals: LocalizedRichText;
  commonErrors: LocalizedRichText;
  recipeIds: EntityId[];
  troubleshootingRuleIds: EntityId[];
  taxonomyNodeIds: EntityId[];
  heroMediaId: EntityId;
  stepMediaIds: EntityId[];
  citations: CitationRef[];
};
```

Invariantها:

- حداقل یک تجهیز required و یک Recipe published لازم است تا method منتشر شود.
- `recipeIds` فقط Recipeهایی را می‌پذیرد که `brewMethodId` آن‌ها همین method باشد.
- زمان و پروفایل فنجان نباید به شکل ادعای قطعی برای همه دانه‌ها نوشته شوند؛ caveat تحریریه در guide لازم است.

### ۴.۶. `Recipe`, `RecipeRevision`, `RecipeStep`

هویت Recipe از نسخه آزمایش‌شده آن جداست: route و relationها به `Recipe.id` وصل می‌شوند، اما اجرای کاربر همیشه یک `RecipeRevision.id` دقیق را مصرف می‌کند.

```ts
type Recipe = BaseEntity & {
  entityType: "recipe";
  slug: SlugRecord;
  lifecycle: Lifecycle;
  brewMethodId: EntityId;
  title: LocalizedText;
  summary: LocalizedText;
  difficulty: "beginner" | "intermediate" | "advanced";
  currentPublishedRevisionId?: EntityId;
  revisionIds: EntityId[];
  taxonomyNodeIds: EntityId[];
};

type RecipeStep = {
  id: string;                  // درون revision یکتا و میان revisionها تا حد امکان پایدار
  order: number;
  phaseKey: string;
  title: LocalizedText;
  instruction: LocalizedText;
  startOffsetSeconds?: number;
  durationSeconds?: number;
  targetCumulativeWaterGrams?: number;
  targetAddedWaterGrams?: number;
  waterPercentOfTotal?: number;
  actionType: "prepare" | "pour" | "wait" | "agitate" | "finish";
  mediaId?: EntityId;
  successCue?: LocalizedText;
};

type RecipeRevision = BaseEntity & {
  entityType: "recipe_revision";
  recipeId: EntityId;
  recipeVersion: string;       // SemVer؛ مانند 1.0.0
  lifecycle: Lifecycle;
  coffeeGrams: number;
  waterGrams: number;
  ratioWaterToCoffee: number;
  waterTemperatureC?: { min: number; max: number };
  grind: {
    label: LocalizedText;
    taxonomyNodeId?: EntityId;
    referenceMicrons?: { min: number; max: number };
  };
  totalSeconds?: { min: number; max: number };
  adjustableInputs: Array<"coffeeGrams" | "waterGrams" | "ratioWaterToCoffee">;
  scalingPolicy: "proportional" | "fixed_only";
  steps: RecipeStep[];
  expectedResult: LocalizedRichText;
  caveats: LocalizedRichText;
  substitutions?: LocalizedRichText;
  testEvidenceIds: EntityId[]; // CitationSource با sourceType=internal_test_report
  approvedByCoffeeDomainReviewId?: EntityId;
  citations: CitationRef[];
  suitableProductLinks: ProductRecommendationLink[];
};
```

قواعد نسخه Recipe:

- `PATCH`: اصلاح نگارشی یا metadata بدون تغییر نتیجه اجرایی؛
- `MINOR`: تغییر backward-compatible مانند توضیح بیشتر یا بازه اختیاری؛
- `MAJOR`: تغییر دوز، نسبت، دما، آسیاب، زمان، ترتیب/وزن مراحل یا نتیجه مورد انتظار.
- یک `recipeVersion` در هر Recipe یکتا و immutable است؛ نسخه منتشرشده overwrite نمی‌شود.
- `currentPublishedRevisionId` باید به یک revision منتشرشده متعلق به همان Recipe اشاره کند.

Invariantهای عددی و مراحل:

- `coffeeGrams > 0`, `waterGrams > 0` و همه اعداد finite هستند.
- `abs(ratioWaterToCoffee - waterGrams / coffeeGrams) <= 0.01`.
- `order` مراحل integer، یکتا و پیوسته از ۱ است.
- اگر stepهای pour از percent استفاده کنند، مجموع درصد آن‌ها `100 ± 0.1` است.
- اگر cumulative water استفاده شود، مقدارها non-decreasing و مقدار آخر برابر `waterGrams ± 0.5g` است.
- در یک step نباید `targetCumulativeWaterGrams` و `targetAddedWaterGrams` بدون قاعده تبدیل مشخص با هم تناقض داشته باشند.
- `startOffsetSeconds` non-decreasing و مدت‌ها non-negative هستند؛ total range باید کل timeline را پوشش دهد.
- انتشار RecipeRevision بدون حداقل یک گزارش تست داخلی، review تأییدشده Coffee Domain Lead و caveat ممنوع است.
- Product recommendation برای اعتبار Recipe لازم نیست و حداکثر دو مورد در هر revision دارد.

### ۴.۷. `TroubleshootingRule`

```ts
type TroubleshootingRule = BaseEntity & {
  entityType: "troubleshooting_rule";
  slug: SlugRecord;
  lifecycle: Lifecycle;
  title: LocalizedText;
  symptomTaxonomyNodeIds: EntityId[];
  appliesToBrewMethodIds: EntityId[]; // خالی = عمومی با تفسیر صریح application layer
  questions: Array<{
    id: string;
    order: number;
    prompt: LocalizedText;
    answerType: "boolean" | "single_choice" | "number_range";
    choices?: Array<{ id: string; label: LocalizedText }>;
  }>;
  conditions: Array<{
    questionId: string;
    operator: "eq" | "neq" | "lt" | "lte" | "gt" | "gte" | "in";
    value: string | number | boolean | string[];
  }>;
  hypotheses: Array<{
    id: string;
    priority: number;
    cause: LocalizedText;
    confidenceLabel: "possible" | "likely" | "highly_likely";
    evidenceNote: LocalizedText;
  }>;
  actions: Array<{
    id: string;
    hypothesisId: string;
    order: number;
    variableKey: string;
    instruction: LocalizedText;
    magnitude?: LocalizedText;
    relatedRecipeId?: EntityId;
    relatedGlossaryTermIds: EntityId[];
  }>;
  citations: CitationRef[];
  safetyNote?: LocalizedText;
};
```

Invariantها:

- تمام `condition.questionId`ها و `action.hypothesisId`ها باید در همان rule وجود داشته باشند.
- priority در hypothesisها یکتا و از ۱ صعودی است.
- هر action فقط **یک** `variableKey` را تغییر می‌دهد؛ اقدام چندمتغیره باید به چند مرحله شکسته شود.
- confidence زبان احتمالی است و نباید تشخیص قطعی القا کند.
- conditionها باید deterministic، typed و بدون `eval` یا expression آزاد باشند.
- rule منتشرشده حداقل یک hypothesis، یک action و review تخصصی تأییدشده دارد.
- توصیه سلامت یا ایمنی نیازمند بازبین تخصصی مربوط و citation اولیه/معتبر است؛ در نبود آن انتشار ممنوع است.

### ۴.۸. `MediaAsset`

```ts
type MediaAsset = BaseEntity & {
  entityType: "media_asset";
  lifecycle: Lifecycle;
  assetKind: "photo" | "illustration" | "diagram" | "icon" | "video" | "audio";
  storageKey: string;          // opaque؛ URL فایل اصل نیست
  mimeType: string;
  byteSize: number;
  widthPx?: number;
  heightPx?: number;
  durationSeconds?: number;
  sha256: string;
  focalPoint?: { x: number; y: number }; // هر دو در [0,1]
  alt: LocalizedText;
  caption?: LocalizedText;
  decorative: boolean;
  credit?: LocalizedText;
  creator?: string;
  sourceUrl?: string;
  rights: {
    status: "pending" | "approved" | "rejected" | "expired";
    basis: "owned" | "commissioned" | "licensed" | "public_domain" | "generated";
    licenseName?: string;
    proofRef: string;
    approvedByActorId?: string;
    approvedAt?: UtcDateTime;
    validFrom?: UtcDateTime;
    validUntil?: UtcDateTime;
    territory?: string[];
    allowedUses: Array<"editorial" | "product" | "social" | "advertising">;
  };
  variants: Array<{
    key: string;
    storageKey: string;
    mimeType: string;
    widthPx: number;
    heightPx: number;
    byteSize: number;
    sha256: string;
  }>;
  taxonomyNodeIds: EntityId[];
};
```

Invariantها:

- `sha256` در کتابخانه media یکتا است مگر duplicate عمداً alias شده باشد.
- `byteSize > 0`؛ تصویر raster باید width/height و audio/video باید duration داشته باشد.
- `decorative=false` مستلزم alt فارسی معنی‌دار است؛ `decorative=true` مستلزم alt فارسی خالی و ممنوعیت استفاده به‌عنوان تنها حامل اطلاعات است.
- انتشار فقط با `rights.status=approved`، `proofRef` و `allowedUses` متناسب با placement مجاز است.
- license منقضی یا territory نامعتبر باید asset را از publication بعدی خارج و هشدار revalidation تولید کند.
- فایل اصلی به client داده نمی‌شود؛ فقط variant بهینه و allowlisted ارائه می‌شود.
- تصویر محصول باید واقعاً همان محصول/بسته‌بندی revision جاری باشد؛ تصویر تولیدشده با AI نمی‌تواند جای تصویر واقعی محصول را بگیرد.

### ۴.۹. `ProductPublicSnapshot`

```ts
type ProductPublicSnapshot = BaseEntity & {
  entityType: "product_public_snapshot";
  externalProductId: string;   // شناسه عمومی و مرزی
  snapshotVersion: string;
  observedAt: UtcDateTime;
  expiresAt?: UtcDateTime;
  slug: SlugRecord;
  lifecycle: Lifecycle;
  title: LocalizedText;
  shortDescription?: LocalizedText;
  publicSku?: string;
  originTaxonomyNodeIds: EntityId[];
  varietyTaxonomyNodeIds: EntityId[];
  processTaxonomyNodeIds: EntityId[];
  roastTaxonomyNodeIds: EntityId[];
  flavorTaxonomyNodeIds: EntityId[];
  suitableBrewMethodIds: EntityId[];
  suitableRecipeIds: EntityId[];
  freshnessPolicy?: LocalizedText;
  storageGuidance?: LocalizedText;
  packageWeightsGrams: number[];
  mediaIds: EntityId[];
  availability: "in_stock" | "out_of_stock" | "unknown";
  publicOffer?: {
    amount: number;             // فقط قیمت عمومی مصرف‌کننده؛ نه داده مالی داخلی
    currency: "IRR";
    observedAt: UtcDateTime;
  };
  purchaseUrl: string;
  specificationSourceId: EntityId;
  brandDataOwnerActorId: string;
  citations: CitationRef[];
};
```

مرز و invariantها:

- `(externalProductId, snapshotVersion)` یکتا است و ingest باید idempotent باشد.
- `externalProductId` نباید PK یا شناسه جدول حسابداری باشد؛ mapping آن فقط در adapter مرزی نگهداری می‌شود.
- فقط `publicOffer` نمایش‌داده‌شده به مصرف‌کننده مجاز است. cost، margin، تخفیف داخلی، فروش، سفارش، مانده، supplier، اسناد مالی و اطلاعات مشتری مطلقاً ممنوع‌اند.
- قیمت و availability داده volatile هستند: اگر منقضی/نامطمئن‌اند، `availability=unknown` و قیمت به‌عنوان لحظه‌ای نمایش داده نمی‌شود.
- `purchaseUrl` باید HTTPS و host آن در allowlist تجارت باشد؛ query شخصی، متن ژورنال یا token در آن ممنوع است.
- محتوای آموزشی نباید publication یا availability خود را به سلامت feed محصول وابسته کند.
- مشخصات منتشرشده محصول به `specificationSourceId` و مالک داده داخلی بحار نیاز دارد.
- ادعای منشأ، فرآوری، رست یا طعم بدون داده تأییدشده به صورت null/نامشخص باقی می‌ماند؛ حدس ممنوع است.

### ۴.۱۰. لینک پیشنهاد محصول و شفافیت تجاری

```ts
type ProductRecommendationLink = {
  id: string;
  productSnapshotId: EntityId;
  placement: "lesson_end" | "glossary_end" | "brew_method" | "recipe_end" |
             "troubleshooting_result" | "taste_result";
  disclosureLabel: LocalizedText; // فارسی باید صریحاً «پیشنهاد بحار» را برساند
  reasonCode: string;
  reasonText: LocalizedText;
  matchDimensions: Array<"flavor" | "roast" | "brew_method" | "origin" | "process">;
  editoriallyApproved: boolean;
  activeFrom?: UtcDateTime;
  activeUntil?: UtcDateTime;
  priority: number;
};
```

Invariantها:

- برای هر recommendation دلیل فارسی non-empty و حداقل یک `matchDimension` لازم است.
- هر صفحه آموزشی حداکثر یک بلوک تجاری دارد؛ هر Recipe حداکثر دو محصول در همان بلوک.
- recommendation داخل rich text جاسازی نمی‌شود؛ rendering آن در component معنایی جدا انجام می‌شود.
- نتیجه آموزشی، ترتیب عیب‌یابی و تست ذائقه بر اساس موجودی، قیمت یا حاشیه سود تغییر نمی‌کند.
- نبود محصول مناسب با حالت صریح `no_recommendation` در workflow پذیرفته می‌شود و publication را مسدود نمی‌کند.
- محصول unavailable حذف یا `unknown` نمایش داده می‌شود؛ جایگزینی خودکار فقط با همان قواعد تطبیق و approval مجاز است.

### ۴.۱۱. `EditorialReview`

```ts
type EditorialReview = BaseEntity & {
  entityType: "editorial_review";
  subject: EntityRef;
  subjectRevisionNumber: number;
  reviewType: "editorial" | "coffee_domain" | "rights" | "brand_product" |
              "accessibility" | "safety" | "independent_qa";
  reviewerActorId: string;
  reviewerRole: string;
  decision: "pending" | "changes_requested" | "approved" | "rejected" | "superseded";
  checklistVersion: string;
  completedChecklistItemIds: string[];
  findings: Array<{
    id: string;
    severity: "blocking" | "major" | "minor" | "note";
    fieldPath?: string;         // JSON Pointer ترجیحی
    message: string;
    resolvedAt?: UtcDateTime;
    resolvedByActorId?: string;
  }>;
  evidenceRefs: Array<EntityRef | { url: string }>;
  decidedAt?: UtcDateTime;
  expiresAt?: UtcDateTime;
};
```

Invariantها:

- reviewer و author برای reviewهای Gate نباید یک actor باشند.
- review به revision دقیق subject قفل است؛ تغییر subject پس از approval، review را برای revision جدید معتبر نمی‌کند.
- `approved` با finding حل‌نشده blocking/major ممنوع است.
- RecipeRevision به review نوع `coffee_domain` و test evidence نیاز دارد؛ MediaAsset به `rights`؛ محصول به `brand_product`؛ محتوای دارای ادعای سلامت به `safety`.
- expiration review (برای حقوق، محصول یا محتوای حساس به زمان) باید re-review queue بسازد؛ انقضا لزوماً نسخه منتشرشده cache را بی‌درنگ پاک نمی‌کند، اما publication/revalidation بعدی را متوقف می‌کند.
- Product Owner/Publication service تنها تصمیم Gate را مصرف می‌کند؛ review history overwrite یا delete نمی‌شود.

## ۵. Relationها و مالکیت

| مبدأ | رابطه | مقصد | Cardinality | مالک رابطه |
|---|---|---|---:|---|
| GlossaryTerm | categorized_as | TaxonomyNode | many-to-many | GlossaryTerm |
| GlossaryTerm | related_to | GlossaryTerm | many-to-many symmetric read model | relation service |
| Lesson | prerequisite | Lesson | DAG | Lesson/Learning Path service |
| Lesson | explains | GlossaryTerm | many-to-many | Lesson |
| Lesson/BrewMethod | uses | MediaAsset | many-to-many | entity مبدأ |
| BrewMethod | has_recipe | Recipe | one-to-many | Recipe (`brewMethodId`) canonical |
| Recipe | has_revision | RecipeRevision | one-to-many ordered | RecipeRevision |
| BrewMethod | uses_rule | TroubleshootingRule | many-to-many | TroubleshootingRule canonical |
| Content/Recipe | cites | CitationSource | many-to-many با CitationRef | entity مبدأ |
| Content/Recipe | recommends | ProductPublicSnapshot | optional many-to-many | ProductRecommendationLink |
| EditorialReview | reviews | هر revision قابل بازبینی | many-to-one | EditorialReview |

قواعد relation:

- foreign key/reference باید به entity موجود و type مورد انتظار اشاره کند؛ dangling reference publication را مسدود می‌کند.
- روابط مشتق‌شده در هر دو جهت ذخیره canonical نمی‌شوند؛ یک مالک write وجود دارد و reverse relation read model است.
- archive مقصد، relation را delete نمی‌کند؛ resolver آن را با state `unavailable|superseded` برمی‌گرداند.
- relationهای public فقط به revision منتشرشده resolve می‌شوند؛ preview می‌تواند revision draft را با authorization بخواند.

## ۶. ماتریس Gate انتشار

| موجودیت | Gateهای اجباری |
|---|---|
| GlossaryTerm | فارسی کامل، منابع ادعاها، editorial review، coffee-domain review برای تعریف تخصصی، media rights در صورت تصویر |
| Lesson | فارسی کامل، ۳–۵ نکته، knowledge check، prerequisite بدون cycle، citations، editorial + domain review |
| BrewMethod | حداقل یک Recipe منتشرشده، تجهیزات و caveat، media approved، coffee-domain review |
| RecipeRevision | invariant عددی، test report، Coffee Domain approval، citations، caveat، مراحل سازگار |
| TroubleshootingRule | rule deterministic، یک متغیر در هر action، domain review، safety review در صورت نیاز |
| MediaAsset | rights approved، proof، alt/ decorative invariant، variant مناسب placement |
| ProductPublicSnapshot | feed عمومی معتبر، brand data owner، source مشخصات، URL allowlisted، freshness معتبر |
| TaxonomyNode | conceptKey یکتا، بدون cycle/collision، Content Architecture approval |

Publication service باید Gateها را با validation runtime اجرا کند؛ اتکا به required-fieldهای UI یک CMS کافی نیست.

## ۷. قرارداد Validation و خطا

Validation در چهار سطح انجام می‌شود:

1. **Shape validation:** نوع، required field، format، enum و range.
2. **Entity validation:** invariantهای داخل یک payload مانند ratio یا ترتیب step.
3. **Referential validation:** وجود، type و lifecycle مقصد relation.
4. **Publication validation:** review، rights، source، locale و commerce gateها.

شکل خطای مستقل از transport:

```ts
type ContractError = {
  code: string;                // مثال CONTENT.CITATION_MISSING
  message: string;             // پیام امن برای log/API
  fieldErrors?: Array<{
    path: string;              // JSON Pointer
    code: string;
    messageFa: string;
  }>;
  entityRef?: EntityRef;
  requestId: string;
};
```

قواعد کد خطا:

- prefix دامنه: `CONTENT`, `BREW`, `MEDIA`, `CATALOG`, `TAXONOMY`, `REVIEW`.
- validation نتیجه deterministic دارد و payload ناقص را silently coerce نمی‌کند.
- normalization فقط برای index/search مشتق‌شده است؛ داده canonical بدون تصمیم editor تغییر نمی‌کند.
- unknown field در write contract رد می‌شود یا در extension namespace نسخه‌دار قرار می‌گیرد؛ نادیده‌گرفتن بی‌صدا ممنوع است.

## ۸. Read model و API boundary

- مدل‌های این سند write/domain contract هستند؛ UI آن‌ها را مستقیم از CMS یا DB نمی‌خواند.
- application layer read modelهای صفحه‌ای می‌سازد و locale، status، relation و URL media را resolve می‌کند.
- response عمومی فقط revision منتشرشده و fieldهای allowlisted را برمی‌گرداند.
- actor ID، review داخلی، proof حقوق، storage key، sourceSystem خصوصی و import metadata در response عمومی expose نمی‌شوند.
- preview نیازمند authorization و header/cache جداست و هرگز در CDN عمومی cache نمی‌شود.
- ETag/content hash باید از revision public و dependencyهای public آن ساخته شود تا invalidation قابل پیش‌بینی باشد.
- محصول، قیمت و availability از read model آموزشی جدا cache می‌شوند؛ تغییر offer نباید محتوای Lesson/Recipe را republish کند.

## ۹. راهبرد Migration

### ۹.۱. اصل سازگاری

- تغییر additive با default مشخص در همان major schema مجاز است.
- rename، حذف field، تغییر معنا/واحد، enum breaking یا cardinality جدید نیازمند `schemaVersion` major بعدی و migrator است.
- واحدها در نام field صریح‌اند (`Grams`, `Seconds`, `C`)؛ تغییر واحد migration محسوب می‌شود، نه formatting.
- migration باید repeatable، idempotent، observable و قابل rollback باشد.

### ۹.۲. مراحل مهاجرت از داده فعلی hard-coded

1. **Inventory و freeze:** فایل‌های `app/data/content.ts` و `app/data/v60.ts` به‌عنوان source snapshot برچسب‌گذاری و hash شوند؛ تا پایان import تنها اصلاح blocker پذیرفته شود.
2. **Mapping:** برای هر رکورد فعلی `externalRef` پایدار مانند `legacy:v60` تعریف و mapping field-by-field ثبت شود.
3. **Seed IDs:** IDهای opaque جدید یک‌بار ساخته و در migration manifest نگهداری شوند تا اجرای دوباره ID جدید تولید نکند.
4. **Expand:** storage/CMS ابتدا fieldهای v1 را کنار ساختار فعلی می‌پذیرد؛ read path قدیمی فعال می‌ماند.
5. **Transform:** V60 به `BrewMethod + Recipe + RecipeRevision + Steps + Sources + Reviews` شکسته شود؛ منابع موجود به CitationSource و تصویر موجود به MediaAsset منتقل شود.
6. **Validate:** shape، referential، ratio/steps، citation، rights و locale Gateها روی کل dataset اجرا و report ثابت تولید شود.
7. **Shadow read:** read model جدید و فعلی برای routeهای منتخب هم‌زمان ساخته و خروجی semantic مقایسه شود؛ تفاوت‌های مجاز allowlist شوند.
8. **Cutover:** application adapter به source جدید سوییچ شود؛ rollback flag تا یک release پایدار باقی بماند.
9. **Contract:** فقط پس از عبور build، tests، route smoke، content QA و backup، exportهای legacy حذف شوند؛ تاریخچه Git جای backup داده production نیست.

### ۹.۳. قواعد migration عملیاتی آینده

- قبل از migration: backup قابل restore، dry-run report، شمارش رکورد به تفکیک type/status و orphan scan.
- حین migration: checkpoint، batch کوچک، idempotency key و dead-letter برای payload نامعتبر.
- بعد از migration: counts، hash نمونه، relation integrity، redirect map، publication Gate و cache invalidation بررسی شوند.
- رکورد نامعتبر drop نمی‌شود؛ به quarantine با خطا و owner منتقل می‌شود.
- rollback باید code و data compatibility را پوشش دهد؛ down migration مخرب بدون backup ممنوع است.
- slug alias، entity ID، citation locator و review history در migration حفظ می‌شوند.

## ۱۰. سناریوهای Acceptance قرارداد v1

قرارداد آماده نگاشت به پیاده‌سازی است اگر این موارد با validator مستقل قابل اثبات باشند:

1. یک Lesson فارسی کامل با English missing قابل انتشار است، اما draft انگلیسی public نمی‌شود.
2. تغییر نسبت V60 نسخه MAJOR جدید می‌سازد و اجرای ذخیره‌شده قبلی همچنان revision قدیمی را resolve می‌کند.
3. مجموع درصد آب ۹۸٪ یا cumulative نهایی کمتر از آب کل، publication Recipe را رد می‌کند.
4. Recipe بدون test report یا Coffee Domain approval منتشر نمی‌شود.
5. تصویر بدون rights proof یا alt فارسی در محتوای public resolve نمی‌شود.
6. منبع حذف‌شده، citation orphan و publication error قابل اقدام تولید می‌کند.
7. cycle در prerequisite درس یا parent taxonomy رد می‌شود.
8. تغییر slug redirect می‌سازد و لینک قبلی به همان entity ID می‌رسد.
9. Product feed حاوی cost/margin/order field رد و quarantine می‌شود؛ تنها allowlist عمومی ingest می‌گردد.
10. stale availability به `unknown` تبدیل می‌شود و آموزش همچنان نمایش داده می‌شود.
11. recommendation بدون برچسب «پیشنهاد بحار» یا دلیل تطبیق رد می‌شود.
12. approval یک revision برای revision ویرایش‌شده reuse نمی‌شود.
13. migration تکراری رکورد یا ID جدید تولید نمی‌کند.
14. response عمومی هیچ storage key، actor داخلی، حقوق proof یا metadata import را افشا نمی‌کند.

## ۱۱. تصمیم‌های باز پیش از پیاده‌سازی

این تصمیم‌ها contract را vendor-specific نمی‌کنند، اما باید پیش از ساخت adapter نهایی شوند:

- سقف depth هر vocabulary و فهرست `vocabularyKey`ها — مالک: Content Architecture؛
- AST و allowlist دقیق Portable Rich Text — مالک: Engineering + Editorial؛
- SLA تازگی قیمت/موجودی و تعریف دقیق `expiresAt` — مالک: Commerce Boundary؛
- checklistVersion و Gate matrix نهایی هر template — مالک: Managing Editor + Domain Leads؛
- قرارداد entity جداگانه Learning Path — مالک: Product/Content Architecture؛
- retention audit log، review evidence و asset proof — مالک: Security/Legal؛
- استاندارد reasonCodeهای پیشنهاد محصول — مالک: Recommendation + Brand/Commerce؛
- انتخاب UUIDv7 یا ULID به‌عنوان استاندارد نهایی — مالک: Engineering؛ هر دو باید opaque و پایدار بمانند.

تا تعیین این موارد، می‌توان fixture و validator contract را طراحی کرد، اما نباید schema یک CMS یا migration production قفل شود.

## ۱۲. وضعیت پوشش Runtime در Foundation

این سند **قرارداد هدف v1** است و به معنی آماده‌بودن CMS production نیست. وضعیت کد در شاخه Foundation:

| بخش | وضعیت Runtime |
|---|---|
| هویت، slug، lifecycle، provenance و متن ساختاریافته امن | پیاده‌سازی‌شده در `app/domain/content/schema.ts` |
| CitationSource، TaxonomyNode، GlossaryTerm و ContentGraph | پیاده‌سازی‌شده و دارای Seed و تست منفی |
| RecipeRevision | invariantهای نسبت، timeline، درصد/وزن تجمعی، تست عملی، caveat و تأیید Coffee Domain پیاده‌سازی‌شده |
| MediaAsset و ProductPublicSnapshot boundary | validator پایه، rights/strict fields، host allowlist و query حساس پیاده‌سازی‌شده؛ هنوز Seed عمومی ندارد |
| Lesson، BrewMethod، Recipe identity، TroubleshootingRule و EditorialReview | فقط قرارداد هدف؛ Runtime و adapter هنوز ساخته نشده‌اند |
| CMS adapter، migration و publication service | ساخته نشده؛ انتخاب vendor و Gateهای production باز هستند |

بنابراین خروجی فعلی فقط **Foundation vertical slice** است و تا تکمیل موارد جدول نباید «CMS Schema نهایی» یا «production-ready» معرفی شود.
