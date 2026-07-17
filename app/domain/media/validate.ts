import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";

import { MediaManifestSchema, type MediaManifest } from "./schema.ts";

export type MediaValidationIssue = {
  assetId?: string;
  path?: string;
  message: string;
};

export type MediaValidationResult =
  | { success: true; manifest: MediaManifest }
  | { success: false; issues: MediaValidationIssue[] };

export async function validateMediaManifest(
  input: unknown,
  options: { publicRoot: string; previewRoot?: string; verifyFiles?: boolean },
): Promise<MediaValidationResult> {
  const parsed = MediaManifestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    };
  }

  if (options.verifyFiles === false) return { success: true, manifest: parsed.data };

  const issues: MediaValidationIssue[] = [];
  const publicRoot = await realpath(options.publicRoot);
  const previewRoot = options.previewRoot ? await realpath(options.previewRoot) : publicRoot;

  for (const asset of parsed.data.assets) {
    const files = [
      { path: asset.path, checksumSha256: asset.checksumSha256, byteSize: asset.byteSize },
      ...asset.variants.map((variant) => ({
        path: variant.path,
        checksumSha256: variant.checksumSha256,
        byteSize: variant.byteSize,
      })),
    ];

    const isPublic = asset.lifecycle.status === "published" && asset.rightsStatus === "approved" && asset.review.status === "approved";
    const assetRoot = isPublic ? publicRoot : previewRoot;

    for (const file of files) {
      const relativePath = file.path.replace(/^\//, "");
      const resolvedPath = path.resolve(assetRoot, relativePath);
      const relativeToRoot = path.relative(assetRoot, resolvedPath);

      if (relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)) {
        issues.push({ assetId: asset.id, path: file.path, message: "مسیر از public root خارج می‌شود." });
        continue;
      }

      try {
        const actualPath = await realpath(resolvedPath);
        const actualRelativeToRoot = path.relative(assetRoot, actualPath);
        if (actualRelativeToRoot.startsWith("..") || path.isAbsolute(actualRelativeToRoot)) {
          issues.push({ assetId: asset.id, path: file.path, message: "فایل رسانه از طریق symlink از public root خارج می‌شود." });
          continue;
        }

        const fileStat = await stat(actualPath);
        if (!fileStat.isFile()) {
          issues.push({ assetId: asset.id, path: file.path, message: "مسیر به فایل معمولی اشاره نمی‌کند." });
          continue;
        }
        if (fileStat.size !== file.byteSize) {
          issues.push({ assetId: asset.id, path: file.path, message: "حجم فایل با manifest یکسان نیست." });
        }

        const bytes = await readFile(actualPath);
        const checksum = createHash("sha256").update(bytes).digest("hex");
        if (checksum !== file.checksumSha256) {
          issues.push({ assetId: asset.id, path: file.path, message: "checksum فایل با manifest یکسان نیست." });
        }
      } catch (error) {
        const message = error instanceof Error && "code" in error && error.code === "ENOENT"
          ? "فایل در public root پیدا نشد."
          : `خواندن فایل ممکن نشد: ${error instanceof Error ? error.message : String(error)}`;
        issues.push({ assetId: asset.id, path: file.path, message });
      }
    }
  }

  return issues.length > 0 ? { success: false, issues } : { success: true, manifest: parsed.data };
}
