import type { RecipeStep } from "../lib/brew";

export const V60_BASE_DOSE = 15;
export const V60_BASE_WATER = 250;
export const V60_BASE_RATIO = V60_BASE_WATER / V60_BASE_DOSE;

export const v60Equipment = [
  { id: "dripper", label: "دریپر V60 و فیلتر متناسب" },
  { id: "coffee", label: "قهوه، آسیاب متوسط رو به ریز" },
  { id: "water", label: "آب مناسب نوشیدن با دمای ۹۲ تا ۹۶ درجه" },
  { id: "scale", label: "ترازو و زمان‌سنج" },
  { id: "kettle", label: "کتل و ماگ یا سرور" },
] as const;

export const v60RecipeSteps: readonly RecipeStep[] = [
  { id: "bloom", waterPercent: 18, durationSeconds: 40 },
  { id: "first-pour", waterPercent: 26, durationSeconds: 20 },
  { id: "second-pour", waterPercent: 24, durationSeconds: 20 },
  { id: "third-pour", waterPercent: 20, durationSeconds: 20 },
  { id: "final-pour", waterPercent: 12, durationSeconds: 95 },
] as const;

export const v60StepContent = {
  bloom: {
    kicker: "شکوفه‌زنی",
    title: "تمام بستر را آرام خیس کن",
    instruction: "در ۱۰ ثانیه اول آب را یکنواخت بریز، سپس تا ثانیه ۴۰ برای خروج گاز صبر کن.",
  },
  "first-pour": {
    kicker: "ریزش اول",
    title: "دایره‌های کوچک و کنترل‌شده",
    instruction: "روی بستر قهوه بریز و تا حد امکان از ریختن مستقیم آب روی دیواره کاغذ دوری کن.",
  },
  "second-pour": {
    kicker: "ریزش دوم",
    title: "ریتم را یکنواخت نگه دار",
    instruction: "پیش از پایین‌رفتن کامل سطح آب، ریزش بعدی را با جریان آرام شروع کن.",
  },
  "third-pour": {
    kicker: "ریزش سوم",
    title: "بستر را به‌هم نزن",
    instruction: "با همان ریتم ادامه بده؛ جریان خشن می‌تواند مسیرهای نامتوازن در بستر بسازد.",
  },
  "final-pour": {
    kicker: "پایان و تخلیه",
    title: "به وزن نهایی برس و صبر کن",
    instruction: "پس از رسیدن به وزن هدف اجازه بده جریان به چکه‌های پراکنده برسد؛ سپس دریپر را بردار.",
  },
} as const;

export const v60Troubleshooting = [
  {
    title: "ترش، تیز یا نارس",
    action: "یک پله ریزتر آسیاب کن و مطمئن شو تمام بستر در Bloom خیس می‌شود.",
  },
  {
    title: "تلخ، خشک یا گس",
    action: "یک پله درشت‌تر آسیاب کن و هم‌زدن یا ریزش خشن را کمتر کن.",
  },
  {
    title: "رقیق یا کم‌جان",
    action: "اول آسیاب را کمی ریزتر کن؛ اگر فنجان تمیز اما سبک است، نسبت ۱:۱۶ را امتحان کن.",
  },
] as const;

export const v60Sources = [
  { label: "راهنمای رسمی V60 هریو", href: "https://www.hario.co.uk/pages/brew-guides-v60-expert" },
  { label: "الزامات فنی SCA برای زمینه دما و تجهیزات؛ نه Recipe اختصاصی V60", href: "https://sca.coffee/s/2017-SCA-CHB-Program-Requirements-ba6g.pdf" },
] as const;
