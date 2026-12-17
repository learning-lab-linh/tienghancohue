import grammarPatternsData from "./grammar-patterns.json";
import { remainingItems } from "../remembered-terms";
import {
  continueQuizRun,
  createGameSeed,
  quizAdvanceLockMs,
  quizRoundSeconds,
  remainingQuizSeconds,
  scoreQuizPick,
  startQuizRun,
  type QuizRun,
} from "../games/vocabulary-game-data";

export type GrammarPattern = {
  id: number;
  term: string;
  meaning: string;
  synonym?: string;
  tip: string;
  example: string;
};

export const grammarPatterns: readonly GrammarPattern[] = grammarPatternsData;

export {
  continueQuizRun,
  createGameSeed,
  quizAdvanceLockMs,
  quizRoundSeconds,
  remainingQuizSeconds,
  scoreQuizPick,
  startQuizRun,
  type QuizRun,
};

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function pickPool(remembered: readonly string[], grammarPatterns: readonly GrammarPattern[]) {
  return remainingItems(grammarPatterns, remembered, (pattern) => pattern.term);
}

export function buildGrammarMeaningRound(index: number, random: () => number = Math.random, remembered: readonly string[] = [], bank: readonly GrammarPattern[] = grammarPatterns) {
  const pool = pickPool(remembered, bank);
  const source = pool.length > 0 ? pool : bank;
  const current = source[index % source.length]!;
  const seen = new Set([current.meaning]);
  const distractors: string[] = [];
  for (const pattern of shuffle(bank, random)) {
    if (pattern.term === current.term || seen.has(pattern.meaning)) continue;
    seen.add(pattern.meaning);
    distractors.push(pattern.meaning);
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.term,
    promptHint: current.tip,
    answer: current.meaning,
    answerTerm: current.term,
    example: current.example,
    choices: shuffle([current.meaning, ...distractors], random),
  };
}

export function buildGrammarReverseRound(index: number, random: () => number = Math.random, remembered: readonly string[] = [], bank: readonly GrammarPattern[] = grammarPatterns) {
  const pool = pickPool(remembered, bank);
  const source = pool.length > 0 ? pool : bank;
  const current = source[index % source.length]!;
  const seen = new Set([current.term]);
  const distractors: string[] = [];
  for (const pattern of shuffle(bank, random)) {
    if (pattern.meaning === current.meaning || seen.has(pattern.term)) continue;
    seen.add(pattern.term);
    distractors.push(pattern.term);
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.meaning,
    promptHint: current.tip,
    answer: current.term,
    answerMeaning: current.meaning,
    example: current.example,
    choices: shuffle([current.term, ...distractors], random),
  };
}

export function buildGrammarExampleRound(index: number, random: () => number = Math.random, remembered: readonly string[] = [], bank: readonly GrammarPattern[] = grammarPatterns) {
  const pool = pickPool(remembered, bank);
  const source = pool.length > 0 ? pool : bank;
  const current = source[index % source.length]!;
  const seen = new Set([current.term]);
  const distractors: string[] = [];
  for (const pattern of shuffle(bank, random)) {
    if (pattern.term === current.term || seen.has(pattern.term)) continue;
    seen.add(pattern.term);
    distractors.push(pattern.term);
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.example,
    promptHint: current.meaning,
    answer: current.term,
    answerMeaning: current.meaning,
    tip: current.tip,
    choices: shuffle([current.term, ...distractors], random),
  };
}

export function buildGrammarTipRound(index: number, random: () => number = Math.random, remembered: readonly string[] = [], bank: readonly GrammarPattern[] = grammarPatterns) {
  const pool = pickPool(remembered, bank);
  const source = pool.length > 0 ? pool : bank;
  const current = source[index % source.length]!;
  const seen = new Set([current.tip]);
  const distractors: string[] = [];
  for (const pattern of shuffle(bank, random)) {
    if (pattern.term === current.term || seen.has(pattern.tip)) continue;
    seen.add(pattern.tip);
    distractors.push(pattern.tip);
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.term,
    promptHint: current.meaning,
    answer: current.tip,
    answerMeaning: current.meaning,
    example: current.example,
    choices: shuffle([current.tip, ...distractors], random),
  };
}

export function buildGrammarMatchRound(limit = 6, random: () => number = Math.random, bank: readonly GrammarPattern[] = grammarPatterns) {
  const selected = shuffle(bank, random).slice(0, limit);
  return {
    terms: selected.map((pattern) => ({ id: pattern.term, label: pattern.term })),
    meanings: shuffle(selected, random).map((pattern) => ({ id: pattern.term, label: pattern.meaning })),
  };
}

export type GrammarMemoryCard = { id: string; pairId: string; label: string; language: "ko" | "vi" };

export function buildGrammarMemoryDeck(limit = 6, random: () => number = Math.random, bank: readonly GrammarPattern[] = grammarPatterns): GrammarMemoryCard[] {
  const selected = shuffle(bank, random).slice(0, limit);
  return shuffle(selected.flatMap((pattern) => [
    { id: `${pattern.term}:ko`, pairId: pattern.term, label: pattern.term, language: "ko" as const },
    { id: `${pattern.term}:vi`, pairId: pattern.term, label: pattern.meaning, language: "vi" as const },
  ]), random);
}
