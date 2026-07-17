import type { GlossaryTerm } from "../domain/content/schema";

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/gu;
const FORMAT_SPACING = /[\u200B-\u200D\u2060\uFEFF]/gu;
const WHITESPACE = /\s+/gu;

const DIGIT_MAP: Readonly<Record<string, string>> = {
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

export type GlossarySearchTerm = Pick<
  GlossaryTerm,
  "id" | "slug" | "title" | "termNameEn" | "oneLineDefinition" | "taxonomyNodeIds"
>;

export type GlossarySearchMatch =
  | "title"
  | "alias"
  | "english"
  | "definition"
  | "all";

export interface GlossarySearchResult<T extends GlossarySearchTerm = GlossarySearchTerm> {
  term: T;
  matchedField: GlossarySearchMatch;
  score: number;
}

export interface GlossarySearchOptions {
  taxonomyNodeIds?: readonly string[];
  taxonomyMode?: "any" | "all";
}

/**
 * Produces one comparison form for Persian and English input without doing
 * linguistic stemming. The output remains readable and is safe to display in
 * diagnostics, but should not replace the original editorial text.
 */
export function normalizeGlossaryText(value: string): string {
  return value
    .normalize("NFKC")
    .replace(ARABIC_DIACRITICS, "")
    .replace(/ـ/gu, "")
    .replace(/[يى]/gu, "ی")
    .replace(/ك/gu, "ک")
    .replace(/[۰-۹٠-٩]/gu, (digit) => DIGIT_MAP[digit] ?? digit)
    .replace(FORMAT_SPACING, " ")
    .replace(WHITESPACE, " ")
    .replace(/ه\s+ی(?=\s)/gu, "ه")
    .trim()
    .toLocaleLowerCase("en-US");
}

function uniqueNormalized(values: readonly (string | undefined)[]): string[] {
  return [...new Set(values.map((value) => normalizeGlossaryText(value ?? "")).filter(Boolean))];
}

export function getGlossarySearchFields(term: GlossarySearchTerm) {
  return {
    title: normalizeGlossaryText(term.title["fa-IR"]),
    aliases: uniqueNormalized([term.slug.canonical, ...term.slug.aliases]),
    english: uniqueNormalized([term.termNameEn, term.title.en]),
    definitions: uniqueNormalized([
      term.oneLineDefinition["fa-IR"],
      term.oneLineDefinition.en,
    ]),
  };
}

export function buildGlossarySearchText(term: GlossarySearchTerm): string {
  const fields = getGlossarySearchFields(term);
  return uniqueNormalized([
    fields.title,
    ...fields.aliases,
    ...fields.english,
    ...fields.definitions,
  ]).join(" ");
}

export function filterGlossaryByTaxonomy<T extends GlossarySearchTerm>(
  terms: readonly T[],
  taxonomyNodeIds: readonly string[] = [],
  mode: "any" | "all" = "any",
): T[] {
  const filters = [...new Set(taxonomyNodeIds.filter(Boolean))];
  if (filters.length === 0) return [...terms];

  return terms.filter((term) => mode === "all"
    ? filters.every((id) => term.taxonomyNodeIds.includes(id))
    : filters.some((id) => term.taxonomyNodeIds.includes(id)));
}

function includesQuery(values: readonly string[], query: string): boolean {
  return values.some((value) => value.includes(query));
}

function rankTerm(term: GlossarySearchTerm, query: string): Omit<GlossarySearchResult, "term"> | null {
  const fields = getGlossarySearchFields(term);

  if (fields.title === query) return { matchedField: "title", score: 800 };
  if (fields.aliases.includes(query)) return { matchedField: "alias", score: 700 };
  if (fields.english.includes(query)) return { matchedField: "english", score: 600 };
  if (fields.title.includes(query)) return { matchedField: "title", score: 500 };
  if (includesQuery(fields.aliases, query)) return { matchedField: "alias", score: 400 };
  if (includesQuery(fields.english, query)) return { matchedField: "english", score: 300 };
  if (includesQuery(fields.definitions, query)) return { matchedField: "definition", score: 200 };
  return null;
}

export function searchGlossary<T extends GlossarySearchTerm>(
  terms: readonly T[],
  query: string,
  options: GlossarySearchOptions = {},
): GlossarySearchResult<T>[] {
  const filtered = filterGlossaryByTaxonomy(
    terms,
    options.taxonomyNodeIds,
    options.taxonomyMode,
  );
  const normalizedQuery = normalizeGlossaryText(query);

  if (!normalizedQuery) {
    return filtered
      .map((term) => ({ term, matchedField: "all" as const, score: 0 }))
      .sort((left, right) => compareTerms(left.term, right.term));
  }

  return filtered
    .flatMap((term) => {
      const rank = rankTerm(term, normalizedQuery);
      return rank ? [{ term, ...rank }] : [];
    })
    .sort((left, right) => right.score - left.score || compareTerms(left.term, right.term));
}

function compareTerms(left: GlossarySearchTerm, right: GlossarySearchTerm): number {
  const byTitle = normalizeGlossaryText(left.title["fa-IR"])
    .localeCompare(normalizeGlossaryText(right.title["fa-IR"]), "fa");
  return byTitle || left.id.localeCompare(right.id, "en");
}
