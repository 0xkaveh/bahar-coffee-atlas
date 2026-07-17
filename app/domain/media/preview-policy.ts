import type { MediaManifest, MediaManifestAsset } from "./schema.ts";

type PreviewFile = {
  path: string;
  mimeType: string;
  assetId: string;
};

type PreviewPolicyInput = {
  nodeEnv: string | undefined;
  previewEnabled: string | undefined;
  requestUrl: string;
  hostHeader: string | null;
};

export function isMediaAssetPublic(asset: MediaManifestAsset) {
  return asset.lifecycle.status === "published"
    && asset.rightsStatus === "approved"
    && asset.review.status === "approved";
}

export function isLoopbackHost(hostname: string) {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  return normalized === "localhost" || normalized === "127.0.0.1" || normalized === "::1";
}

export function canServeMediaPreview(input: PreviewPolicyInput) {
  if (input.nodeEnv !== "development" || input.previewEnabled !== "1") return false;

  try {
    const requestHostname = new URL(input.requestUrl).hostname;
    if (!isLoopbackHost(requestHostname) || !input.hostHeader) return false;

    const headerHostname = new URL(`http://${input.hostHeader}`).hostname;
    return isLoopbackHost(headerHostname);
  } catch {
    return false;
  }
}

export function findNonPublicPreviewFile(
  manifest: MediaManifest,
  requestedManifestPath: string,
): PreviewFile | undefined {
  for (const asset of manifest.assets) {
    if (isMediaAssetPublic(asset)) continue;

    if (asset.path === requestedManifestPath) {
      return { path: asset.path, mimeType: asset.mimeType, assetId: asset.id };
    }

    const variant = asset.variants.find((candidate) => candidate.path === requestedManifestPath);
    if (variant) {
      return { path: variant.path, mimeType: variant.mimeType, assetId: asset.id };
    }
  }

  return undefined;
}

