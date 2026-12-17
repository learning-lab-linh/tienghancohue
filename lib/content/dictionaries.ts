import "server-only";
import type { HanjaDictionaryEntry } from "@/app/study/hanja/hanja-data";
import { readContent } from "./repository";

type Meaning = { headword: string; meaning: string; partOfSpeech?: string };
export async function getVocabularyDictionary() {
  return readContent<Record<string, Meaning | null>>("vocabulary-vi");
}
export async function getVocabularyLookup() {
  const dictionary = await getVocabularyDictionary();
  return (term: string) => dictionary[term];
}

export async function getHanjaDictionary() {
  const dictionary = await readContent<{ entries: HanjaDictionaryEntry[] }>("hanja-2236");
  return dictionary.entries.filter(entry => !entry.suspicious);
}
