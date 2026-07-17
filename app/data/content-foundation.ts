import { ContentGraphSchema, CONTENT_SCHEMA_VERSION } from "../domain/content/schema.ts";

const seededAt = "2026-07-17T13:00:00.000Z";
const nextReviewAt = "2026-10-17T13:00:00.000Z";
const ownerActorId = "actor:content-architecture";

function provenance(externalRef: string) {
  return {
    origin: "manual" as const,
    sourceSystem: "bahar-atlas-foundation-seed",
    externalRef,
    createdByActorId: "actor:seed-curator",
    createdAt: seededAt,
    updatedByActorId: "actor:content-architecture",
    updatedAt: seededAt,
  };
}

const lifecycle = {
  status: "in_review" as const,
  ownerActorId,
  nextReviewAt,
};

const review = {
  sourceChecked: true,
  sourceCheckedByActorId: "actor:seed-curator",
  sourceCheckedAt: seededAt,
  status: "required" as const,
};

function rich(text: string, key: string) {
  return { "fa-IR": [{ type: "paragraph" as const, key, text }] };
}

function citation(sourceId: string, claimKey: string, supports: "claim" | "number" | "procedure" = "claim") {
  return { sourceId, claimKey, supports };
}

const citationSources = [
  {
    id: "src:sca:value-assessment", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("sca-value-assessment"), sourceType: "official_guide", title: { "fa-IR": "ارزیابی ارزش قهوه SCA", en: "SCA Coffee Value Assessment" },
    publisher: "Specialty Coffee Association", url: "https://sca.coffee/value-assessment/", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:wcr:varieties-catalog", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("wcr-varieties-catalog"), sourceType: "official_guide", title: { "fa-IR": "فهرست واریته‌های قهوه WCR", en: "WCR Coffee Varieties Catalog" },
    publisher: "World Coffee Research", url: "https://varieties.worldcoffeeresearch.org/", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:wcr:arabica", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("wcr-arabica"), sourceType: "official_guide", title: { "fa-IR": "عربیکا در فهرست WCR", en: "WCR Arabica Catalog" },
    publisher: "World Coffee Research", url: "https://varieties.worldcoffeeresearch.org/arabica", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:wcr:robusta", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("wcr-robusta"), sourceType: "official_guide", title: { "fa-IR": "روبوستا در فهرست WCR", en: "WCR Robusta Catalog" },
    publisher: "World Coffee Research", url: "https://varieties.worldcoffeeresearch.org/robusta", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:doi:post-harvest-2111", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("doi-10.25186-v18i2111"), sourceType: "research_paper", title: { "fa-IR": "پژوهش فرآوری پس از برداشت قهوه" },
    publisher: "Coffee Science", url: "https://doi.org/10.25186/.v18i.2111", doi: "10.25186/.v18i.2111", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:doi:washed-process", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("doi-10.1016-j.foodchem.2019.125943"), sourceType: "research_paper", title: { "fa-IR": "پژوهش علمی فرآوری شسته" },
    publisher: "Food Chemistry", url: "https://doi.org/10.1016/j.foodchem.2019.125943", doi: "10.1016/j.foodchem.2019.125943", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:science_direct:natural-washed-processing", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("science-direct-S2214785323009422"), sourceType: "research_paper", title: { "fa-IR": "اثر تغییرهای فرآوری طبیعی و شسته بر ویژگی‌های قهوه عربیکا", en: "Efficacy of natural and full washed post-harvest processing variations on arabica coffee characteristics" },
    publisher: "Materials Today: Proceedings", url: "https://www.sciencedirect.com/science/article/pii/S2214785323009422", doi: "10.1016/j.matpr.2023.02.376", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:doi:coffee-roasting", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("doi-10.1016-j.foodchem.2020.127329"), sourceType: "research_paper", title: { "fa-IR": "پژوهش علمی برشته‌کاری قهوه" },
    publisher: "Food Chemistry", url: "https://doi.org/10.1016/j.foodchem.2020.127329", doi: "10.1016/j.foodchem.2020.127329", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:nature:brewing-fundamentals", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("nature-s41598-021-85787-1"), sourceType: "research_paper", title: { "fa-IR": "پژوهش علمی متغیرهای دم‌آوری قهوه" },
    publisher: "Scientific Reports", url: "https://www.nature.com/articles/s41598-021-85787-1", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:hario:v60-expert", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("hario-v60-expert"), sourceType: "manufacturer_document", title: { "fa-IR": "راهنمای رسمی V60 هریو", en: "Hario V60 Expert Brew Guide" },
    publisher: "Hario", url: "https://www.hario.co.uk/pages/brew-guides-v60-expert", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
  {
    id: "src:wcr:sensory-lexicon", entityType: "citation_source", schemaVersion: CONTENT_SCHEMA_VERSION, revisionNumber: 1,
    provenance: provenance("wcr-sensory-lexicon"), sourceType: "official_guide", title: { "fa-IR": "واژگان حسی قهوه WCR", en: "WCR Sensory Lexicon" },
    publisher: "World Coffee Research", url: "https://worldcoffeeresearch.org/download/bf904452-fc8c-488f-b591-c0b20d9bcab2", accessedAt: seededAt, language: "en", credibility: "primary", lifecycle,
  },
] as const;

const taxonomyNodes = [
  {
    id: "tax:knowledge_domain:coffee-knowledge", kind: "knowledge_domain", conceptKey: "coffee-knowledge", slug: "coffee-knowledge",
    nameFa: "دانش قهوه", nameEn: "Coffee Knowledge", definitionFa: "ریشه محتوایی اطلس برای پیوند مراحل گیاه، فرآوری، رست، دم‌آوری و تجربه حسی.",
    relatedNodeIds: ["tax:species:coffee-species", "tax:process:post-harvest-processing", "tax:knowledge_domain:roasting", "tax:knowledge_domain:brewing", "tax:knowledge_domain:sensory-evaluation"],
    sourceId: "src:sca:value-assessment",
  },
  {
    id: "tax:species:coffee-species", kind: "species", conceptKey: "coffee-species", slug: "coffee-species",
    nameFa: "گونه‌های قهوه", nameEn: "Coffee Species", definitionFa: "گروه‌بندی گیاه‌شناختی گونه‌های قهوه؛ عربیکا و کانفورا نقطه شروع Foundation هستند.",
    relatedNodeIds: ["tax:species:arabica", "tax:species:robusta"], sourceId: "src:wcr:varieties-catalog",
  },
  {
    id: "tax:species:arabica", kind: "species", conceptKey: "arabica", slug: "arabica", parentId: "tax:species:coffee-species",
    nameFa: "عربیکا", nameEn: "Arabica", definitionFa: "گونه Coffea arabica با تنوع ژنتیکی و واریته‌های کشت‌شده متعدد.",
    relatedNodeIds: ["tax:species:robusta", "tax:process:post-harvest-processing"], sourceId: "src:wcr:arabica",
  },
  {
    id: "tax:species:robusta", kind: "species", conceptKey: "robusta", slug: "robusta", parentId: "tax:species:coffee-species",
    nameFa: "روبوستا", nameEn: "Robusta", definitionFa: "نام رایج قهوه‌های گونه Coffea canephora با تنوع ژنتیکی و کاربردهای متفاوت.",
    relatedNodeIds: ["tax:species:arabica", "tax:process:post-harvest-processing"], sourceId: "src:wcr:robusta",
  },
  {
    id: "tax:process:post-harvest-processing", kind: "process", conceptKey: "post-harvest-processing", slug: "post-harvest-processing",
    nameFa: "فرآوری پس از برداشت", nameEn: "Post-harvest Processing", definitionFa: "عملیات پس از برداشت برای مدیریت میوه، تخمیر، جداسازی و خشک‌کردن دانه سبز.",
    relatedNodeIds: ["tax:process:washed", "tax:process:natural", "tax:knowledge_domain:sensory-evaluation"], sourceId: "src:doi:post-harvest-2111",
  },
  {
    id: "tax:process:washed", kind: "process", conceptKey: "washed", slug: "washed-process", parentId: "tax:process:post-harvest-processing",
    nameFa: "فرآوری شسته", nameEn: "Washed Process", definitionFa: "خانواده‌ای از فرآوری تر که میوه و موسیلاژ پیش از خشک‌شدن نهایی مدیریت یا جدا می‌شوند.",
    relatedNodeIds: ["tax:process:natural", "tax:knowledge_domain:sensory-evaluation"], sourceId: "src:doi:washed-process",
  },
  {
    id: "tax:process:natural", kind: "process", conceptKey: "natural", slug: "natural-process", parentId: "tax:process:post-harvest-processing",
    nameFa: "فرآوری طبیعی", nameEn: "Natural Process", definitionFa: "خانواده‌ای از فرآوری خشک که گیلاس معمولاً کامل خشک و سپس از دانه جدا می‌شود.",
    relatedNodeIds: ["tax:process:washed", "tax:knowledge_domain:sensory-evaluation"], sourceId: "src:science_direct:natural-washed-processing",
  },
  {
    id: "tax:knowledge_domain:roasting", kind: "knowledge_domain", conceptKey: "roasting", slug: "roasting",
    nameFa: "برشته‌کاری", nameEn: "Roasting", definitionFa: "گرم‌کردن کنترل‌شده قهوه سبز برای ایجاد تغییرهای فیزیکی و شیمیایی مؤثر بر فنجان.",
    relatedNodeIds: ["tax:knowledge_domain:brewing", "tax:knowledge_domain:sensory-evaluation"], sourceId: "src:doi:coffee-roasting",
  },
  {
    id: "tax:knowledge_domain:brewing", kind: "knowledge_domain", conceptKey: "brewing", slug: "brewing",
    nameFa: "دم‌آوری", nameEn: "Brewing", definitionFa: "تماس کنترل‌شده آب و قهوه آسیاب‌شده برای انتقال بخشی از مواد محلول به نوشیدنی.",
    relatedNodeIds: ["tax:brew_method:pour-over", "tax:brew_method:v60"], sourceId: "src:nature:brewing-fundamentals",
  },
  {
    id: "tax:brew_method:pour-over", kind: "brew_method", conceptKey: "pour-over", slug: "pour-over",
    nameFa: "دم‌آوری چکه‌ای دستی", nameEn: "Pour-over", definitionFa: "روش فیلتری که آب روی بستر قهوه ریخته می‌شود و نوشیدنی از فیلتر عبور می‌کند.",
    relatedNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:v60"], sourceId: "src:hario:v60-expert",
  },
  {
    id: "tax:brew_method:v60", kind: "brew_method", conceptKey: "v60", slug: "v60", parentId: "tax:brew_method:pour-over",
    nameFa: "وی‌۶۰", nameEn: "V60", definitionFa: "دم‌افزار مخروطی Pour-over هریو که با فیلتر کاغذی و Recipeهای قابل تنظیم استفاده می‌شود.",
    relatedNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:pour-over"], sourceId: "src:hario:v60-expert",
  },
  {
    id: "tax:knowledge_domain:sensory-evaluation", kind: "knowledge_domain", conceptKey: "sensory-evaluation", slug: "sensory-evaluation",
    nameFa: "ارزیابی حسی", nameEn: "Sensory Evaluation", definitionFa: "توصیف منظم عطر، مزه و حس دهانی با واژگان مشترک و قابل تکرار.",
    relatedNodeIds: ["tax:process:post-harvest-processing", "tax:knowledge_domain:roasting"], sourceId: "src:wcr:sensory-lexicon",
  },
].map((node) => ({
  id: node.id,
  entityType: "taxonomy_node" as const,
  schemaVersion: CONTENT_SCHEMA_VERSION,
  revisionNumber: 1,
  provenance: provenance(node.conceptKey),
  vocabularyKey: "coffee-atlas-v1" as const,
  kind: node.kind,
  conceptKey: node.conceptKey,
  slug: { canonical: node.slug, aliases: [] },
  labels: { "fa-IR": node.nameFa, en: node.nameEn },
  shortDefinitionFa: node.definitionFa,
  parentId: "parentId" in node ? node.parentId : undefined,
  aliasesFa: [],
  aliasesEn: [],
  relatedNodeIds: node.relatedNodeIds,
  citations: [citation(node.sourceId, `${node.conceptKey}.definition`)],
  lifecycle,
  review,
}));

const glossarySeed = [
  {
    id: "cnt:glossary_term:coffee-dose", slug: "coffee-dose", nameFa: "دوز قهوه", nameEn: "Coffee Dose",
    definitionFa: "جرم قهوه خشک مورد استفاده برای یک دم‌آوری که بهتر است با گرم ثبت شود.",
    importanceFa: "ثبت دوز با ترازو باعث می‌شود Recipe را تکرار و تغییرها را مقایسه کنی.", exampleFa: "برای V60 پایه اطلس، دوز برابر ۱۵ گرم است.",
    misconceptionFa: "یک پیمانه همیشه دوز یکسانی نمی‌دهد؛ وزن‌کردن از تخمین حجمی تکرارپذیرتر است.",
    taxonomyNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:v60"], relatedTermIds: ["cnt:glossary_term:brew-ratio"], sourceId: "src:hario:v60-expert",
  },
  {
    id: "cnt:glossary_term:brew-ratio", slug: "brew-ratio", nameFa: "نسبت دم‌آوری", nameEn: "Brew Ratio",
    definitionFa: "رابطه جرم قهوه با جرم آب ورودی؛ برای مثال ۱۵ گرم قهوه و ۲۵۰ گرم آب تقریباً ۱ به ۱۶٫۷ است.",
    importanceFa: "نسبت نقطه شروع روشنی برای تنظیم قدرت Recipe می‌دهد.", exampleFa: "۲۰ گرم قهوه با نسبت ۱ به ۱۶ به ۳۲۰ گرم آب نیاز دارد.",
    misconceptionFa: "نسبت دم‌آوری با درصد استخراج یا غلظت نهایی نوشیدنی یکسان نیست.",
    taxonomyNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:v60"], relatedTermIds: ["cnt:glossary_term:coffee-dose", "cnt:glossary_term:tds", "cnt:glossary_term:extraction-yield"], sourceId: "src:hario:v60-expert",
  },
  {
    id: "cnt:glossary_term:grind-size", slug: "grind-size", nameFa: "اندازه آسیاب", nameEn: "Grind Size",
    definitionFa: "اندازه ذرات قهوه پس از آسیاب که بر سرعت عبور آب و استخراج اثر می‌گذارد.",
    importanceFa: "تنظیم آسیاب یکی از مستقیم‌ترین راه‌های اصلاح مزه و زمان عبور است.", exampleFa: "راهنمای پایه V60 آسیاب متوسط رو به ریز را نقطه شروع می‌داند.",
    misconceptionFa: "یک شماره آسیاب در دستگاه‌های مختلف الزاماً اندازه ذره یکسانی تولید نمی‌کند.",
    taxonomyNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:v60"], relatedTermIds: ["cnt:glossary_term:extraction-yield"], sourceId: "src:hario:v60-expert",
  },
  {
    id: "cnt:glossary_term:coffee-bloom", slug: "coffee-bloom", nameFa: "بلوم", nameEn: "Bloom",
    definitionFa: "مرحله آغازین Pour-over برای خیس‌کردن کامل بستر پیش از ادامه ریزش آب.",
    importanceFa: "بلوم به خیس‌شدن یکنواخت بستر و اجرای کنترل‌شده ادامه Recipe کمک می‌کند.", exampleFa: "در Recipe پایه اطلس، تا ۴۵ گرم آب بریز و تا ثانیه ۴۰ صبر کن.",
    misconceptionFa: "بلوم حجم و زمان مقدس و ثابتی برای همه قهوه‌ها ندارد.",
    taxonomyNodeIds: ["tax:brew_method:pour-over", "tax:brew_method:v60"], relatedTermIds: ["cnt:glossary_term:coffee-dose"], sourceId: "src:hario:v60-expert",
  },
  {
    id: "cnt:glossary_term:extraction-yield", slug: "extraction-yield", nameFa: "بازده استخراج", nameEn: "Extraction Yield",
    definitionFa: "سهم جرمی قهوه خشک که در دم‌آوری حل و به نوشیدنی منتقل شده و معمولاً درصدی بیان می‌شود.",
    importanceFa: "این مفهوم به تفکیک مقدار استخراج‌شده از غلظت نوشیدنی کمک می‌کند.", exampleFa: "دو فنجان می‌توانند TDS مشابه اما بازده استخراج متفاوت داشته باشند.",
    misconceptionFa: "بازده استخراج همان TDS نیست؛ یکی نسبت به جرم قهوه خشک و دیگری غلظت نوشیدنی است.",
    taxonomyNodeIds: ["tax:knowledge_domain:brewing"], relatedTermIds: ["cnt:glossary_term:brew-ratio", "cnt:glossary_term:grind-size", "cnt:glossary_term:tds"], sourceId: "src:nature:brewing-fundamentals",
  },
  {
    id: "cnt:glossary_term:tds", slug: "total-dissolved-solids", nameFa: "کل مواد جامد محلول", nameEn: "Total Dissolved Solids (TDS)",
    definitionFa: "اندازه‌ای برای غلظت مجموع مواد حل‌شده در نوشیدنی که معمولاً به صورت درصد گزارش می‌شود.",
    importanceFa: "TDS یک اندازه‌گیری از غلظت است و برای مقایسه قدرت نوشیدنی کاربرد دارد.", exampleFa: "TDS بیشتر معمولاً نوشیدنی غلیظ‌تری را توصیف می‌کند، نه الزاماً خوش‌طعم‌تر.",
    misconceptionFa: "TDS به‌تنهایی کیفیت یا خوش‌طعم‌بودن قهوه را ثابت نمی‌کند.",
    taxonomyNodeIds: ["tax:knowledge_domain:brewing"], relatedTermIds: ["cnt:glossary_term:brew-ratio", "cnt:glossary_term:extraction-yield"], sourceId: "src:nature:brewing-fundamentals",
  },
  {
    id: "cnt:glossary_term:sensory-acidity", slug: "coffee-acidity", nameFa: "اسیدیته حسی", nameEn: "Sensory Acidity",
    definitionFa: "برداشت حسی ترش یا اسیدی در مزه و عطر قهوه که با واژگان مشترک توصیف می‌شود.",
    importanceFa: "شناخت اسیدیته کمک می‌کند ترشی خوشایند را از نارس‌بودن یا عدم تعادل جدا توصیف کنی.", exampleFa: "یک فنجان می‌تواند اسیدیته یادآور مرکبات داشته باشد بدون اینکه خراب باشد.",
    misconceptionFa: "اسیدیته حسی به‌خودی‌خود نشانه خرابی یا کیفیت پایین نیست.",
    taxonomyNodeIds: ["tax:knowledge_domain:sensory-evaluation"], relatedTermIds: ["cnt:glossary_term:body"], sourceId: "src:wcr:sensory-lexicon",
  },
  {
    id: "cnt:glossary_term:body", slug: "coffee-body", nameFa: "بادی یا تن‌واری", nameEn: "Body / Fullness",
    definitionFa: "برداشت از پُری، قوام و حضور فیزیکی نوشیدنی در دهان.",
    importanceFa: "بادی کمک می‌کند حس دهانی را جدا از عطر، تلخی یا شدت طعم توصیف کنی.", exampleFa: "فرنچ‌پرس معمولاً بادی بیشتری از قهوه کاغذفیلترشده نشان می‌دهد.",
    misconceptionFa: "بادی همان تلخی یا قوی‌بودن عطر نیست؛ یک ویژگی حس دهانی است.",
    taxonomyNodeIds: ["tax:knowledge_domain:sensory-evaluation"], relatedTermIds: ["cnt:glossary_term:sensory-acidity"], sourceId: "src:wcr:sensory-lexicon",
  },
] as const;

const glossaryTerms = glossarySeed.map((term) => ({
  id: term.id,
  entityType: "glossary_term" as const,
  schemaVersion: CONTENT_SCHEMA_VERSION,
  revisionNumber: 1,
  provenance: provenance(term.slug),
  slug: { canonical: term.slug, aliases: [] },
  lifecycle,
  title: { "fa-IR": term.nameFa, en: term.nameEn },
  termNameEn: term.nameEn,
  oneLineDefinition: { "fa-IR": term.definitionFa },
  explanation: rich(term.definitionFa, `${term.slug}-explanation`),
  consumerImportance: rich(term.importanceFa, `${term.slug}-importance`),
  practicalExample: rich(term.exampleFa, `${term.slug}-example`),
  commonMisconception: rich(term.misconceptionFa, `${term.slug}-misconception`),
  difficulty: "beginner" as const,
  taxonomyNodeIds: [...term.taxonomyNodeIds],
  relatedTermIds: [...term.relatedTermIds],
  citations: [citation(term.sourceId, `${term.slug}.definition`)],
  review,
}));

export const contentFoundation = ContentGraphSchema.parse({
  schemaVersion: CONTENT_SCHEMA_VERSION,
  citationSources,
  taxonomyNodes,
  glossaryTerms,
});

export const foundationTaxonomyNodes = contentFoundation.taxonomyNodes;
export const foundationGlossaryTerms = contentFoundation.glossaryTerms;
export const foundationCitationSources = contentFoundation.citationSources;
