import meanings from "../data/vocabulary-vi.json";

type MeaningEntry = {
  headword: string;
  meaning: string;
  partOfSpeech?: string;
};

const dictionary = meanings as Record<string, MeaningEntry | null>;

export function vocabularyMeaning(term: string) {
  return dictionary[term];
}

const HANGUL_BASE = 0xAC00;
const HANGUL_LAST = 0xD7A3;
const BIEUP_FINAL = 17;

function withBieupBatchim(syllable: string) {
  const code = syllable.codePointAt(0);
  if (code === undefined || code < HANGUL_BASE || code > HANGUL_LAST) return syllable;
  const final = (code - HANGUL_BASE) % 28;
  if (final !== 0) return syllable;
  return String.fromCodePoint(code + BIEUP_FINAL);
}

export function isPlausibleVocabularyMatch(term: string, headword: string) {
  const lemma = headword.replace(/[\s^·]/g, "");
  if (!lemma || headword.trim().startsWith("-")) return false;
  if (term === lemma) return true;

  const stem = lemma.endsWith("다") ? lemma.slice(0, -1) : lemma;
  if (stem.length < 1) return false;
  if (lemma === `${term}다` && term.length < 3) return false;
  if (term.startsWith(stem)) return true;
  const bieupStem = stem.slice(0, -1) + withBieupBatchim(stem.slice(-1));
  if (bieupStem !== stem && term.startsWith(bieupStem)) return true;
  if (stem.endsWith("하") && term.startsWith(stem.slice(0, -1))) return true;
  return false;
}

export function keepVocabularyWithMeanings<T extends { term: string }>(
  items: T[],
  lookup: (term: string) => MeaningEntry | null | undefined = vocabularyMeaning,
) {
  return items.flatMap((item) => {
    const entry = lookup(item.term);
    const meaning = entry?.meaning.trim();
    if (!entry || !meaning || !isPlausibleVocabularyMatch(item.term, entry.headword)) return [];
    return [{ ...item, meaning, partOfSpeech: entry.partOfSpeech }];
  });
}
