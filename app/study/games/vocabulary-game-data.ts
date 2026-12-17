import antonymPairsData from "./antonym-pairs.json";
import grammarSynonymsData from "./grammar-synonyms.json";
import { remainingItems } from "../remembered-terms";
import { hanjaGameWords as hanjaDictionaryWords } from "../hanja/hanja-data";

export type GameWord = { term: string; meaning: string };
export type AntonymPair = { term: string; meaning: string; antonym: string; antonymMeaning: string };
export type GrammarSynonymGroup = {
  term: string;
  meaning: string;
  explanation: string;
  synonyms: string[];
  groupNumber?: number;
  groupTitle?: string;
};

export const starterAntonymPairs: readonly AntonymPair[] = [
  { term: "크다", meaning: "to, lớn", antonym: "작다", antonymMeaning: "nhỏ" },
  { term: "많다", meaning: "nhiều", antonym: "적다", antonymMeaning: "ít" },
  { term: "길다", meaning: "dài", antonym: "짧다", antonymMeaning: "ngắn" },
  { term: "높다", meaning: "cao", antonym: "낮다", antonymMeaning: "thấp" },
  { term: "넓다", meaning: "rộng", antonym: "좁다", antonymMeaning: "hẹp" },
  { term: "무겁다", meaning: "nặng", antonym: "가볍다", antonymMeaning: "nhẹ" },
  { term: "빠르다", meaning: "nhanh", antonym: "느리다", antonymMeaning: "chậm" },
  { term: "쉽다", meaning: "dễ", antonym: "어렵다", antonymMeaning: "khó" },
  { term: "비싸다", meaning: "đắt", antonym: "싸다", antonymMeaning: "rẻ" },
  { term: "뜨겁다", meaning: "nóng", antonym: "차갑다", antonymMeaning: "lạnh" },
  { term: "따뜻하다", meaning: "ấm áp", antonym: "시원하다", antonymMeaning: "mát mẻ" },
  { term: "밝다", meaning: "sáng", antonym: "어둡다", antonymMeaning: "tối" },
  { term: "깨끗하다", meaning: "sạch", antonym: "더럽다", antonymMeaning: "bẩn" },
  { term: "조용하다", meaning: "yên tĩnh", antonym: "시끄럽다", antonymMeaning: "ồn ào" },
  { term: "건강하다", meaning: "khỏe mạnh", antonym: "아프다", antonymMeaning: "đau, ốm" },
  { term: "강하다", meaning: "mạnh", antonym: "약하다", antonymMeaning: "yếu" },
  { term: "안전하다", meaning: "an toàn", antonym: "위험하다", antonymMeaning: "nguy hiểm" },
  { term: "친절하다", meaning: "thân thiện", antonym: "불친절하다", antonymMeaning: "không thân thiện" },
  { term: "복잡하다", meaning: "phức tạp", antonym: "단순하다", antonymMeaning: "đơn giản" },
  { term: "편하다", meaning: "thoải mái", antonym: "불편하다", antonymMeaning: "bất tiện" },
  { term: "같다", meaning: "giống", antonym: "다르다", antonymMeaning: "khác" },
  { term: "맞다", meaning: "đúng", antonym: "틀리다", antonymMeaning: "sai" },
  { term: "가능하다", meaning: "có thể", antonym: "불가능하다", antonymMeaning: "không thể" },
  { term: "필요하다", meaning: "cần thiết", antonym: "불필요하다", antonymMeaning: "không cần thiết" },
  { term: "늘다", meaning: "tăng lên", antonym: "줄다", antonymMeaning: "giảm xuống" },
  { term: "증가하다", meaning: "gia tăng", antonym: "감소하다", antonymMeaning: "suy giảm" },
  { term: "시작하다", meaning: "bắt đầu", antonym: "끝나다", antonymMeaning: "kết thúc" },
  { term: "열다", meaning: "mở", antonym: "닫다", antonymMeaning: "đóng" },
  { term: "들어가다", meaning: "đi vào", antonym: "나오다", antonymMeaning: "đi ra" },
  { term: "올라가다", meaning: "đi lên", antonym: "내려가다", antonymMeaning: "đi xuống" },
  { term: "오다", meaning: "đến", antonym: "가다", antonymMeaning: "đi" },
  { term: "앉다", meaning: "ngồi", antonym: "서다", antonymMeaning: "đứng" },
  { term: "웃다", meaning: "cười", antonym: "울다", antonymMeaning: "khóc" },
  { term: "주다", meaning: "cho", antonym: "받다", antonymMeaning: "nhận" },
  { term: "사다", meaning: "mua", antonym: "팔다", antonymMeaning: "bán" },
  { term: "빌리다", meaning: "mượn", antonym: "빌려주다", antonymMeaning: "cho mượn" },
  { term: "입다", meaning: "mặc", antonym: "벗다", antonymMeaning: "cởi" },
  { term: "켜다", meaning: "bật", antonym: "끄다", antonymMeaning: "tắt" },
  { term: "기억하다", meaning: "ghi nhớ", antonym: "잊다", antonymMeaning: "quên" },
  { term: "성공하다", meaning: "thành công", antonym: "실패하다", antonymMeaning: "thất bại" },
  { term: "찬성하다", meaning: "tán thành", antonym: "반대하다", antonymMeaning: "phản đối" },
  { term: "출근하다", meaning: "đi làm", antonym: "퇴근하다", antonymMeaning: "tan làm" },
  { term: "출발하다", meaning: "khởi hành", antonym: "도착하다", antonymMeaning: "đến nơi" },
  { term: "합격하다", meaning: "thi đỗ", antonym: "불합격하다", antonymMeaning: "thi trượt" },
  { term: "장점", meaning: "ưu điểm", antonym: "단점", antonymMeaning: "nhược điểm" },
  { term: "앞", meaning: "phía trước", antonym: "뒤", antonymMeaning: "phía sau" },
  { term: "안", meaning: "bên trong", antonym: "밖", antonymMeaning: "bên ngoài" },
  { term: "위", meaning: "phía trên", antonym: "아래", antonymMeaning: "phía dưới" },
  { term: "왼쪽", meaning: "bên trái", antonym: "오른쪽", antonymMeaning: "bên phải" },
  { term: "낮", meaning: "ban ngày", antonym: "밤", antonymMeaning: "ban đêm" },
] as const;

export const antonymPairs: readonly AntonymPair[] = antonymPairsData;
export const grammarSynonymGroups: readonly GrammarSynonymGroup[] = grammarSynonymsData;
export const hanjaGameWords = hanjaDictionaryWords;

export function grammarPatternMeaning(pattern: string, groups = grammarSynonymGroups) {
  const asTerm = groups.find((group) => group.term === pattern);
  if (asTerm) return asTerm.meaning;
  return groups.find((group) => group.synonyms.includes(pattern))?.meaning;
}

export type QuizRun = { index: number; score: number; ended: boolean };

export const quizRoundSeconds = 8;
export const quizAdvanceLockMs = 350;

export function remainingQuizSeconds(elapsedMs: number, limit = quizRoundSeconds) {
  return Math.max(0, limit - Math.floor(elapsedMs / 1000));
}

export function startQuizRun(): QuizRun {
  return { index: 0, score: 0, ended: false };
}

export function scoreQuizPick(run: QuizRun, choice: string, answer: string): QuizRun {
  if (run.ended || choice !== answer) return run;
  return { ...run, score: run.score + 1 };
}

export function continueQuizRun(run: QuizRun, correct: boolean): QuizRun {
  if (run.ended) return run;
  if (!correct) return { ...run, ended: true };
  return { ...run, index: run.index + 1 };
}

export function createGameSeed(random: () => number = Math.random) {
  return Math.floor(random() * 1_000_000);
}

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function buildQuizRound(words: readonly GameWord[], index: number, random: () => number = Math.random, remembered: readonly string[] = []) {
  const pool = remainingItems(words, remembered, (word) => word.term);
  const source = pool.length > 0 ? pool : words;
  const current = source[index % source.length];
  const seen = new Set([current.meaning]);
  const distractors: GameWord[] = [];
  for (const word of shuffle(words, random)) {
    if (word.term === current.term || seen.has(word.meaning)) continue;
    seen.add(word.meaning);
    distractors.push(word);
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.term,
    answer: current.meaning,
    choices: shuffle([current.meaning, ...distractors.map((word) => word.meaning)], random),
  };
}

export function buildAntonymRound(index: number, random: () => number = Math.random, remembered: readonly string[] = [], bank: readonly AntonymPair[] = antonymPairs) {
  const pool = remainingItems(bank, remembered, (pair) => pair.term);
  const source = pool.length > 0 ? pool : bank;
  const current = source[index % source.length];
  const distractors: string[] = [];
  const seen = new Set([current.antonym, current.term]);
  for (const pair of shuffle(bank, random)) {
    for (const candidate of [pair.antonym, pair.term]) {
      if (seen.has(candidate)) continue;
      seen.add(candidate);
      distractors.push(candidate);
      if (distractors.length === 3) break;
    }
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.term,
    promptMeaning: current.meaning,
    answer: current.antonym,
    answerMeaning: current.antonymMeaning,
    choices: shuffle([current.antonym, ...distractors], random),
  };
}

function relatedGrammarPatterns(term: string, synonyms: readonly string[], groups = grammarSynonymGroups) {
  const related = new Set([term, ...synonyms]);
  for (const group of groups) {
    const members = [group.term, ...group.synonyms];
    if (members.some((member) => related.has(member))) {
      for (const member of members) related.add(member);
    }
  }
  return related;
}

export function buildSynonymRound(index: number, random: () => number = Math.random, remembered: readonly string[] = [], bank: readonly GrammarSynonymGroup[] = grammarSynonymGroups) {
  const pool = remainingItems(bank, remembered, (group) => group.term);
  const source = pool.length > 0 ? pool : bank;
  const current = source[index % source.length]!;
  const answer = current.synonyms[index % current.synonyms.length]!;
  const blocked = relatedGrammarPatterns(current.term, current.synonyms, bank);
  const distractors: string[] = [];
  for (const group of shuffle(bank, random)) {
    for (const candidate of [group.term, ...group.synonyms]) {
      if (blocked.has(candidate) || distractors.includes(candidate)) continue;
      distractors.push(candidate);
      if (distractors.length === 3) break;
    }
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.term,
    promptMeaning: current.meaning,
    explanation: current.explanation,
    answer,
    answerMeaning: grammarPatternMeaning(answer, bank) ?? current.meaning,
    choices: shuffle([answer, ...distractors], random),
  };
}

export function buildHanjaRound(index: number, random: () => number = Math.random, remembered: readonly string[] = [], bank: readonly { term: string; reading: string }[] = hanjaGameWords) {
  const pool = remainingItems(bank, remembered, (word) => word.term);
  const source = pool.length > 0 ? pool : bank;
  const current = source[index % source.length]!;
  const seen = new Set([current.reading]);
  const distractors: string[] = [];
  for (const word of shuffle(bank, random)) {
    if (seen.has(word.reading)) continue;
    seen.add(word.reading);
    distractors.push(word.reading);
    if (distractors.length === 3) break;
  }
  return {
    prompt: current.term,
    answer: current.reading,
    choices: shuffle([current.reading, ...distractors], random),
  };
}

export function buildMatchRound(words: readonly GameWord[], limit = 6, random: () => number = Math.random) {
  const selected = shuffle(words, random).slice(0, limit);
  return {
    words: selected.map((word) => ({ id: word.term, label: word.term })),
    meanings: shuffle(selected, random).map((word) => ({ id: word.term, label: word.meaning })),
  };
}

export type MemoryCard = { id: string; pairId: string; label: string; language: "ko" | "vi" };

export function buildMemoryDeck(words: readonly GameWord[], limit = 6, random: () => number = Math.random): MemoryCard[] {
  const selected = shuffle(words, random).slice(0, limit);
  return shuffle(selected.flatMap((word) => [
    { id: `${word.term}:ko`, pairId: word.term, label: word.term, language: "ko" as const },
    { id: `${word.term}:vi`, pairId: word.term, label: word.meaning, language: "vi" as const },
  ]), random);
}
