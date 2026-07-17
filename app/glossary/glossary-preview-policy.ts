export const PREVIEW_GLOSSARY_ENTRIES = [
  { id: "cnt:glossary_term:coffee-dose", slug: "coffee-dose" },
  { id: "cnt:glossary_term:brew-ratio", slug: "brew-ratio" },
  { id: "cnt:glossary_term:grind-size", slug: "grind-size" },
  { id: "cnt:glossary_term:extraction-yield", slug: "extraction-yield" },
  { id: "cnt:glossary_term:tds", slug: "total-dissolved-solids" },
] as const;

export function isGlossaryTermPublic(term: {
  review: { status: "required" | "changes_requested" | "approved" };
  lifecycle: { status: string };
}) {
  return term.review.status === "approved" && term.lifecycle.status === "published";
}
