import assert from "node:assert/strict";
import test from "node:test";

import {
  buildGlossarySearchText,
  filterGlossaryByTaxonomy,
  normalizeGlossaryText,
  searchGlossary,
} from "../app/lib/glossary-search.ts";
import { isGlossaryTermPublic, PREVIEW_GLOSSARY_ENTRIES } from "../app/glossary/glossary-preview-policy.ts";

function term({
  id,
  title,
  english,
  definition,
  aliases = [],
  taxonomyNodeIds = ["tax:knowledge_domain:brewing"],
}) {
  return {
    id,
    slug: { canonical: id.replaceAll(":", "-"), aliases },
    title: { "fa-IR": title, en: english },
    termNameEn: english,
    oneLineDefinition: { "fa-IR": definition },
    taxonomyNodeIds,
  };
}

const entries = [
  term({
    id: "cnt:coffee-dose",
    title: "دوز قهوه",
    english: "Coffee Dose",
    definition: "جرم قهوه خشک برای یک دم‌آوری.",
    aliases: ["dose"],
    taxonomyNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:v60"],
  }),
  term({
    id: "cnt:brew-ratio",
    title: "نسبت دم‌آوری",
    english: "Brew Ratio",
    definition: "نسبت آب به دوز قهوه، مانند ۱ به ۱۶.",
    aliases: ["coffee-dose"],
  }),
  term({
    id: "cnt:body",
    title: "بادی",
    english: "Body",
    definition: "برداشت از پُری و قوام نوشیدنی در دهان.",
    taxonomyNodeIds: ["tax:knowledge_domain:sensory-evaluation"],
  }),
  term({
    id: "cnt:definition-only",
    title: "غلظت نوشیدنی",
    english: "Beverage Strength",
    definition: "در این تعریف، دوز فقط یک متغیر است.",
  }),
];

test("normalizes Arabic Persian variants, diacritics, spacing, digits, and English case", () => {
  assert.equal(
    normalizeGlossaryText("  قَهْوِه\u200cی كافِی ۱۲٣ Coffee  "),
    "قهوه کافی 123 coffee",
  );
});

test("builds normalized searchable text from all relevant fields", () => {
  const text = buildGlossarySearchText(entries[0]);
  assert.match(text, /دوز قهوه/);
  assert.match(text, /coffee dose/);
  assert.match(text, /dose/);
  assert.match(text, /جرم قهوه خشک/);
});

test("ranks exact title, alias, English, and definition matches deterministically", () => {
  assert.equal(searchGlossary(entries, "دوز قهوه")[0].term.id, "cnt:coffee-dose");

  const ranked = searchGlossary(entries, "coffee-dose");
  assert.deepEqual(
    ranked.map(({ term: result, matchedField }) => [result.id, matchedField]),
    [
      ["cnt:brew-ratio", "alias"],
      ["cnt:coffee-dose", "alias"],
    ],
  );

  assert.equal(searchGlossary(entries, "BREW RATIO")[0].matchedField, "english");
  assert.equal(searchGlossary(entries, "متغیر")[0].matchedField, "definition");
});

test("treats Persian and Arabic characters and digits as equivalent in queries", () => {
  assert.equal(searchGlossary(entries, "دوز قهوه")[0].term.id, "cnt:coffee-dose");
  assert.equal(searchGlossary(entries, "نسبت دم آوري")[0].term.id, "cnt:brew-ratio");
  assert.equal(searchGlossary(entries, "١ به ١٦")[0].term.id, "cnt:brew-ratio");
});

test("treats common Persian ezafe spellings as equivalent", () => {
  const grind = term({
    id: "cnt:grind-size",
    title: "اندازه آسیاب",
    english: "Grind Size",
    definition: "اندازه ذرات قهوه پس از آسیاب.",
  });
  assert.equal(searchGlossary([grind], "اندازه‌ی آسیاب")[0].term.id, grind.id);
  assert.equal(searchGlossary([grind], "اندازه ي آسیاب")[0].term.id, grind.id);
});

test("preview policy exposes exactly five safe terms and gates public visibility", () => {
  assert.deepEqual(
    PREVIEW_GLOSSARY_ENTRIES.map((entry) => entry.slug).sort(),
    ["brew-ratio", "coffee-dose", "extraction-yield", "grind-size", "total-dissolved-solids"],
  );
  assert.equal(isGlossaryTermPublic({ review: { status: "required" }, lifecycle: { status: "in_review" } }), false);
  assert.equal(isGlossaryTermPublic({ review: { status: "approved" }, lifecycle: { status: "published" } }), true);
});

test("returns all terms in stable Persian-title order for an empty query", () => {
  const first = searchGlossary(entries, "   \u200c ").map(({ term: result }) => result.id);
  const second = searchGlossary([...entries].reverse(), "").map(({ term: result }) => result.id);
  assert.deepEqual(first, second);
  assert.equal(first.length, entries.length);
});

test("filters taxonomy using any and all semantics without mutating input", () => {
  const originalIds = entries.map((entry) => entry.id);
  assert.deepEqual(
    filterGlossaryByTaxonomy(entries, ["tax:brew_method:v60"]).map((entry) => entry.id),
    ["cnt:coffee-dose"],
  );
  assert.deepEqual(
    filterGlossaryByTaxonomy(
      entries,
      ["tax:knowledge_domain:brewing", "tax:brew_method:v60"],
      "all",
    ).map((entry) => entry.id),
    ["cnt:coffee-dose"],
  );
  assert.deepEqual(entries.map((entry) => entry.id), originalIds);
});

test("applies taxonomy filtering together with search", () => {
  const results = searchGlossary(entries, "دوز", {
    taxonomyNodeIds: ["tax:brew_method:v60"],
  });
  assert.deepEqual(results.map(({ term: result }) => result.id), ["cnt:coffee-dose"]);
});
