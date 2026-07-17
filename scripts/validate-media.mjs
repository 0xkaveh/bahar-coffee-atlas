#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { validateMediaManifest } from "../app/domain/media/validate.ts";

const manifestArgument = process.argv[2];

if (!manifestArgument) {
  console.error("Usage: node --experimental-strip-types scripts/validate-media.mjs <manifest.json>");
  process.exitCode = 2;
} else {
  const workspaceRoot = process.cwd();
  const manifestPath = path.resolve(workspaceRoot, manifestArgument);

  try {
    const input = JSON.parse(await readFile(manifestPath, "utf8"));
    const result = await validateMediaManifest(input, {
      publicRoot: path.join(workspaceRoot, "public"),
      previewRoot: path.join(workspaceRoot, "preview-assets"),
    });

    if (!result.success) {
      for (const issue of result.issues) {
        const location = [issue.assetId, issue.path].filter(Boolean).join(": ");
        console.error(`${location ? `${location}: ` : ""}${issue.message}`);
      }
      process.exitCode = 1;
    } else {
      console.log(`Media manifest is valid (${result.manifest.assets.length} assets).`);
    }
  } catch (error) {
    console.error(`Unable to validate manifest: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
