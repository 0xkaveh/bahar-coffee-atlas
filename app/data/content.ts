export const brewMethods = [
  { id: "v60", title: "وی‌۶۰", summary: "شفاف، عطری و مناسب کشف جزئیات دانه", time: "۳:۰۰", ratio: 16, level: "متوسط", icon: "V" },
  { id: "french-press", title: "فرنچ‌پرس", summary: "پر‌بدنه، ساده و مناسب شروع در خانه", time: "۴:۰۰", ratio: 15, level: "آسان", icon: "F" },
  { id: "moka-pot", title: "موکاپات", summary: "غلیظ و نزدیک به حال‌وهوای اسپرسو", time: "۵:۰۰", ratio: 10, level: "آسان", icon: "M" },
] as const;

export const learningSteps = [
  { number: "۰۱", title: "دانه را بشناس", text: "از گونه، خاستگاه و فرآوری شروع کن." },
  { number: "۰۲", title: "طعم را پیدا کن", text: "یاد بگیر ترشی، شیرینی و بادی را تشخیص بدهی." },
  { number: "۰۳", title: "بهتر دم کن", text: "با نسبت و آسیاب درست، نتیجه را تکرارپذیر کن." },
] as const;

export const featuredCoffee = {
  name: "انتخاب متعادل بحار",
  eyebrow: "پیشنهاد مرتبط بحار",
  description: "برای کسی که طعم شکلات، کارامل و اسیدیته ملایم را دوست دارد؛ مناسب فرنچ‌پرس و موکاپات.",
  flavors: ["شکلات", "کارامل", "آجیل"],
};
