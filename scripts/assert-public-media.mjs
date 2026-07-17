#!/usr/bin/env node

import { access, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

if (process.env.MEDIA_PREVIEW_ENABLED === "1") {
  console.error("Public build blocked: MEDIA_PREVIEW_ENABLED must not be enabled.");
  process.exitCode = 1;
} else {
  const workspaceRoot = process.cwd();
  const manifest = JSON.parse(await readFile(path.join(workspaceRoot, "app", "data", "media-manifest.json"), "utf8"));
  const blockedPaths = manifest.assets
    .filter((asset) => asset.lifecycle.status !== "published" || asset.rightsStatus !== "approved" || asset.review.status !== "approved")
    .flatMap((asset) => [asset.path, ...(asset.variants ?? []).map((variant) => variant.path)]);

  const leaked = [];
  for (const mediaPath of blockedPaths) {
    const publicPath = path.join(workspaceRoot, "public", mediaPath.replace(/^\//, ""));
    try {
      await access(publicPath);
      leaked.push(mediaPath);
    } catch {
      // Expected: pending/rejected/expired files do not exist in public.
    }
  }

  if (leaked.length > 0) {
    console.error(`Public build blocked: non-public media leaked into public: ${leaked.join(", ")}`);
    process.exitCode = 1;
  } else {
    console.log(`Public media gate passed (${blockedPaths.length} non-public paths excluded).`);
  }
}
