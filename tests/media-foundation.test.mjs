import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";

import {
  LocalMediaPathSchema,
  MediaManifestAssetSchema,
  MediaManifestSchema,
} from "../app/domain/media/schema.ts";
import { validateMediaManifest } from "../app/domain/media/validate.ts";

const bytes = Buffer.from("atlas-media-fixture");
const checksum = createHash("sha256").update(bytes).digest("hex");

function makeAsset(overrides = {}) {
  return {
    id: "media:photo:v60-foundation",
    entityType: "media_asset",
    schemaVersion: 1,
    revisionNumber: 1,
    provenance: {
      origin: "manual",
      sourceSystem: "media-foundation-test",
      createdByActorId: "actor:media-editor",
      createdAt: "2026-07-17T16:00:00.000Z",
      updatedByActorId: "actor:media-editor",
      updatedAt: "2026-07-17T16:00:00.000Z",
    },
    kind: "photo",
    role: "hero",
    path: "/media/brew/v60-foundation.png",
    alt: {
      "fa-IR": "نمای نزدیک از ابزار دم‌آوری وی شصت روی میز",
      en: "Close view of a V60 brewer on a table",
    },
    rightsStatus: "pending",
    rightsOwner: "Bahar Coffee",
    license: {
      code: "all_rights_reserved",
      label: "تمام حقوق برای قهوه بحار محفوظ است",
    },
    rightsEvidence: {
      basis: "owned",
      proofRef: "rights-register:test-fixture",
      allowedUses: ["editorial"],
      territory: "worldwide-web",
      consentRefs: [],
    },
    source: {
      type: "owned",
      locator: "bahar-media-library:v60-foundation",
      credit: { "fa-IR": "قهوه بحار", en: "Bahar Coffee" },
    },
    mimeType: "image/png",
    width: 1200,
    height: 800,
    checksumSha256: checksum,
    byteSize: bytes.length,
    lifecycle: {
      status: "in_review",
      ownerActorId: "actor:media-editor",
      nextReviewAt: "2026-10-17T16:00:00.000Z",
    },
    review: { status: "required" },
    variants: [],
    ...overrides,
  };
}

function makeManifest(asset = makeAsset()) {
  return {
    manifestVersion: 1,
    updatedAt: "2026-07-17T16:00:00.000Z",
    assets: [asset],
  };
}

test("media foundation accepts a fully auditable in-review asset", () => {
  const parsed = MediaManifestSchema.safeParse(makeManifest());
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.assets[0].alt["fa-IR"].includes("وی شصت"), true);
});

test("local paths reject URLs, traversal, backslashes, queries, and encoded traversal", () => {
  const unsafePaths = [
    "https://example.test/media/a.png",
    "/media/../secret.png",
    "/media\\secret.png",
    "/media/a.png?token=secret",
    "/media/a.png#crop",
    "/media/%2e%2e/secret.png",
    "/images/a.png",
  ];

  for (const unsafePath of unsafePaths) {
    assert.equal(LocalMediaPathSchema.safeParse(unsafePath).success, false, unsafePath);
  }
  assert.equal(LocalMediaPathSchema.safeParse("/media/brew/v60-step-01.webp").success, true);
});

test("visual media requires positive dimensions and audio forbids dimensions", () => {
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ width: undefined })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ height: 0 })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({
    kind: "audio",
    path: "/media/audio/grind.mp3",
    mimeType: "audio/mpeg",
  })).success, false);

  const audio = makeAsset({
    kind: "audio",
    role: "inline",
    path: "/media/audio/grind.mp3",
    mimeType: "audio/mpeg",
    width: undefined,
    height: undefined,
  });
  assert.equal(MediaManifestAssetSchema.safeParse(audio).success, true);
});

test("checksum must be lowercase SHA-256 and MIME must match an allowlisted extension", () => {
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ checksumSha256: "abc" })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ checksumSha256: "A".repeat(64) })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ mimeType: "image/jpeg" })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ mimeType: "application/octet-stream" })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({
    kind: "video",
    path: "/media/brew/v60-foundation.png",
    mimeType: "image/png",
  })).success, false);
});

test("published media is blocked until both rights and review are approved", () => {
  const publishedLifecycle = {
    status: "published",
    ownerActorId: "actor:media-editor",
    publishedAt: "2026-07-17T17:00:00.000Z",
  };

  const pendingRights = MediaManifestAssetSchema.safeParse(makeAsset({ lifecycle: publishedLifecycle }));
  assert.equal(pendingRights.success, false);
  assert.match(pendingRights.error.issues.map(({ message }) => message).join(" "), /حق استفاده|بازبینی/);

  const rightsOnly = MediaManifestAssetSchema.safeParse(makeAsset({
    lifecycle: publishedLifecycle,
    rightsStatus: "approved",
  }));
  assert.equal(rightsOnly.success, false);
  assert.match(rightsOnly.error.issues.map(({ message }) => message).join(" "), /بازبینی/);

  const approved = MediaManifestAssetSchema.safeParse(makeAsset({
    lifecycle: publishedLifecycle,
    rightsStatus: "approved",
    rightsEvidence: {
      basis: "owned",
      proofRef: "rights-register:test-fixture",
      allowedUses: ["editorial"],
      territory: "worldwide-web",
      consentRefs: [],
      approvedByActorId: "actor:rights-reviewer",
      approvedAt: "2026-07-17T16:20:00.000Z",
    },
    review: {
      status: "approved",
      reviewerActorId: "actor:media-reviewer",
      reviewedAt: "2026-07-17T16:30:00.000Z",
    },
  }));
  assert.equal(approved.success, true);
});

test("rights approval requires auditable evidence and review changes require a recorded decision", () => {
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ rightsStatus: "approved" })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({
    review: { status: "changes_requested", notes: "نمونه آسیاب نیاز به اصلاح دارد." },
  })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({
    review: {
      status: "changes_requested",
      reviewerActorId: "actor:media-reviewer",
      reviewedAt: "2026-07-17T16:30:00.000Z",
      notes: "نمونه آسیاب نیاز به اصلاح دارد.",
    },
  })).success, true);
});

test("placement byte budgets reject oversized primary files and variants", () => {
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({ byteSize: 181 * 1024 })).success, false);
  assert.equal(MediaManifestAssetSchema.safeParse(makeAsset({
    role: "card",
    variants: [{
      key: "oversized",
      path: "/media/brew/oversized.webp",
      mimeType: "image/webp",
      width: 640,
      height: 480,
      checksumSha256: "5".repeat(64),
      byteSize: 81 * 1024,
    }],
  })).success, false);
});

test("manifest rejects duplicate IDs, paths, checksums, and variant keys", () => {
  const duplicateId = makeManifest();
  duplicateId.assets.push(makeAsset({ path: "/media/brew/other.png", checksumSha256: "1".repeat(64) }));
  assert.equal(MediaManifestSchema.safeParse(duplicateId).success, false);

  const duplicateVariant = makeAsset({
    variants: [
      { key: "card", path: "/media/brew/card.png", mimeType: "image/png", width: 600, height: 400, checksumSha256: "2".repeat(64), byteSize: 1024 },
      { key: "card", path: "/media/brew/card-2.png", mimeType: "image/png", width: 600, height: 400, checksumSha256: "3".repeat(64), byteSize: 1024 },
    ],
  });
  assert.equal(MediaManifestAssetSchema.safeParse(duplicateVariant).success, false);

  const duplicateChecksum = makeManifest(makeAsset({
    variants: [
      { key: "card", path: "/media/brew/card.png", mimeType: "image/png", width: 600, height: 400, checksumSha256: checksum, byteSize: bytes.length },
    ],
  }));
  assert.equal(MediaManifestSchema.safeParse(duplicateChecksum).success, false);
});

test("filesystem validation verifies file existence and SHA-256", async (t) => {
  const fixtureRoot = await mkdtemp(path.join(tmpdir(), "bahar-media-"));
  t.after(() => rm(fixtureRoot, { recursive: true, force: true }));

  const publicRoot = path.join(fixtureRoot, "public");
  const previewRoot = path.join(fixtureRoot, "preview-assets");
  const mediaDirectory = path.join(previewRoot, "media", "brew");
  await mkdir(mediaDirectory, { recursive: true });
  await writeFile(path.join(mediaDirectory, "v60-foundation.png"), bytes);

  await mkdir(publicRoot, { recursive: true });
  const valid = await validateMediaManifest(makeManifest(), { publicRoot, previewRoot });
  assert.equal(valid.success, true);

  const wrongChecksum = await validateMediaManifest(
    makeManifest(makeAsset({ checksumSha256: "4".repeat(64) })),
    { publicRoot, previewRoot },
  );
  assert.equal(wrongChecksum.success, false);
  assert.match(wrongChecksum.issues.map(({ message }) => message).join(" "), /checksum/);

  const missing = await validateMediaManifest(
    makeManifest(makeAsset({ path: "/media/brew/missing.png" })),
    { publicRoot, previewRoot },
  );
  assert.equal(missing.success, false);
  assert.match(missing.issues.map(({ message }) => message).join(" "), /پیدا نشد/);
});
