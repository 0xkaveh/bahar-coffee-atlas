# قرارداد و خط لوله رسانه اطلس قهوه بحار

وضعیت: `Foundation / internal review`  
محدوده: `MEDIA-01`  
نسخه manifest: `1`

این سند قرارداد فنی کتابخانه رسانه را تعریف می‌کند. سه تصویر Pilot تولیدشده برای Preview
در `preview-assets/media/education` و manifest ممیزی‌شده آن‌ها در
`app/data/media-manifest.json` قرار دارند. هر سه هنوز `rightsStatus=pending` و
`review.status=required` هستند و برای انتشار عمومی تأیید نشده‌اند.

فایل pending هرگز زیر `public/media` قرار نمی‌گیرد. نمایش آن فقط یک
`local-only internal preview` است؛ نه route خصوصی، نه کنترل دسترسی و نه قابلیتی برای
deployment. route فقط وقتی پاسخ می‌دهد که `NODE_ENV=development`، متغیر
`MEDIA_PREVIEW_ENABLED=1` و host درخواست دقیقاً یکی از `localhost`، `127.0.0.1` یا `::1`
باشد. علاوه بر این، فقط مسیر دقیق فایل‌های non-public ثبت‌شده در manifest قابل نمایش است؛
نام فایل قابل حدس یا فایل ثبت‌نشده همیشه `404` می‌گیرد. build عمومی این متغیر و هر فایل
pending نشت‌کرده به `public` را رد می‌کند.

## قرارداد هر asset

هر رکورد در `assets` باید این اطلاعات را داشته باشد:

- شناسه یکتا با قالب entity ID و نسخه schema/revision؛
- `path` محلی و ریشه‌دار زیر `/media`؛
- `kind` شامل عکس، تصویرسازی، نمودار، ویدیو یا صدا؛
- `role` شامل hero، card، inline، step، diagram، thumbnail، gallery، icon یا social preview؛
- alt فارسی الزامی و alt انگلیسی اختیاری؛
- `width` و `height` مثبت برای تصویر و ویدیو؛
- MIME allowlist‌شده و سازگار با پسوند فایل؛
- SHA-256 با ۶۴ نویسه lowercase؛
- مالک و وضعیت حقوق، مجوز و منبع/credit قابل ممیزی؛
- lifecycle تحریریه و review مستقل رسانه؛
- variantهای اختیاری با کلید، مسیر، MIME، ابعاد و checksum مستقل.

قرارداد اجرایی در `app/domain/media/schema.ts` قرار دارد. این قرارداد،
`MediaAssetSchema` موجود را تغییر نمی‌دهد و یک قرارداد سخت‌گیرانه‌تر برای manifest روی آن
می‌سازد؛ بنابراین مصرف‌کنندگان فعلی schema شکسته نمی‌شوند.

## مرز امنیت مسیر

مسیرهای manifest URL خارجی نیستند. آن‌ها باید با `/media/` شروع شوند و شامل موارد زیر
نباشند:

- `..`، backslash یا slash تکراری؛
- query string یا fragment؛
- traversal کدشده مانند `%2e`، `%2f` و `%5c`؛
- scheme یا host خارجی.

validator مسیر و مقصد واقعی symlink را دوباره زیر `public` resolve می‌کند و خروج از public
root را رد می‌کند.

## دروازه انتشار

یک asset فقط زمانی می‌تواند `published` شود که:

1. `rightsStatus` برابر `approved` و `rightsEvidence` شامل basis، proofRef، allowedUses،
   تأییدکننده و زمان باشد؛
2. مجوز منقضی نشده باشد؛
3. review رسانه `approved` باشد و reviewer/time قابل ممیزی داشته باشد؛
4. فایل و همه variantها در public root وجود داشته باشند؛
5. checksum فایل‌ها با manifest برابر باشد.

حق استفاده و review دو دروازه مستقل‌اند. تأیید یکی جایگزین دیگری نیست.

## شکل manifest

```json
{
  "manifestVersion": 1,
  "updatedAt": "2026-07-17T16:00:00.000Z",
  "assets": []
}
```

نمونه بالا شکل حداقلی قرارداد را نشان می‌دهد. manifest واقعی پروژه در مسیر صریح
`app/data/media-manifest.json` نگهداری می‌شود؛ validator مسیر پیش‌فرض یا asset ساختگی
فرض نمی‌کند.

## اجرای اعتبارسنجی

```powershell
node --experimental-strip-types scripts/validate-media.mjs path/to/media-manifest.json
```

خروجی `0` یعنی schema، مسیر فایل و checksumها معتبرند؛ خروجی `1` یعنی manifest یا فایل‌ها
نامعتبرند؛ و خروجی `2` یعنی مسیر manifest داده نشده است.

تست‌های قرارداد:

```powershell
node --experimental-strip-types --test tests/media-foundation.test.mjs
```

پیش‌نمایش داخلی روی Windows PowerShell:

```powershell
$env:MEDIA_PREVIEW_ENABLED='1'
npm run dev -- --hostname 127.0.0.1
```

سپس فقط از `http://127.0.0.1:3000` پیش‌نمایش را باز کنید. bind روی `0.0.0.0` یا IP شبکه
برای این جریان مجاز نیست. این سازوکار احراز هویت ندارد و صرفاً برای اجرای محلی توسعه است؛
متغیر آن برای deployment عمومی ممنوع است و `npm run build` در صورت فعال‌بودن آن fail می‌شود.

## روند ورود دارایی

1. فایل اصلی و variantهای لازم در محیط تولید محتوا آماده شوند.
2. alt فارسی بر اساس محتوای واقعی تصویر نوشته شود؛ نه نام فایل یا عبارت عمومی «تصویر قهوه».
3. مالکیت، منبع، credit و متن مجوز ثبت شوند.
4. checksum نهایی بعد از آخرین تبدیل فایل محاسبه شود.
5. فایل pending زیر `preview-assets/media` می‌ماند؛ فقط پس از تأیید rights و review، نسخهٔ انتشار به `public/media` منتقل می‌شود. رکورد آن در هر دو حالت باید در manifest باشد.
6. validator و تست‌ها اجرا شوند.
7. بازبین رسانه تطابق تصویر، alt، credit و حقوق را تأیید کند.
8. تنها پس از عبور هر دو دروازه rights و review، lifecycle به published تغییر کند.

## تغییر و حذف

- تغییر بایت‌های فایل، حتی با مسیر ثابت، به revision و checksum تازه نیاز دارد.
- تغییر crop یا encoding یک variant تازه یا revision تازه است.
- فایل expired/rejected منتشر نمی‌ماند و باید از surface عمومی حذف شود.
- حذف فیزیکی فقط پس از بررسی تمام referenceهای محتوا انجام می‌شود.
- checksum تکراری به‌صورت پیش‌فرض duplication محسوب می‌شود و باید به یک asset/variant واحد
  ارجاع داده شود.
