import { z } from "zod";

import {
  EntityIdSchema,
  MediaAssetSchema,
  UtcDateTimeSchema,
} from "../content/schema.ts";

export const MEDIA_MANIFEST_VERSION = 1 as const;

const sha256Pattern = /^[a-f0-9]{64}$/;
const localMediaPathPattern = /^\/media\/[a-z0-9][a-z0-9/_-]*\.[a-z0-9]+$/;

const mimeExtensionMap: Readonly<Record<string, readonly string[]>> = {
  "image/avif": ["avif"],
  "image/gif": ["gif"],
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/svg+xml": ["svg"],
  "image/webp": ["webp"],
  "video/mp4": ["mp4"],
  "video/webm": ["webm"],
  "audio/mpeg": ["mp3"],
  "audio/ogg": ["ogg"],
  "audio/wav": ["wav"],
};

export const LocalMediaPathSchema = z.string().trim().superRefine((value, context) => {
  if (!localMediaPathPattern.test(value)) {
    context.addIssue({
      code: "custom",
      message: "مسیر رسانه باید محلی، زیر /media و بدون traversal، query یا fragment باشد.",
    });
  }

  if (
    value.includes("..") ||
    value.includes("\\") ||
    value.includes("//") ||
    value.includes("?") ||
    value.includes("#") ||
    /%2e|%2f|%5c/i.test(value)
  ) {
    context.addIssue({ code: "custom", message: "مسیر رسانه ناامن است." });
  }
});

export const MediaRoleSchema = z.enum([
  "hero",
  "card",
  "inline",
  "step",
  "diagram",
  "thumbnail",
  "gallery",
  "icon",
  "social_preview",
]);

const roleByteBudgets: Partial<Record<z.infer<typeof MediaRoleSchema>, number>> = {
  hero: 180 * 1024,
  card: 80 * 1024,
  thumbnail: 80 * 1024,
  inline: 140 * 1024,
  step: 140 * 1024,
  diagram: 140 * 1024,
};

export const MediaLicenseSchema = z.object({
  code: z.enum([
    "all_rights_reserved",
    "cc_by_4_0",
    "cc_by_sa_4_0",
    "cc0_1_0",
    "public_domain",
    "custom",
  ]),
  label: z.string().trim().min(1),
  referenceUrl: z.string().url().startsWith("https://").optional(),
  expiresAt: UtcDateTimeSchema.optional(),
}).strict().superRefine((value, context) => {
  if (value.code === "custom" && !value.referenceUrl) {
    context.addIssue({
      code: "custom",
      path: ["referenceUrl"],
      message: "مجوز سفارشی باید مرجع HTTPS داشته باشد.",
    });
  }
});

export const MediaRightsEvidenceSchema = z.object({
  basis: z.enum(["owned", "commissioned", "licensed", "generated", "public_domain"]),
  proofRef: z.string().trim().min(1),
  allowedUses: z.array(z.enum(["editorial", "product", "social", "advertising"])).min(1),
  territory: z.string().trim().min(1).default("worldwide-web"),
  approvedByActorId: EntityIdSchema.optional(),
  approvedAt: UtcDateTimeSchema.optional(),
  consentRefs: z.array(z.string().trim().min(1)).default([]),
}).strict().superRefine((value, context) => {
  if (new Set(value.allowedUses).size !== value.allowedUses.length) {
    context.addIssue({ code: "custom", path: ["allowedUses"], message: "کاربردهای مجاز حقوقی باید یکتا باشند." });
  }
  if (Boolean(value.approvedByActorId) !== Boolean(value.approvedAt)) {
    context.addIssue({ code: "custom", message: "تأیید حقوق باید actor و زمان را با هم ثبت کند." });
  }
});

export const MediaSourceSchema = z.object({
  type: z.enum([
    "owned",
    "commissioned",
    "licensed",
    "generated_then_reviewed",
    "public_domain",
    "third_party",
  ]),
  locator: z.string().trim().min(1),
  credit: z.object({
    "fa-IR": z.string().trim().min(1),
    en: z.string().trim().min(1).optional(),
  }).strict(),
  sourceUrl: z.string().url().startsWith("https://").optional(),
}).strict().superRefine((value, context) => {
  if (["licensed", "public_domain", "third_party"].includes(value.type) && !value.sourceUrl) {
    context.addIssue({
      code: "custom",
      path: ["sourceUrl"],
      message: "منبع خارجی باید URL قابل ممیزی داشته باشد.",
    });
  }
});

export const MediaReviewSchema = z.object({
  status: z.enum(["required", "changes_requested", "approved"]),
  reviewerActorId: EntityIdSchema.optional(),
  reviewedAt: UtcDateTimeSchema.optional(),
  notes: z.string().trim().min(1).optional(),
}).strict().superRefine((value, context) => {
  const hasEvidence = Boolean(value.reviewerActorId && value.reviewedAt);
  const decisionWasMade = value.status !== "required";
  if (decisionWasMade !== hasEvidence) {
    context.addIssue({
      code: "custom",
      message: "تصمیم بازبینی رسانه باید reviewer و زمان قابل ممیزی داشته باشد.",
    });
  }
  if (value.status === "changes_requested" && !value.notes) {
    context.addIssue({ code: "custom", path: ["notes"], message: "درخواست اصلاح باید یادداشت روشن داشته باشد." });
  }
});

const MediaVariantSchema = z.object({
  key: z.string().regex(/^[a-z][a-z0-9-]*$/),
  path: LocalMediaPathSchema,
  mimeType: z.string().regex(/^[a-z]+\/[a-z0-9.+-]+$/),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  checksumSha256: z.string().regex(sha256Pattern),
  byteSize: z.number().int().positive(),
}).strict().superRefine((value, context) => {
  validateDimensions(value, context);
  validateMimeAndExtension(value, context);
});

export const MediaManifestAssetSchema = MediaAssetSchema.safeExtend({
  path: LocalMediaPathSchema,
  role: MediaRoleSchema,
  license: MediaLicenseSchema,
  rightsEvidence: MediaRightsEvidenceSchema,
  source: MediaSourceSchema,
  review: MediaReviewSchema,
  variants: z.array(MediaVariantSchema).default([]),
  byteSize: z.number().int().positive(),
}).superRefine((value, context) => {
  validateDimensions(value, context);
  validateMimeAndExtension(value, context);

  const expectedMimePrefix = value.kind === "photo" || value.kind === "illustration" || value.kind === "diagram"
    ? "image/"
    : `${value.kind}/`;
  if (!value.mimeType.startsWith(expectedMimePrefix)) {
    context.addIssue({
      code: "custom",
      path: ["mimeType"],
      message: "MIME type باید با kind رسانه سازگار باشد.",
    });
  }

  for (const [index, variant] of value.variants.entries()) {
    if (!variant.mimeType.startsWith(expectedMimePrefix)) {
      context.addIssue({
        code: "custom",
        path: ["variants", index, "mimeType"],
        message: "MIME type هر variant باید با kind رسانه اصلی سازگار باشد.",
      });
    }
  }

  if (value.lifecycle.status === "published" && value.review.status !== "approved") {
    context.addIssue({
      code: "custom",
      path: ["review", "status"],
      message: "رسانه منتشرشده باید بازبینی رسانه تأییدشده داشته باشد.",
    });
  }

  const rightsApproved = Boolean(value.rightsEvidence.approvedByActorId && value.rightsEvidence.approvedAt);
  if (value.rightsStatus === "approved" && !rightsApproved) {
    context.addIssue({
      code: "custom",
      path: ["rightsEvidence"],
      message: "وضعیت حقوق approved بدون مدرک، تأییدکننده و زمان مجاز نیست.",
    });
  }
  if (value.lifecycle.status === "published" && !rightsApproved) {
    context.addIssue({
      code: "custom",
      path: ["rightsEvidence"],
      message: "رسانه منتشرشده به مدرک حقوقی تأییدشده نیاز دارد.",
    });
  }

  const byteBudget = roleByteBudgets[value.role];
  if (byteBudget) {
    [value, ...value.variants].forEach((file, index) => {
      if (file.byteSize > byteBudget) {
        context.addIssue({
          code: "custom",
          path: index === 0 ? ["byteSize"] : ["variants", index - 1, "byteSize"],
          message: `حجم فایل از بودجه ${Math.round(byteBudget / 1024)}KB این placement بیشتر است.`,
        });
      }
    });
  }

  if (value.rightsStatus === "approved" && value.license.expiresAt && Date.parse(value.license.expiresAt) <= Date.now()) {
    context.addIssue({
      code: "custom",
      path: ["license", "expiresAt"],
      message: "مجوز منقضی را نمی‌توان approved ثبت کرد.",
    });
  }

  const paths = [value.path, ...value.variants.map((variant) => variant.path)];
  if (new Set(paths).size !== paths.length) {
    context.addIssue({ code: "custom", path: ["variants"], message: "مسیر variantها باید یکتا باشد." });
  }

  const keys = value.variants.map((variant) => variant.key);
  if (new Set(keys).size !== keys.length) {
    context.addIssue({ code: "custom", path: ["variants"], message: "کلید variantها باید یکتا باشد." });
  }
});

export const MediaManifestSchema = z.object({
  manifestVersion: z.literal(MEDIA_MANIFEST_VERSION),
  updatedAt: UtcDateTimeSchema,
  assets: z.array(MediaManifestAssetSchema),
}).strict().superRefine((manifest, context) => {
  const ids = manifest.assets.map((asset) => asset.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", path: ["assets"], message: "شناسه رسانه‌ها باید یکتا باشد." });
  }

  const paths = manifest.assets.flatMap((asset) => [asset.path, ...asset.variants.map((variant) => variant.path)]);
  if (new Set(paths).size !== paths.length) {
    context.addIssue({ code: "custom", path: ["assets"], message: "تمام مسیرهای manifest باید یکتا باشند." });
  }

  const checksums = manifest.assets.flatMap((asset) => [
    asset.checksumSha256,
    ...asset.variants.map((variant) => variant.checksumSha256),
  ]);
  if (new Set(checksums).size !== checksums.length) {
    context.addIssue({
      code: "custom",
      path: ["assets"],
      message: "checksum تکراری باید پیش از ثبت به یک asset/variant واحد تبدیل شود.",
    });
  }
});

type DimensionedMedia = {
  mimeType: string;
  width?: number;
  height?: number;
};

type PathedMedia = DimensionedMedia & { path: string };

function validateDimensions(value: DimensionedMedia, context: z.RefinementCtx) {
  const needsDimensions = value.mimeType.startsWith("image/") || value.mimeType.startsWith("video/");
  if (needsDimensions && (!value.width || !value.height)) {
    context.addIssue({
      code: "custom",
      path: ["width"],
      message: "رسانه تصویری یا ویدیویی باید width و height مثبت داشته باشد.",
    });
  }

  if (!needsDimensions && (value.width !== undefined || value.height !== undefined)) {
    context.addIssue({
      code: "custom",
      path: ["width"],
      message: "ابعاد فقط برای رسانه تصویری یا ویدیویی ثبت می‌شود.",
    });
  }
}

function validateMimeAndExtension(value: PathedMedia, context: z.RefinementCtx) {
  const extension = value.path.slice(value.path.lastIndexOf(".") + 1).toLowerCase();
  const allowedExtensions = mimeExtensionMap[value.mimeType];
  if (!allowedExtensions || !allowedExtensions.includes(extension)) {
    context.addIssue({
      code: "custom",
      path: ["mimeType"],
      message: "MIME type با پسوند مسیر سازگار یا در allowlist رسانه نیست.",
    });
  }
}

export type MediaManifestAsset = z.infer<typeof MediaManifestAssetSchema>;
export type MediaManifest = z.infer<typeof MediaManifestSchema>;
