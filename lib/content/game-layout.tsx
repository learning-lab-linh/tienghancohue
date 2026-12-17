import type { ReactNode } from "react";
import { readContent } from "./repository";
import { GameContentProvider, type GameContent } from "./game-context";
import { buildHanjaGameWords, type HanjaDictionaryEntry } from "@/app/study/hanja/hanja-data";

export default async function GameContentLayout({ children }: { children: ReactNode }) {
  const [antonymPairs, grammarSynonymGroups, grammarPatterns, hanja] = await Promise.all([
    readContent<GameContent["antonymPairs"]>("study/games/antonym-pairs"),
    readContent<GameContent["grammarSynonymGroups"]>("study/games/grammar-synonyms"),
    readContent<GameContent["grammarPatterns"]>("study/grammar-games/grammar-patterns"),
    readContent<{ entries: HanjaDictionaryEntry[] }>("hanja-2236"),
  ]);
  return <GameContentProvider content={{ antonymPairs, grammarSynonymGroups, grammarPatterns, hanjaGameWords: buildHanjaGameWords(hanja.entries, true) }}>{children}</GameContentProvider>;
}
