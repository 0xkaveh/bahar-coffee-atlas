import { readFile, realpath } from "node:fs/promises";
import path from "node:path";

import { mediaManifest } from "../../../data/media";
import {
  canServeMediaPreview,
  findNonPublicPreviewFile,
} from "../../../domain/media/preview-policy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ segments: string[] }> };

function unavailable() {
  return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex, nofollow" } });
}

export async function GET(request: Request, { params }: RouteContext) {
  if (!canServeMediaPreview({
    nodeEnv: process.env.NODE_ENV,
    previewEnabled: process.env.MEDIA_PREVIEW_ENABLED,
    requestUrl: request.url,
    hostHeader: request.headers.get("host"),
  })) return unavailable();

  const { segments } = await params;
  if (!segments.length || segments.some((segment) => !/^[a-z0-9][a-z0-9_.-]*$/.test(segment) || segment.includes(".."))) {
    return unavailable();
  }

  const requestedManifestPath = `/media/${segments.join("/")}`;
  const previewFile = findNonPublicPreviewFile(mediaManifest, requestedManifestPath);
  if (!previewFile) return unavailable();

  try {
    const previewRoot = await realpath(path.join(process.cwd(), "preview-assets", "media"));
    const requestedPath = path.resolve(previewRoot, ...previewFile.path.slice("/media/".length).split("/"));
    const actualPath = await realpath(requestedPath);
    const relative = path.relative(previewRoot, actualPath);
    if (relative.startsWith("..") || path.isAbsolute(relative)) return unavailable();

    const bytes = await readFile(actualPath);
    return new Response(bytes, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": previewFile.mimeType,
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return unavailable();
  }
}
