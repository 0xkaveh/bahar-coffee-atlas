import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  canServeMediaPreview,
  findNonPublicPreviewFile,
  isLoopbackHost,
} from "../app/domain/media/preview-policy.ts";

const pendingAsset = {
  id: "media:illustration:pending",
  path: "/media/education/pending.webp",
  mimeType: "image/webp",
  lifecycle: { status: "in_review" },
  rightsStatus: "pending",
  review: { status: "required" },
  variants: [
    { path: "/media/education/pending-640.webp", mimeType: "image/webp" },
  ],
};

const publishedAsset = {
  id: "media:illustration:published",
  path: "/media/education/published.webp",
  mimeType: "image/webp",
  lifecycle: { status: "published" },
  rightsStatus: "approved",
  review: { status: "approved" },
  variants: [],
};

const manifest = { assets: [pendingAsset, publishedAsset] };

test("preview policy only accepts exact loopback hostnames", () => {
  for (const host of ["localhost", "LOCALHOST.", "127.0.0.1", "::1", "[::1]"]) {
    assert.equal(isLoopbackHost(host), true, host);
  }

  for (const host of ["0.0.0.0", "127.0.0.2", "localhost.example.com", "evil-localhost", "192.168.1.10"]) {
    assert.equal(isLoopbackHost(host), false, host);
  }
});

test("preview requires development, explicit opt-in, and loopback URL plus Host header", () => {
  const allowed = {
    nodeEnv: "development",
    previewEnabled: "1",
    requestUrl: "http://127.0.0.1:3000/api/media-preview/education/pending.webp",
    hostHeader: "127.0.0.1:3000",
  };

  assert.equal(canServeMediaPreview(allowed), true);
  assert.equal(canServeMediaPreview({ ...allowed, nodeEnv: "production" }), false);
  assert.equal(canServeMediaPreview({ ...allowed, nodeEnv: "test" }), false);
  assert.equal(canServeMediaPreview({ ...allowed, previewEnabled: "true" }), false);
  assert.equal(canServeMediaPreview({ ...allowed, previewEnabled: undefined }), false);
  assert.equal(canServeMediaPreview({ ...allowed, requestUrl: "http://0.0.0.0:3000/api/media-preview/x" }), false);
  assert.equal(canServeMediaPreview({ ...allowed, hostHeader: "attacker.example:3000" }), false);
  assert.equal(canServeMediaPreview({ ...allowed, hostHeader: null }), false);
});

test("preview allowlist contains only exact non-public manifest paths", () => {
  assert.deepEqual(
    findNonPublicPreviewFile(manifest, "/media/education/pending.webp"),
    { path: "/media/education/pending.webp", mimeType: "image/webp", assetId: pendingAsset.id },
  );
  assert.deepEqual(
    findNonPublicPreviewFile(manifest, "/media/education/pending-640.webp"),
    { path: "/media/education/pending-640.webp", mimeType: "image/webp", assetId: pendingAsset.id },
  );

  assert.equal(findNonPublicPreviewFile(manifest, "/media/education/published.webp"), undefined);
  assert.equal(findNonPublicPreviewFile(manifest, "/media/education/unlisted.webp"), undefined);
  assert.equal(findNonPublicPreviewFile(manifest, "/media/education/pending.webp/extra"), undefined);
  assert.equal(findNonPublicPreviewFile(manifest, "/media/education/PENDING.webp"), undefined);
});

test("glossary responsive sources use manifest-resolved variant paths", async () => {
  const pageSource = await readFile(new URL("../app/glossary/page.tsx", import.meta.url), "utf8");

  assert.match(pageSource, /srcSet=\{heroMobile\.path\}/);
  assert.match(pageSource, /srcSet=\{heroTablet\.path\}/);
  assert.doesNotMatch(pageSource, /srcSet=["']\/media\/education\//);
});
