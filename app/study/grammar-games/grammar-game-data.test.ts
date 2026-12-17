import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildGrammarExampleRound,
  buildGrammarMatchRound,
  buildGrammarMeaningRound,
  buildGrammarMemoryDeck,
  buildGrammarReverseRound,
  buildGrammarTipRound,
  continueQuizRun,
  grammarPatterns,
  quizRoundSeconds,
  scoreQuizPick,
  startQuizRun,
} from "./grammar-game-data";
import { grammarGameHref, grammarGameMeta, grammarGameModes, isGrammarGameMode } from "./grammar-game-routes";

describe("grammar game data", () => {
  it("ships 115 curated grammar patterns with required fields", () => {
    expect(grammarPatterns).toHaveLength(115);
    expect(new Set(grammarPatterns.map((pattern) => pattern.term)).size).toBe(115);
    expect(grammarPatterns.every((pattern) => pattern.term && pattern.meaning && pattern.tip && pattern.example)).toBe(true);
    expect(grammarPatterns[0]).toMatchObject({
      term: "V-는 동안 / N 동안",
      meaning: "trong khi, trong lúc",
      example: "공부하는 동안 음악을 들었어요.",
    });
  });

  it("builds a four-choice meaning round with one exact answer", () => {
    const round = buildGrammarMeaningRound(0, () => 0.4);
    const current = grammarPatterns[0]!;
    expect(round.prompt).toBe(current.term);
    expect(round.answer).toBe(current.meaning);
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
    expect(round.choices).toContain(round.answer);
  });

  it("builds a four-choice reverse round from Vietnamese meaning", () => {
    const round = buildGrammarReverseRound(0, () => 0.4);
    const current = grammarPatterns[0]!;
    expect(round.prompt).toBe(current.meaning);
    expect(round.answer).toBe(current.term);
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
  });

  it("builds a four-choice example round from Korean sentence", () => {
    const round = buildGrammarExampleRound(0, () => 0.4);
    const current = grammarPatterns[0]!;
    expect(round.prompt).toBe(current.example);
    expect(round.answer).toBe(current.term);
    expect(round.choices).toHaveLength(4);
  });

  it("builds a four-choice tip round with unique tips", () => {
    const round = buildGrammarTipRound(0, () => 0.4);
    const current = grammarPatterns[0]!;
    expect(round.prompt).toBe(current.term);
    expect(round.answer).toBe(current.tip);
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
  });

  it("skips grammar prompts already marked as remembered", () => {
    const first = grammarPatterns[0]!;
    const second = grammarPatterns[1]!;
    const round = buildGrammarMeaningRound(0, () => 0.4, [first.term]);
    expect(round.prompt).toBe(second.term);
  });

  it("keeps grammar match and memory boards complete", () => {
    const match = buildGrammarMatchRound(6, () => 0.3);
    expect(match.terms).toHaveLength(6);
    expect(match.meanings).toHaveLength(6);
    expect(new Set(match.terms.map((item) => item.id))).toEqual(new Set(match.meanings.map((item) => item.id)));

    const deck = buildGrammarMemoryDeck(6, () => 0.2);
    expect(deck).toHaveLength(12);
    expect(new Set(deck.map((card) => card.pairId)).size).toBe(6);
  });

  it("continues quiz runs like vocabulary games", () => {
    expect(quizRoundSeconds).toBe(8);
    const afterPick = scoreQuizPick(startQuizRun(), "trong khi, trong lúc", "trong khi, trong lúc");
    expect(continueQuizRun(afterPick, true)).toEqual({ index: 1, score: 1, ended: false });
    expect(continueQuizRun(afterPick, false)).toEqual({ index: 0, score: 1, ended: true });
  });
});

describe("grammar game routes", () => {
  it("gives every grammar game its own play URL", () => {
    expect(grammarGameModes).toEqual(["meaning", "reverse", "example", "tip", "synonym", "match", "memory"]);
    expect(grammarGameHref("meaning")).toBe("/study/grammar-games/meaning");
    expect(isGrammarGameMode("example")).toBe(true);
    expect(isGrammarGameMode("quiz")).toBe(false);
    expect(grammarGameModes.every((mode) => grammarGameMeta[mode].title && grammarGameHref(mode).startsWith("/study/grammar-games/"))).toBe(true);
  });

  it("wires the lobby and play pages to those URLs", () => {
    const lobby = readFileSync(join(process.cwd(), "app/study/grammar-games/page.tsx"), "utf8");
    const play = readFileSync(join(process.cwd(), "app/study/grammar-games/[game]/page.tsx"), "utf8");
    const hub = readFileSync(join(process.cwd(), "app/study/grammar-games/grammar-game-hub.tsx"), "utf8");
    expect(lobby).toContain("GrammarGameModeNav");
    expect(lobby).toContain("115 mẫu");
    expect(play).toContain("GrammarGameHubWithAuth");
    expect(play).toContain("mode={game}");
    expect(play).toContain("notFound()");
    expect(play).toContain('href="/study/grammar-games"');
    expect(hub).toContain("grammarGameHref(id)");
    expect(hub).toContain("buildGrammarMeaningRound");
    expect(hub).toContain("games-grammar-meaning");
    expect(hub).toContain("grammar-meaning");
    expect(hub).toContain('id: "synonym"');
    expect(hub).toContain("GrammarSynonymQuizGame");
    expect(hub).toContain("Mẹo nhớ của mẫu này là gì?");
  });
});
