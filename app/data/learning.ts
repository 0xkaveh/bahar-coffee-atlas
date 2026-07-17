import { contentFoundation } from "./content-foundation.ts";
import { createLearningPathSchema, LEARNING_SCHEMA_VERSION } from "../domain/learning/schema.ts";

const seededAt = "2026-07-17T18:00:00.000Z";
const nextReviewAt = "2026-10-17T18:00:00.000Z";

const provenance = (externalRef: string) => ({
  origin: "manual" as const,
  sourceSystem: "bahar-atlas-learning-seed",
  externalRef,
  createdByActorId: "actor:learning-architecture",
  createdAt: seededAt,
  updatedByActorId: "actor:learning-architecture",
  updatedAt: seededAt,
});

const draftLifecycle = {
  status: "draft" as const,
  ownerActorId: "actor:learning-architecture",
  nextReviewAt,
};

const previewLifecycle = {
  status: "in_review" as const,
  ownerActorId: "actor:learning-architecture",
  nextReviewAt,
};

const sourceCheckedReview = {
  sourceChecked: true,
  sourceCheckedByActorId: "actor:source-editor",
  sourceCheckedAt: seededAt,
  status: "required" as const,
};

const outlineReview = {
  sourceChecked: false,
  status: "required" as const,
};

const fa = (text: string) => ({ "fa-IR": text });
const option = (id: string, text: string) => ({ id, text: fa(text) });

const lessonSeeds = [
  {
    id: "learn:lesson:coffee-journey", order: 1, slug: "coffee-journey",
    title: fa("قهوه چیست و مسیر دانه تا فنجان"),
    outcome: fa("در پایان، هنرجو می‌تواند زنجیره کلی گیاه، گونه، فرآوری پس از برداشت، برشته‌کاری، دم‌آوری و تجربه حسی را به ترتیب توضیح دهد."),
    durationMinutes: 8,
    prerequisiteLessonIds: [],
    keyPoints: [
      fa("قهوه پیش از آنکه نوشیدنی باشد، از گیاه و گونه‌های قهوه آغاز می‌شود؛ عربیکا و کانفورا دو نقطه شروع Foundation هستند."),
      fa("پس از برداشت، مدیریت میوه، تخمیر، جداسازی و خشک‌کردن در مرحله فرآوری پس از برداشت قرار می‌گیرد."),
      fa("برشته‌کاری با گرم‌کردن کنترل‌شده قهوه سبز، تغییرات فیزیکی و شیمیایی مؤثر بر فنجان ایجاد می‌کند."),
      fa("در دم‌آوری، تماس کنترل‌شده آب و قهوه آسیاب‌شده بخشی از مواد محلول را به نوشیدنی منتقل می‌کند."),
      fa("در پایان مسیر، عطر، مزه و حس دهانی را می‌توان با واژگان مشترک در ارزیابی حسی توصیف کرد."),
    ],
    misconception: fa("قهوه فقط نام نوشیدنی نهایی نیست؛ فنجان نتیجه چند مرحله پیوسته از گیاه تا ارزیابی حسی است."),
    knowledgeCheck: {
      question: fa("کدام ترتیب، مسیر کلی معرفی‌شده در این درس را بهتر نشان می‌دهد؟"),
      options: [
        option("option-a", "گیاه و گونه ← فرآوری پس از برداشت ← برشته‌کاری ← دم‌آوری ← تجربه حسی"),
        option("option-b", "دم‌آوری ← گیاه و گونه ← برشته‌کاری ← تجربه حسی ← فرآوری"),
        option("option-c", "برشته‌کاری ← تجربه حسی ← گیاه و گونه ← دم‌آوری ← فرآوری"),
      ],
      correctOptionId: "option-a",
      explanation: fa("ساختار Foundation اطلس، دانش قهوه را از گیاه و گونه به فرآوری، برشته‌کاری، دم‌آوری و سپس توصیف تجربه حسی پیوند می‌دهد."),
    },
    taxonomyNodeIds: ["tax:knowledge_domain:coffee-knowledge", "tax:species:coffee-species", "tax:process:post-harvest-processing", "tax:knowledge_domain:roasting", "tax:knowledge_domain:brewing", "tax:knowledge_domain:sensory-evaluation"],
    glossaryTermIds: ["cnt:glossary_term:coffee-dose"],
    citationSourceIds: ["src:sca:value-assessment", "src:wcr:varieties-catalog", "src:doi:post-harvest-2111", "src:doi:coffee-roasting", "src:nature:brewing-fundamentals", "src:wcr:sensory-lexicon"],
    contentState: "preview_complete" as const, lifecycle: previewLifecycle, review: sourceCheckedReview,
  },
  {
    id: "learn:lesson:coffee-species", order: 2, slug: "coffee-species",
    title: fa("گونه‌های قهوه: عربیکا و روبوستا"),
    outcome: fa("هنرجو بتواند عربیکا و کانفورا را به‌عنوان دو شاخه Foundation شناسایی و برای مطالعه بعدی از هم تفکیک کند."),
    durationMinutes: 6,
    keyPoints: [fa("دامنه درس: مفهوم گونه‌های قهوه."), fa("دامنه درس: جایگاه Coffea arabica در فهرست WCR."), fa("دامنه درس: روبوستا به‌عنوان نام رایج قهوه‌های Coffea canephora.")],
    misconception: fa("عربیکا و روبوستا صرفاً دو نام برای یک گونه واحد نیستند."),
    knowledgeCheck: { question: fa("روبوستا در Foundation به کدام نام گیاه‌شناختی پیوند دارد؟"), options: [option("option-a", "Coffea canephora"), option("option-b", "Coffea arabica"), option("option-c", "V60")], correctOptionId: "option-a", explanation: fa("مدخل Foundation روبوستا را نام رایج قهوه‌های گونه Coffea canephora معرفی می‌کند.") },
    taxonomyNodeIds: ["tax:species:coffee-species", "tax:species:arabica", "tax:species:robusta"], glossaryTermIds: ["cnt:glossary_term:sensory-acidity"], citationSourceIds: ["src:wcr:varieties-catalog", "src:wcr:arabica", "src:wcr:robusta"],
  },
  {
    id: "learn:lesson:post-harvest", order: 3, slug: "post-harvest-processing",
    title: fa("فرآوری پس از برداشت: شسته و طبیعی"), outcome: fa("هنرجو بتواند جایگاه فرآوری پس از برداشت و دو خانواده شسته و طبیعی را روی نقشه مسیر قهوه نشان دهد."), durationMinutes: 7,
    keyPoints: [fa("دامنه درس: عملیات پس از برداشت."), fa("دامنه درس: خانواده فرآوری شسته."), fa("دامنه درس: خانواده فرآوری طبیعی."), fa("دامنه درس: مقایسه ساختاری شسته و طبیعی بدون ارزش‌داوری کیفی.")],
    misconception: fa("فرآوری شسته و طبیعی یک تعریف واحد ندارند؛ Foundation آن‌ها را دو خانواده جدا در فرآوری پس از برداشت تعریف می‌کند."),
    knowledgeCheck: { question: fa("در کدام خانواده، گیلاس معمولاً کامل خشک و سپس از دانه جدا می‌شود؟"), options: [option("option-a", "طبیعی"), option("option-b", "شسته"), option("option-c", "برشته‌کاری")], correctOptionId: "option-a", explanation: fa("تعریف Foundation برای فرآوری طبیعی، خشک‌شدن معمولِ گیلاس کامل پیش از جداسازی را بیان می‌کند.") },
    taxonomyNodeIds: ["tax:process:post-harvest-processing", "tax:process:washed", "tax:process:natural"], glossaryTermIds: ["cnt:glossary_term:body"], citationSourceIds: ["src:doi:post-harvest-2111", "src:doi:washed-process", "src:science_direct:natural-washed-processing"],
  },
  {
    id: "learn:lesson:roasting", order: 4, slug: "coffee-roasting",
    title: fa("برشته‌کاری در مسیر قهوه"), outcome: fa("هنرجو بتواند نقش برشته‌کاری را میان قهوه سبز و دم‌آوری در نقشه مسیر قرار دهد."), durationMinutes: 5,
    keyPoints: [fa("دامنه درس: قهوه سبز به‌عنوان ورودی برشته‌کاری."), fa("دامنه درس: گرم‌کردن کنترل‌شده."), fa("دامنه درس: تغییرات فیزیکی و شیمیایی مؤثر بر فنجان.")],
    misconception: fa("برشته‌کاری همان دم‌آوری نیست؛ این دو مرحله جدا در مسیر قهوه‌اند."),
    knowledgeCheck: { question: fa("برشته‌کاری در Foundation چگونه تعریف شده است؟"), options: [option("option-a", "گرم‌کردن کنترل‌شده قهوه سبز"), option("option-b", "تماس آب و قهوه آسیاب‌شده"), option("option-c", "خشک‌کردن گیلاس کامل")], correctOptionId: "option-a", explanation: fa("تعریف Foundation بر گرم‌کردن کنترل‌شده قهوه سبز تمرکز دارد.") },
    taxonomyNodeIds: ["tax:knowledge_domain:roasting"], glossaryTermIds: ["cnt:glossary_term:sensory-acidity"], citationSourceIds: ["src:doi:coffee-roasting"],
  },
  {
    id: "learn:lesson:brewing-basics", order: 5, slug: "brewing-basics",
    title: fa("مبانی دم‌آوری و متغیرهای پایه"), outcome: fa("هنرجو بتواند دم‌آوری، دوز، نسبت و اندازه آسیاب را به‌عنوان مفاهیم جدا اما مرتبط تشخیص دهد."), durationMinutes: 9,
    keyPoints: [fa("دامنه درس: تعریف دم‌آوری."), fa("دامنه درس: دوز قهوه."), fa("دامنه درس: نسبت دم‌آوری."), fa("دامنه درس: اندازه آسیاب."), fa("دامنه درس: تمایز نسبت، غلظت و بازده استخراج.")],
    misconception: fa("نسبت دم‌آوری با درصد استخراج یا غلظت نهایی نوشیدنی یکسان نیست."),
    knowledgeCheck: { question: fa("کدام مفهوم رابطه جرم قهوه با جرم آب ورودی است؟"), options: [option("option-a", "نسبت دم‌آوری"), option("option-b", "بادی"), option("option-c", "فرآوری طبیعی")], correctOptionId: "option-a", explanation: fa("این همان تعریف ثبت‌شده برای نسبت دم‌آوری در Foundation است.") },
    taxonomyNodeIds: ["tax:knowledge_domain:brewing"], glossaryTermIds: ["cnt:glossary_term:coffee-dose", "cnt:glossary_term:brew-ratio", "cnt:glossary_term:grind-size"], citationSourceIds: ["src:nature:brewing-fundamentals", "src:hario:v60-expert"],
  },
  {
    id: "learn:lesson:pour-over", order: 6, slug: "pour-over-and-v60",
    title: fa("آشنایی با Pour-over و V60"), outcome: fa("هنرجو بتواند Pour-over را از V60 تفکیک و رابطه خانواده روش با دم‌افزار را توضیح دهد."), durationMinutes: 6,
    keyPoints: [fa("دامنه درس: Pour-over به‌عنوان روش فیلتری."), fa("دامنه درس: عبور نوشیدنی از فیلتر."), fa("دامنه درس: V60 به‌عنوان دم‌افزار مخروطی Pour-over."), fa("دامنه درس: نقش فیلتر کاغذی در تعریف Foundation V60.")],
    misconception: fa("Pour-over نام یک خانواده روش است و الزاماً فقط به V60 محدود نمی‌شود."),
    knowledgeCheck: { question: fa("رابطه V60 با Pour-over در Foundation چیست؟"), options: [option("option-a", "V60 یک دم‌افزار مخروطی در خانواده Pour-over است"), option("option-b", "این دو نام دو گونه قهوه‌اند"), option("option-c", "Pour-over مرحله‌ای از فرآوری طبیعی است")], correctOptionId: "option-a", explanation: fa("گره taxonomy، V60 را زیرمجموعه Pour-over قرار می‌دهد.") },
    taxonomyNodeIds: ["tax:brew_method:pour-over", "tax:brew_method:v60"], glossaryTermIds: ["cnt:glossary_term:coffee-bloom"], citationSourceIds: ["src:hario:v60-expert"],
  },
  {
    id: "learn:lesson:v60-workflow", order: 7, slug: "v60-workflow",
    title: fa("نقشه اجرای یک V60 پایه"), outcome: fa("هنرجو بتواند اجزای دوز، آسیاب، بلوم و ادامه ریزش را در یک workflow تمرینی نام‌گذاری کند."), durationMinutes: 10,
    keyPoints: [fa("دامنه درس: ثبت دوز با گرم."), fa("دامنه درس: آسیاب متوسط رو به ریز به‌عنوان نقطه شروع راهنمای پایه."), fa("دامنه درس: بلوم برای خیس‌کردن بستر."), fa("دامنه درس: ادامه کنترل‌شده Recipe."), fa("دامنه درس: ثبت نتیجه برای تکرارپذیری.")],
    misconception: fa("بلوم حجم و زمان مقدس و ثابتی برای همه قهوه‌ها ندارد."),
    knowledgeCheck: { question: fa("هدف تعریفی بلوم در Foundation چیست؟"), options: [option("option-a", "خیس‌کردن کامل بستر پیش از ادامه ریزش"), option("option-b", "جداکردن گیلاس از دانه"), option("option-c", "اندازه‌گیری TDS")], correctOptionId: "option-a", explanation: fa("مدخل بلوم آن را مرحله آغازین Pour-over برای خیس‌کردن بستر معرفی می‌کند.") },
    taxonomyNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:v60"], glossaryTermIds: ["cnt:glossary_term:coffee-dose", "cnt:glossary_term:grind-size", "cnt:glossary_term:coffee-bloom"], citationSourceIds: ["src:hario:v60-expert"],
  },
  {
    id: "learn:lesson:extraction", order: 8, slug: "extraction-and-concentration",
    title: fa("استخراج، غلظت و TDS"), outcome: fa("هنرجو بتواند بازده استخراج را از TDS و نسبت دم‌آوری به‌صورت مفهومی جدا کند."), durationMinutes: 8,
    keyPoints: [fa("دامنه درس: بازده استخراج."), fa("دامنه درس: TDS به‌عنوان اندازه غلظت."), fa("دامنه درس: تفاوت مخرج اندازه‌گیری بازده و غلظت."), fa("دامنه درس: محدودیت TDS در قضاوت کیفیت."), fa("دامنه درس: ارتباط با نسبت دم‌آوری.")],
    misconception: fa("بازده استخراج همان TDS نیست و TDS به‌تنهایی کیفیت یا خوش‌طعم‌بودن را ثابت نمی‌کند."),
    knowledgeCheck: { question: fa("کدام مفهوم معمولاً غلظت مجموع مواد حل‌شده در نوشیدنی را گزارش می‌کند؟"), options: [option("option-a", "TDS"), option("option-b", "گونه"), option("option-c", "فرآوری شسته")], correctOptionId: "option-a", explanation: fa("این تعریف در مدخل TDS Foundation ثبت شده است.") },
    taxonomyNodeIds: ["tax:knowledge_domain:brewing"], glossaryTermIds: ["cnt:glossary_term:brew-ratio", "cnt:glossary_term:extraction-yield", "cnt:glossary_term:tds"], citationSourceIds: ["src:nature:brewing-fundamentals"],
  },
  {
    id: "learn:lesson:sensory", order: 9, slug: "sensory-language",
    title: fa("زبان ساده ارزیابی حسی"), outcome: fa("هنرجو بتواند اسیدیته حسی و بادی را با واژگان جدا و بدون ارزش‌داوری شتاب‌زده توصیف کند."), durationMinutes: 8,
    keyPoints: [fa("دامنه درس: توصیف منظم عطر، مزه و حس دهانی."), fa("دامنه درس: اسیدیته به‌عنوان برداشت حسی."), fa("دامنه درس: بادی به‌عنوان پُری و قوام در دهان."), fa("دامنه درس: جداسازی توصیف از حکم کیفیت.")],
    misconception: fa("اسیدیته حسی به‌خودی‌خود نشانه خرابی نیست و بادی نیز همان تلخی نیست."),
    knowledgeCheck: { question: fa("کدام واژه به برداشت از پُری و قوام نوشیدنی در دهان اشاره دارد؟"), options: [option("option-a", "بادی"), option("option-b", "دوز"), option("option-c", "بلوم")], correctOptionId: "option-a", explanation: fa("Foundation بادی را برداشت از پُری، قوام و حضور فیزیکی نوشیدنی در دهان تعریف می‌کند.") },
    taxonomyNodeIds: ["tax:knowledge_domain:sensory-evaluation"], glossaryTermIds: ["cnt:glossary_term:sensory-acidity", "cnt:glossary_term:body"], citationSourceIds: ["src:wcr:sensory-lexicon"],
  },
  {
    id: "learn:lesson:repeatable-cup", order: 10, slug: "repeatable-cup",
    title: fa("ساختن نقشه یک فنجان تکرارپذیر"), outcome: fa("هنرجو بتواند برای تمرین بعدی، دوز، نسبت، آسیاب، workflow و توصیف حسی را در یک نقشه واحد ثبت کند."), durationMinutes: 10,
    keyPoints: [fa("دامنه درس: ثبت دوز با ترازو."), fa("دامنه درس: ثبت نسبت آب به قهوه."), fa("دامنه درس: ثبت اندازه آسیاب به‌عنوان نقطه تنظیم."), fa("دامنه درس: ثبت مراحل Pour-over."), fa("دامنه درس: ثبت توصیف حسی با واژگان مشترک.")],
    misconception: fa("تکرارپذیری به معنی ثابت‌بودن ابدی Recipe نیست؛ ثبت متغیرها امکان مقایسه تغییرها را می‌دهد."),
    knowledgeCheck: { question: fa("کدام مجموعه برای نقشه تمرین این درس کامل‌تر است؟"), options: [option("option-a", "دوز، نسبت، آسیاب، مراحل و توصیف حسی"), option("option-b", "فقط نام قهوه"), option("option-c", "فقط زمان بلوم")], correctOptionId: "option-a", explanation: fa("این مجموعه مفاهیم Foundation مسیر را از اجرای دم‌آوری تا توصیف فنجان پیوند می‌دهد.") },
    taxonomyNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:v60", "tax:knowledge_domain:sensory-evaluation"], glossaryTermIds: ["cnt:glossary_term:coffee-dose", "cnt:glossary_term:brew-ratio", "cnt:glossary_term:grind-size", "cnt:glossary_term:body"], citationSourceIds: ["src:hario:v60-expert", "src:nature:brewing-fundamentals", "src:wcr:sensory-lexicon"],
  },
] as const;

const lessons = lessonSeeds.map((seed, index) => ({
  ...seed,
  entityType: "learning_lesson" as const,
  schemaVersion: LEARNING_SCHEMA_VERSION,
  revisionNumber: 1,
  level: "beginner" as const,
  prerequisiteLessonIds: "prerequisiteLessonIds" in seed ? [...seed.prerequisiteLessonIds] : [lessonSeeds[index - 1].id],
  nextLessonId: lessonSeeds[index + 1]?.id ?? null,
  contentState: "contentState" in seed ? seed.contentState : "outline" as const,
  provenance: provenance(seed.slug),
  lifecycle: "lifecycle" in seed ? seed.lifecycle : draftLifecycle,
  review: "review" in seed ? seed.review : outlineReview,
}));

const referenceCatalog = {
  taxonomyNodeIds: new Set(contentFoundation.taxonomyNodes.map((node) => node.id)),
  glossaryTermIds: new Set(contentFoundation.glossaryTerms.map((term) => term.id)),
  citationSourceIds: new Set(contentFoundation.citationSources.map((source) => source.id)),
  publishedCitationSourceIds: new Set(contentFoundation.citationSources.filter((source) => source.lifecycle.status === "published").map((source) => source.id)),
};

export const coffeeFromZeroPath = createLearningPathSchema(referenceCatalog).parse({
  id: "learn:path:coffee-from-zero",
  entityType: "learning_path",
  schemaVersion: LEARNING_SCHEMA_VERSION,
  revisionNumber: 1,
  slug: "coffee-from-zero",
  title: fa("قهوه از صفر"),
  lessons,
});

export const coffeeFromZeroLessons = coffeeFromZeroPath.lessons;
export const coffeeJourneyPreview = coffeeFromZeroLessons[0];
