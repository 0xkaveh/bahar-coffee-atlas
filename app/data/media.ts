import { MediaManifestSchema } from "../domain/media/schema";
import mediaManifestJson from "./media-manifest.json";

export const mediaManifest = MediaManifestSchema.parse(mediaManifestJson);

function isPublicAsset(asset: (typeof mediaManifest.assets)[number]) {
  return asset.lifecycle.status === "published" && asset.rightsStatus === "approved" && asset.review.status === "approved";
}

function previewUrl(mediaPath: string) {
  return mediaPath.replace(/^\/media\//, "/api/media-preview/");
}

export function getMediaAssetById(id: string) {
  const asset = mediaManifest.assets.find((candidate) => candidate.id === id);
  if (!asset) return undefined;
  if (isPublicAsset(asset)) return asset;
  if (process.env.MEDIA_PREVIEW_ENABLED !== "1") return undefined;
  return {
    ...asset,
    path: previewUrl(asset.path),
    variants: asset.variants.map((variant) => ({ ...variant, path: previewUrl(variant.path) })),
  };
}

const glossaryMediaIds: Readonly<Record<string, string>> = {
  "cnt:glossary_term:brew-ratio": "media:illustration:dose-ratio",
  "cnt:glossary_term:grind-size": "media:illustration:grind-sizes",
};

export function getGlossaryMedia(termId: string) {
  const mediaId = glossaryMediaIds[termId];
  return mediaId ? getMediaAssetById(mediaId) : undefined;
}
