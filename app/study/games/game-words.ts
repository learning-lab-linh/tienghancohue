import { getVocabularyLookup } from "@/lib/content/dictionaries";
import { loadExamTextRecords } from "../../statistics/statistics-data";
import { buildVocabularyStatistics } from "../../statistics/statistics";
import { keepVocabularyWithMeanings } from "../../statistics/vocabulary-meanings";

export async function loadGameWords() {
  const records = await loadExamTextRecords();
  return keepVocabularyWithMeanings(buildVocabularyStatistics(records), await getVocabularyLookup())
    .filter((item): item is typeof item & { meaning: string } => Boolean(item.meaning))
    .map(({ term, meaning }) => ({ term, meaning }));
}
