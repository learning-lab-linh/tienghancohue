import { getVocabularyLookup } from "@/lib/content/dictionaries";
import "server-only";

import { unstable_cache } from "next/cache";
import { loadExamTextRecords } from "../../statistics/statistics-data";
import { buildGrammarStatistics, buildVocabularyStatistics, grammarPatterns } from "../../statistics/statistics";
import { keepVocabularyWithMeanings } from "../../statistics/vocabulary-meanings";
import {
  buildFlashcardDeck,
  buildGrammarFlashcardDeck,
  shuffleFlashcards,
  type FlashcardKind,
  type GrammarFlashcard,
  type VocabularyFlashcard,
} from "./flashcard-data";

const loadCachedExamTextRecords = unstable_cache(
  loadExamTextRecords,
  ["exam-text-records"],
  { revalidate: 86_400, tags: ["derived-exams"] },
);

const loadVocabularyFlashcards = unstable_cache(
  async (): Promise<VocabularyFlashcard[]> => {
    const records = await loadCachedExamTextRecords();
    return shuffleFlashcards(buildFlashcardDeck(
      keepVocabularyWithMeanings(buildVocabularyStatistics(records), await getVocabularyLookup()),
    ));
  },
  ["flashcards-vocabulary-v3"],
  { revalidate: 86_400, tags: ["derived-vocabulary"] },
);

const loadGrammarFlashcards = unstable_cache(
  async (): Promise<GrammarFlashcard[]> => {
    const records = await loadCachedExamTextRecords();
    return shuffleFlashcards(buildGrammarFlashcardDeck(
      buildGrammarStatistics(records),
      { patterns: grammarPatterns },
    ));
  },
  ["flashcards-grammar-v3"],
  { revalidate: 86_400, tags: ["derived-exams"] },
);

export async function loadFlashcards(kind: FlashcardKind) {
  return kind === "grammar" ? loadGrammarFlashcards() : loadVocabularyFlashcards();
}
