import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildMatchRound,
  buildMemoryDeck,
  buildQuizRound,
  buildAntonymRound,
  buildSynonymRound,
  buildHanjaRound,
  antonymPairs,
  grammarPatternMeaning,
  grammarSynonymGroups,
  hanjaGameWords,
  continueQuizRun,
  createGameSeed,
  quizAdvanceLockMs,
  remainingQuizSeconds,
  quizRoundSeconds,
  scoreQuizPick,
  startQuizRun,
} from "./vocabulary-game-data";

const words = [
  { term: "학교", meaning: "trường học" },
  { term: "사람", meaning: "con người" },
  { term: "시간", meaning: "thời gian" },
  { term: "친구", meaning: "bạn bè" },
  { term: "마음", meaning: "tấm lòng" },
  { term: "공부", meaning: "học tập" },
  { term: "회사", meaning: "công ty" },
];

describe("vocabulary game data", () => {
  it("builds a four-choice Korean antonym round with one exact answer", () => {
    const round = buildAntonymRound(0, () => 0.4);
    expect(round.prompt).toBe(antonymPairs[0].term);
    expect(round.answer).toBe(antonymPairs[0].antonym);
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
    expect(round.choices).toContain(round.answer);
  });

  it("ships unique curated Korean–Vietnamese antonym pairs", () => {
    const pairKeys = antonymPairs.map(({ term, antonym }) => [term, antonym].sort().join("|"));
    const terms = antonymPairs.map(({ term }) => term);
    expect(antonymPairs.length).toBeGreaterThanOrEqual(90);
    expect(new Set(pairKeys).size).toBe(antonymPairs.length);
    expect(new Set(terms).size).toBe(antonymPairs.length);
    expect(antonymPairs.every(({ term, meaning, antonym, antonymMeaning }) => term && meaning && antonym && antonymMeaning && term !== antonym)).toBe(true);
    expect(antonymPairs).toEqual(expect.arrayContaining([
      expect.objectContaining({ term: "착하다", antonym: "악하다", meaning: "tốt bụng", antonymMeaning: "xấu bụng" }),
      expect.objectContaining({ term: "똑똑하다", antonym: "바보" }),
      expect.objectContaining({ term: "크다", antonym: "작다" }),
      expect.objectContaining({ term: "맛있다", antonym: "맛없다" }),
      expect.objectContaining({ term: "출발", antonym: "도착" }),
      expect.objectContaining({ term: "동쪽", antonym: "서쪽" }),
    ]));
    expect(antonymPairs.some(({ term, antonym }) => term === "대화" && antonym === "소화")).toBe(false);
  });

  it("cycles through the complete antonym bank before repeating a prompt", () => {
    const prompts = antonymPairs.map((_, index) => buildAntonymRound(index, () => 0.25).prompt);
    expect(new Set(prompts).size).toBe(antonymPairs.length);
    expect(buildAntonymRound(antonymPairs.length, () => 0.25).prompt).toBe(antonymPairs[0].term);
  });

  it("builds a four-choice grammar synonym round from the TOPIK II bank", () => {
    const round = buildSynonymRound(0, () => 0.4);
    const group = grammarSynonymGroups[0]!;
    expect(round.prompt).toBe(group.term);
    expect(round.promptMeaning).toBe(group.meaning);
    expect(round.explanation).toBe(group.explanation);
    expect(round.answerMeaning).toBe(grammarPatternMeaning(round.answer));
    expect(group.synonyms).toContain(round.answer);
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
    expect(round.choices).toContain(round.answer);
    expect(round.choices).not.toContain(round.prompt);
  });

  it("ships 49 curated TOPIK II synonym groups with at least one Korean synonym each", () => {
    expect(grammarSynonymGroups).toHaveLength(49);
    expect(new Set(grammarSynonymGroups.map((group) => group.term)).size).toBe(49);
    expect(grammarSynonymGroups.every((group) => group.term.startsWith("-") && group.meaning && group.explanation.length >= 24 && group.synonyms.length >= 1 && group.groupTitle && group.groupNumber)).toBe(true);
    expect(grammarPatternMeaning("-아/어야 할 뿐이다")).toBe("Không còn cách nào khác, phải");
    expect(grammarPatternMeaning("-기만 하다")).toMatch(/mỗi khi/i);
    expect(grammarSynonymGroups).toEqual(expect.arrayContaining([
      expect.objectContaining({ term: "-(으)ㄹ 수밖에 없다", synonyms: expect.arrayContaining(["-지 않을 수 없다"]) }),
      expect.objectContaining({ term: "-자마자", synonyms: expect.arrayContaining(["-기가 무섭게"]) }),
      expect.objectContaining({ term: "-(으)나 마나" }),
    ]));
  });

  it("skips grammar prompts already marked as remembered", () => {
    const first = grammarSynonymGroups[0]!;
    const second = grammarSynonymGroups[1]!;
    const round = buildSynonymRound(0, () => 0.4, [first.term]);
    expect(round.prompt).toBe(second.term);
    expect(round.prompt).not.toBe(first.term);
  });

  it("cycles through every grammar synonym group before repeating a prompt", () => {
    const prompts = grammarSynonymGroups.map((_, index) => buildSynonymRound(index, () => 0.25).prompt);
    expect(new Set(prompts).size).toBe(grammarSynonymGroups.length);
    expect(buildSynonymRound(grammarSynonymGroups.length, () => 0.25).prompt).toBe(grammarSynonymGroups[0]?.term);
  });

  it("does not offer another listed synonym of the prompt as a distractor", () => {
    const relatedTo = (term: string, synonyms: readonly string[]) => {
      const blocked = new Set([term, ...synonyms]);
      for (const group of grammarSynonymGroups) {
        const members = [group.term, ...group.synonyms];
        if (members.some((member) => blocked.has(member))) {
          for (const member of members) blocked.add(member);
        }
      }
      return blocked;
    };
    const seededRandom = (seed: number) => {
      let value = seed + 1;
      return () => {
        value = (value * 9301 + 49297) % 233280;
        return value / 233280;
      };
    };
    const index = grammarSynonymGroups.findIndex((group) => group.term === "-는 대로");
    expect(index).toBeGreaterThanOrEqual(0);

    for (let seed = 0; seed < 40; seed += 1) {
      const round = buildSynonymRound(index, seededRandom(seed));
      expect(round.prompt).toBe("-는 대로");
      expect(["-는 것처럼", "-는 것과 같이"]).toContain(round.answer);
      expect(round.choices).not.toEqual(expect.arrayContaining(["-자마자", "-기가 무섭게", "-기가 바쁘게", "-듯이"]));
    }

    for (let groupIndex = 0; groupIndex < grammarSynonymGroups.length; groupIndex += 1) {
      const current = grammarSynonymGroups[groupIndex]!;
      const blocked = relatedTo(current.term, current.synonyms);
      for (let seed = 0; seed < 20; seed += 1) {
        const built = buildSynonymRound(groupIndex, seededRandom(seed * 17 + groupIndex));
        expect(built.choices).toHaveLength(4);
        expect(new Set(built.choices).size).toBe(4);
        expect(built.choices.filter((choice) => choice !== built.answer).every((choice) => !blocked.has(choice))).toBe(true);
      }
    }
  });

  it("builds a four-choice Hanja reading round from the verified dictionary", () => {
    const first = hanjaGameWords[0]!;
    const round = buildHanjaRound(0, () => 0.4);
    expect(hanjaGameWords.length).toBeGreaterThanOrEqual(1900);
    expect(hanjaGameWords.every((word) => word.term.length >= 2)).toBe(true);
    expect(new Set(hanjaGameWords.map((word) => word.term)).size).toBe(hanjaGameWords.length);
    expect(round.prompt).toBe(first.term);
    expect(round.answer).toBe(first.reading);
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
    expect(round.choices).toContain(round.answer);
    expect(round.choices).not.toContain(round.prompt);
    expect(buildHanjaRound(0, () => 0.4, [first.term]).prompt).not.toBe(first.term);
  });

  it("creates a fresh seed for each page visit", () => {
    expect(createGameSeed(() => 0.12)).toBe(120_000);
    expect(createGameSeed(() => 0.87)).toBe(870_000);
    expect(buildSynonymRound(createGameSeed(() => 0.12), () => 0.4).prompt).not.toBe(
      buildSynonymRound(createGameSeed(() => 0.87), () => 0.4).prompt,
    );
  });

  it("builds a four-choice quiz containing exactly one correct meaning", () => {
    const round = buildQuizRound(words, 0, () => 0.4);
    expect(round.prompt).toBe("학교");
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
    expect(round.choices).toContain(round.answer);
  });

  it("does not reuse a shared meaning like không as a second choice", () => {
    const crowded = [
      { term: "안", meaning: "không" },
      { term: "못", meaning: "không" },
      { term: "아니", meaning: "không" },
      ...words,
    ];
    const round = buildQuizRound(crowded, 0, () => 0.4);
    expect(round.prompt).toBe("안");
    expect(round.answer).toBe("không");
    expect(round.choices).toHaveLength(4);
    expect(new Set(round.choices).size).toBe(4);
    expect(round.choices.filter((choice) => choice === "không")).toHaveLength(1);
  });

  it("keeps Korean and Vietnamese match columns complete", () => {
    const round = buildMatchRound(words, 6, () => 0.3);
    expect(round.words).toHaveLength(6);
    expect(round.meanings).toHaveLength(6);
    expect(new Set(round.words.map((item) => item.id))).toEqual(new Set(round.meanings.map((item) => item.id)));
  });

  it("creates two memory cards per vocabulary item", () => {
    const deck = buildMemoryDeck(words, 6, () => 0.2);
    expect(deck).toHaveLength(12);
    const pairIds = new Set(deck.map((card) => card.pairId));
    expect(pairIds.size).toBe(6);
    for (const pairId of pairIds) {
      expect(deck.filter((card) => card.pairId === pairId)).toHaveLength(2);
    }
  });
});

describe("quiz survival run", () => {
  it("keeps going after a correct answer and adds to the streak", () => {
    const afterPick = scoreQuizPick(startQuizRun(), "trường học", "trường học");
    expect(afterPick).toEqual({ index: 0, score: 1, ended: false });
    expect(continueQuizRun(afterPick, true)).toEqual({ index: 1, score: 1, ended: false });
  });

  it("ends the run on the first wrong answer without adding a point", () => {
    const streak = scoreQuizPick(startQuizRun(), "trường học", "trường học");
    const afterWrong = scoreQuizPick(continueQuizRun(streak, true), "công ty", "bạn bè");
    expect(afterWrong).toEqual({ index: 1, score: 1, ended: false });
    expect(continueQuizRun(afterWrong, false)).toEqual({ index: 1, score: 1, ended: true });
  });

  it("does not stop after 10 correct answers", () => {
    let run = startQuizRun();
    for (let step = 0; step < 11; step += 1) {
      run = continueQuizRun(scoreQuizPick(run, "ok", "ok"), true);
    }
    expect(run).toEqual({ index: 11, score: 11, ended: false });
  });

  it("gives eight seconds per meaning and treats the last tick as time up", () => {
    expect(quizRoundSeconds).toBe(8);
    expect(remainingQuizSeconds(0)).toBe(8);
    expect(remainingQuizSeconds(3_500)).toBe(5);
    expect(remainingQuizSeconds(8_000)).toBe(0);
    expect(remainingQuizSeconds(12_000)).toBe(0);
  });

  it("locks taps briefly after a correct answer so the next round is not pressed by accident", () => {
    expect(quizAdvanceLockMs).toBe(350);
  });
});

describe("quiz round timer wiring", () => {
  it("counts down each reflex question in the game hub", () => {
    const hub = readFileSync(join(process.cwd(), "app/study/games/vocabulary-game-hub.tsx"), "utf8");
    expect(hub).toContain("quizRoundSeconds");
    expect(hub).toContain("Hết giờ");
    expect(hub).toContain("Mỗi câu 8 giây");
    expect(hub).toContain("quiz-miss-dialog");
    expect(hub).toContain("showModal");
    expect(hub).toContain("createPortal");
    expect(hub).not.toContain("Câu tiếp");
    expect(hub).toContain("quizAdvanceLockMs");
    expect(hub).toContain("is-locked");
    expect(hub).toContain("mascotAssets.gameTimeout");
    expect(hub).toContain("mascotAssets.gameEncouragement");
    expect(hub).toContain("mascotAssets.gamePersonalBest");
    expect(hub).toContain("mascotAssets.gameCelebration");
    expect(hub).toContain('id: "antonym"');
    expect(hub).toContain("gameMeta[id]");
    expect(hub).toContain("buildAntonymRound");
    expect(hub).toContain("Từ trái nghĩa của từ này là gì?");
    expect(hub).toContain("antonymPairs.length");
    expect(hub).not.toContain("500 cặp");
    expect(hub).not.toContain('id: "synonym"');
    expect(hub).toContain("GrammarSynonymQuizGame");
    expect(hub).toContain("game-choice-grid${isSynonym ? \" is-grammar\" : \"\"}");
    expect(hub).toContain("quiz-miss-explain");
    expect(hub).toContain("round.explanation");
    expect(hub).toContain("grammarPatternMeaning");
    expect(hub).toContain("if (isSynonym) return buildSynonymRound");
    expect(hub).toContain("createGameSeed()");
    expect(hub).toContain("setSeed(createGameSeed())");
    expect(hub).toContain("Đang xáo câu hỏi");
    expect(hub).toContain('id: "hanja"');
    expect(hub).toContain("Từ Hán–Hàn");
    expect(hub).toContain("buildHanjaRound");
    expect(hub).toContain("Âm Hán–Việt của từ này là gì?");
    expect(hub).toContain("hanjaGameWords.length");
    expect(hub).toContain("games-hanja");
    expect(hub).toContain("leaderboardGame");
    expect(hub).toContain("gameHref(id)");
    expect(hub).not.toContain("setMode");
  });

  it("passes the complete vocabulary pool to the games page", () => {
    const page = readFileSync(join(process.cwd(), "app/study/games/[game]/page.tsx"), "utf8");
    expect(page).not.toMatch(/keepVocabularyWithMeanings[\s\S]*?\.slice\(/);
  });
});
