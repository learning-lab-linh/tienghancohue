export const catalogNavItems = [
  { key: "exams", label: "기출문제", href: "/" },
  { key: "study", label: "학습", href: "/study" },
  { key: "vocabulary", label: "단어장", href: "/statistics?kind=vocabulary" },
  { key: "flashcards", label: "FLASHCARD", href: "/study/flashcards" },
] as const;

export type CatalogNavKey = (typeof catalogNavItems)[number]["key"];

export const modeNavItems = [
  { key: "exam", label: "TOPIK Exam", href: "/" },
] as const;

export type CatalogMode = (typeof modeNavItems)[number]["key"];

export function getCatalogMode(active: CatalogNavKey): CatalogMode {
  void active;
  return "exam";
}

export function getCatalogHeaderHeroClass(active: CatalogNavKey, compact: boolean) {
  return [
    "catalog-header-hero",
    active === "exams" ? "is-composed" : "",
    compact ? "is-compact" : "",
  ].filter(Boolean).join(" ");
}
