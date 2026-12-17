"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { AntonymPair, GrammarSynonymGroup } from "@/app/study/games/vocabulary-game-data";
import type { GrammarPattern } from "@/app/study/grammar-games/grammar-game-data";
import type { HanjaGameWord } from "@/app/study/hanja/hanja-data";

export type GameContent = { antonymPairs: AntonymPair[]; grammarSynonymGroups: GrammarSynonymGroup[]; grammarPatterns: GrammarPattern[]; hanjaGameWords: HanjaGameWord[] };
const Context = createContext<GameContent | null>(null);
export function GameContentProvider({ content, children }: { content: GameContent; children: ReactNode }) {
  return <Context.Provider value={content}>{children}</Context.Provider>;
}
export function useGameContent() {
  const content = useContext(Context);
  if (!content) throw new Error("Missing game content provider");
  return content;
}
