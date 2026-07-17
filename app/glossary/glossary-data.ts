import {
  foundationCitationSources,
  foundationGlossaryTerms,
  foundationTaxonomyNodes,
} from "../data/content-foundation";
import { isGlossaryTermPublic, PREVIEW_GLOSSARY_ENTRIES } from "./glossary-preview-policy";

const PREVIEW_TERM_IDS = new Set<string>(PREVIEW_GLOSSARY_ENTRIES.map((entry) => entry.id));

export { isGlossaryTermPublic, PREVIEW_GLOSSARY_ENTRIES };

export const previewGlossaryTerms = foundationGlossaryTerms.filter((term) => PREVIEW_TERM_IDS.has(term.id));

export const glossaryTopics = [
  {
    id: "brewing",
    label: "دم‌آوری",
    taxonomyNodeIds: ["tax:knowledge_domain:brewing", "tax:brew_method:pour-over", "tax:brew_method:v60"],
  },
  {
    id: "measurement",
    label: "اندازه‌گیری و تحلیل",
    termIds: ["cnt:glossary_term:extraction-yield", "cnt:glossary_term:tds"],
  },
] as const;

export function getGlossaryTermBySlug(slug: string) {
  return previewGlossaryTerms.find((term) => term.slug.canonical === slug);
}

export function getGlossaryTermById(id: string) {
  return previewGlossaryTerms.find((term) => term.id === id);
}

export function getTaxonomyNodeById(id: string) {
  return foundationTaxonomyNodes.find((node) => node.id === id);
}

export function getCitationSourceById(id: string) {
  return foundationCitationSources.find((source) => source.id === id);
}

export function getPreviewCategory(termId: string) {
  return glossaryTopics.find((topic) => "termIds" in topic && topic.termIds.some((id) => id === termId))?.label ?? "پارامترهای دم‌آوری";
}

export function getPreviewTopicTermIds(topicId: string): string[] {
  const topic = glossaryTopics.find((item) => item.id === topicId);
  if (!topic) return [];
  if ("termIds" in topic) return [...topic.termIds];
  return previewGlossaryTerms
    .filter((term) => topic.taxonomyNodeIds.some((taxonomyId) => term.taxonomyNodeIds.includes(taxonomyId)))
    .map((term) => term.id);
}

export function getReviewStatusLabel(term: (typeof foundationGlossaryTerms)[number]) {
  if (term.review.status === "approved" && term.lifecycle.status === "published") return "بازبینی تخصصی شده";
  if (term.review.status === "changes_requested") return "نیازمند اصلاح تخصصی";
  return "در انتظار بازبینی تخصصی";
}
