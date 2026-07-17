# اطلس قهوه بحار — Bahar Coffee Atlas

وب‌اپ فارسی، RTL و نصب‌پذیر قهوه بحار برای آموزش، راهنمای دم‌آوری، شناخت ذائقه و معرفی زمینه‌ای محصولات بحار.

## مرز محصول

این پروژه از اپ حسابداری موجود **کاملاً مستقل** است:

- repository/codebase، پایگاه داده، احراز هویت، deployment و secrets آن نباید با اپ حسابداری مشترک باشند.
- اتصال مستقیم به دیتابیس یا modelهای داخلی حسابداری ممنوع است.
- قیمت، موجودی و لینک خرید فقط از یک API/feed عمومی، محدود، فقط‌خواندنی و نسخه‌دار دریافت می‌شوند.
- اختلال حسابداری یا فروشگاه نباید آموزش، راهنمای دم‌آوری یا قابلیت‌های آفلاین Consumer App را از کار بیندازد.
- سفارش، پرداخت، تسویه و اطلاعات مالی در سیستم فروش/حسابداری باقی می‌مانند؛ Consumer App در نسخه اول فقط handoff خرید انجام می‌دهد.

جزئیات تصمیم‌های معماری در [`docs/technical-foundation.md`](docs/technical-foundation.md) ثبت شده است.

## پیش‌نیازها

- Node.js نسخه LTS مورد تأیید پروژه
- npm همراه همان Node.js
- فایل env محلی بر اساس نمونه‌ای که هنگام scaffold پروژه اضافه خواهد شد

نسخه دقیق runtime پس از scaffold در `package.json` و فایل version manager قفل خواهد شد؛ همان نسخه منبع حقیقت است.

## دستورهای توسعه

همه دستورهای زیر از ریشه همین repository اجرا می‌شوند:

```powershell
# نصب dependencyها
npm install

# اجرای محیط توسعه
npm run dev

# اجرای lint
npm run lint

# اجرای type-check
npm run typecheck

# اجرای تست‌ها
npm test

# ساخت نسخه production
npm run build

# اجرای build تولیدی به‌صورت محلی
npm run start
```

## متغیرهای محیطی

- فایل‌های `.env.local` و سایر envهای محلی commit نمی‌شوند.
- secret واقعی هرگز در repository، log، analytics یا کد client قرار نمی‌گیرد.
- متغیرهایی که به browser فرستاده می‌شوند باید صریحاً public، غیرحساس و مستند باشند.
- envهای Consumer App نباید credentialهای اپ حسابداری را در خود داشته باشند.

## ساختار هدف

```text
bahar-coffee-atlas/
├─ app/                    # routeها، layoutها و metadata
├─ components/             # ترکیب UI در سطح قابلیت و صفحه
├─ public/                 # manifest، icon و assetهای ثابت PWA
├─ styles/                 # استایل‌های پایه و RTL
├─ packages/
│  ├─ ui/                  # design token و primitiveهای مشترک
│  ├─ contracts/           # قراردادهای API و analytics
│  └─ domain/              # منطق ماژول‌های دامنه
├─ server/
│  ├─ api/                 # transport و serialization
│  ├─ application/         # use caseها
│  ├─ infrastructure/      # adapterهای DB، CMS و سرویس خارجی
│  └─ jobs/                # sync و کارهای پس‌زمینه
├─ tests/
│  ├─ contract/
│  ├─ integration/
│  └─ e2e/
└─ package.json
```

این ساختار در مرحله scaffold به‌تدریج ایجاد می‌شود. معماری نسخه اول Modular Monolith است؛ جداسازی پوشه‌ها مرز مالکیت و قرارداد را مشخص می‌کند و به معنی microservice بودن نیست.

## قواعد توسعه

- فارسی، RTL، mobile-first، keyboard navigation و دسترس‌پذیری بخشی از معیار Done هستند.
- UI فقط از application/API layer داده می‌گیرد و مستقیم به CMS یا دیتابیس متصل نمی‌شود.
- import از بخش داخلی یک domain دیگر ممنوع است؛ ارتباط از public contract انجام می‌شود.
- حالت‌های loading، empty، error و offline باید همراه مسیر موفق پیاده‌سازی شوند.
- داده قیمت و موجودی قدیمی به‌عنوان داده لحظه‌ای نمایش داده نمی‌شود.
- eventهای analytics نباید متن آزاد کاربر، اطلاعات تماس، token یا داده پرداخت داشته باشند.
- هر قابلیت پرریسک باید امکان rollback یا غیرفعال‌شدن کنترل‌شده داشته باشد.

## اولین Vertical Slice

اولین برش end-to-end، راهنمای V60 است: انتشار از CMS، نمایش فارسی و RTL، ذخیره آفلاین، پیشنهاد توضیح‌پذیر یک محصول بحار، handoff امن به فروشگاه و ثبت analytics بدون PII. ورود، ژورنال کامل، checkout داخلی و موتور جست‌وجوی مستقل خارج از این برش هستند.
