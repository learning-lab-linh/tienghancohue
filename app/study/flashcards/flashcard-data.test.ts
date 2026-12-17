import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildFlashcardDeck,
  buildFlashcardExamples,
  buildGrammarFlashcardDeck,
  buildVocabularyExampleIndex,
  pickExampleSentence,
  shuffleFlashcards,
} from "./flashcard-data";

describe("flashcard learning data", () => {
  it("keeps only vocabulary with meanings and preserves frequency order", () => {
    const deck = buildFlashcardDeck([
      { term: "학교", meaning: "trường học", count: 12 },
      { term: "사람", meaning: undefined, count: 20 },
      { term: "시간", meaning: "thời gian", count: 8 },
    ]);

    expect(deck.map((card) => card.term)).toEqual(["학교", "시간"]);
    expect(deck.every((card) => card.examples.length === 0)).toBe(true);
  });

  it("picks a short exam sentence that actually uses the word", () => {
    const example = pickExampleSentence("병원", [
      "다음을 읽고 알맞은 것을 고르십시오. 민수 씨는 의사입니다.",
      "민수 씨는 의사입니다. 병원에서 일합니다.",
    ]);

    expect(example).toBe("병원에서 일합니다.");
    expect(example).toContain("병원");
  });

  it("gives each word its own translated sentence instead of rotating a memory-tip template", () => {
    const cards = [
      { term: "학교", meaning: "trường học", texts: ["저는 학교에 갑니다."] },
      { term: "날씨", meaning: "thời tiết", texts: ["오늘은 날씨가 좋습니다."] },
      { term: "직업", meaning: "nghề nghiệp", texts: ["민수 씨의 직업은 의사입니다."] },
    ].map(({ term, meaning, texts }) => ({
      term,
      examples: buildFlashcardExamples(term, meaning, texts),
    }));

    expect(new Set(cards.map((card) => card.examples[0]?.korean)).size).toBe(3);
    expect(cards.every((card) => card.examples[0]?.korean.includes(card.term))).toBe(true);
    expect(cards.every((card) => card.examples.every((example) => example.vietnamese.trim().length > 0))).toBe(true);
    expect(cards.map((card) => card.examples[0]?.vietnamese)).toEqual([
      "Tôi đi đến trường học.",
      "Hôm nay thời tiết rất đẹp.",
      "Nghề nghiệp của anh Minsu là bác sĩ.",
    ]);
  });

  it("adds up to two realistic vocabulary examples", () => {
    const examples = buildFlashcardExamples("학교", "trường học", [
      "저는 학교에 갑니다.",
      "내일 학교에 가요.",
    ], "명사");

    expect(examples.length).toBeGreaterThanOrEqual(1);
    expect(examples.length).toBeLessThanOrEqual(2);
    expect(examples[0]?.korean).toMatch(/학교/);
    if (examples.length === 2) {
      expect(examples[0]?.korean).not.toBe(examples[1]?.korean);
    }
  });

  it("uses different fallback patterns for nouns without exam sentences", () => {
    const examples = [
      { term: "학교", meaning: "trường học" },
      { term: "병원", meaning: "bệnh viện" },
      { term: "친구", meaning: "bạn bè" },
      { term: "시간", meaning: "thời gian" },
    ].map(({ term, meaning }) => buildFlashcardExamples(term, meaning, [], "명사"));

    const korean = examples.map((item) => item[0]?.korean);
    const vietnamese = examples.map((item) => item[0]?.vietnamese);
    expect(new Set(korean).size).toBe(4);
    expect(new Set(vietnamese).size).toBe(4);
    expect(vietnamese.every((line) => line?.startsWith("Tôi thích"))).toBe(false);
    expect(examples.every((item) => item.length >= 1 && item.length <= 2)).toBe(true);
  });

  it("builds realistic scenario examples from word meaning", () => {
    const school = buildFlashcardExamples("학교", "trường học", [], "명사");
    expect(school[0]?.korean).toMatch(/학교에/);
    expect(school[0]?.vietnamese).toMatch(/trường/i);

    const friend = buildFlashcardExamples("친구", "bạn bè", [], "명사");
    expect(friend[0]?.korean).toMatch(/친구/);
    expect(friend[0]?.vietnamese).toMatch(/bạn/i);

    const hospital = buildFlashcardExamples("병원", "bệnh viện", [], "명사");
    expect(hospital[0]?.korean).toMatch(/병원/);
    expect(hospital[0]?.vietnamese).toMatch(/bệnh viện/i);
  });

  it("prefers natural exam dialogue over instruction text", () => {
    const example = pickExampleSentence("병원", [
      "다음을 읽고 알맞은 것을 고르십시오.",
      "민수 씨는 의사입니다.",
      "아파서 병원에 갔어요.",
    ]);

    expect(example).toBe("아파서 병원에 갔어요.");
  });

  it("still gives a Vietnamese gloss when the exam sentence cannot be patterned", () => {
    const examples = buildFlashcardExamples("약속", "lời hứa, cuộc hẹn", ["약속을 꼭 지키세요."]);

    expect(examples[0]?.korean).toContain("약속");
    expect(examples[0]?.vietnamese).toMatch(/lời hứa/i);
  });

  it("builds grammar flashcards with two everyday example sentences", () => {
    const deck = buildGrammarFlashcardDeck([
      { term: "-기 때문에", meaning: "bởi vì", count: 4 },
      { term: "-고 나서", meaning: "sau khi", count: 2 },
    ], {
      patterns: [
        { term: "-기 때문에", meaning: "bởi vì", expressions: [/\S+기\s+때문에/g] },
        { term: "-고 나서", meaning: "sau khi", expressions: [/\S+고\s+나서/g] },
      ],
    });

    expect(deck).toHaveLength(2);
    expect(deck[0]?.examples).toHaveLength(2);
    expect(deck[0]?.examples[0]?.korean).toContain("때문에");
    expect(deck[0]?.examples[0]?.vietnamese).toMatch(/vì|bởi/i);
    expect(deck[1]?.examples[0]?.korean).toContain("나서");
    expect(deck[1]?.examples[0]?.vietnamese).toMatch(/sau khi/i);
    expect(deck.every((card) => card.examples.every((example) => (example.highlight?.length ?? 0) > 0))).toBe(true);
  });

  it("uses realistic grammar examples when exam sentences are unavailable", () => {
    const [card] = buildGrammarFlashcardDeck([
      { term: "-(으)려고", meaning: "định, để", count: 1 },
    ], {
      patterns: [{ term: "-(으)려고", meaning: "định, để", expressions: [/\S+(?:으려고|려고)/g] }],
    });

    expect(card.examples).toHaveLength(2);
    expect(card.examples[0]?.korean).toMatch(/려고/);
    expect(card.examples[0]?.vietnamese).toMatch(/học tiếng Hàn|gặp bạn/i);
  });

  it("does not invent broken grammar sentences from the pattern name", () => {
    const [card] = buildGrammarFlashcardDeck([
      { term: "-아/어지다", meaning: "trở nên", count: 1 },
    ], {
      patterns: [{ term: "-아/어지다", meaning: "trở nên", expressions: [/\S+(?:아지|어지|해지)/g] }],
    });

    expect(card.examples).toHaveLength(2);
    expect(card.examples.map((example) => example.korean)).toEqual([
      "날씨가 추워졌어요.",
      "한국어가 재미있어졌어요.",
    ]);
    expect(card.examples[0]?.vietnamese).toBe("Trời trở lạnh.");
    expect(card.examples.every((example) => !/어지요|Không có thời gian nên trở nên/.test(`${example.korean} ${example.vietnamese}`))).toBe(true);
  });

  it("covers every grammar pattern with two complete everyday sentences", async () => {
    const { grammarPatterns } = await import("../../statistics/statistics");
    const { grammarExamplesByTerm } = await import("./grammar-examples");

    for (const pattern of grammarPatterns) {
      const examples = grammarExamplesByTerm[pattern.term];
      expect(examples, pattern.term).toHaveLength(2);
      expect(examples.every((example) => example.korean.length >= 8 && example.vietnamese.trim().length >= 8), pattern.term).toBe(true);
      expect(examples.every((example) => !example.korean.endsWith("어지요.")), pattern.term).toBe(true);
    }
  });

  it("indexes vocabulary examples in one pass", () => {
    const texts = [
      "저는 학교에 갑니다.",
      "내일 학교에 가요.",
      "시간이 없습니다.",
    ];
    const index = buildVocabularyExampleIndex(texts, ["학교", "시간"]);

    expect(index.get("학교")).toEqual(["저는 학교에 갑니다.", "내일 학교에 가요."]);
    expect(index.get("시간")).toEqual(["시간이 없습니다."]);
  });

  it("does not truncate the vocabulary deck by default", () => {
    const sources = Array.from({ length: 120 }, (_, index) => ({
      term: `단어${index}`,
      meaning: `từ ${index}`,
      count: 120 - index,
    }));

    expect(buildFlashcardDeck(sources)).toHaveLength(120);
    expect(buildFlashcardDeck(sources)[0].examples).toEqual([]);
  });

  it("randomizes cards without losing or duplicating vocabulary", () => {
    const cards = buildFlashcardDeck([
      { term: "하나", meaning: "một", count: 3 },
      { term: "둘", meaning: "hai", count: 2 },
      { term: "셋", meaning: "ba", count: 1 },
    ]);
    const shuffled = shuffleFlashcards(cards, () => 0);

    expect(shuffled.map((card) => card.term)).toEqual(["둘", "셋", "하나"]);
    expect(shuffled).not.toBe(cards);
    expect(new Set(shuffled.map((card) => card.term))).toEqual(new Set(["하나", "둘", "셋"]));
  });
});

describe("flashcard example UI", () => {
  it("keeps example sentences on grammar cards only", () => {
    const page = readFileSync(join(process.cwd(), "app/study/flashcards/page.tsx"), "utf8");
    const session = readFileSync(join(process.cwd(), "app/study/flashcards/flashcard-session.tsx"), "utf8");

    expect(session).toContain("CÂU VÍ DỤ");
    expect(session).toContain('kind === "grammar" ? <ExampleList');
    expect(session).toContain("flashcard-examples");
    expect(session).toContain('from "motion/react"');
    expect(session).toContain("rotateY");
    expect(session).not.toContain("MẸO NHỚ SIÊU TRÍ NHỚ");
    expect(session).not.toContain("memoryTip");
    expect(session).toContain("Nhìn từ và tự đoán nghĩa trước khi lật thẻ.");
    expect(page).toContain("câu ví dụ");
    expect(page).toContain("Từ trong đề thi");
    expect(page).not.toContain("Câu ví dụ theo từ");
    expect(page).not.toContain("FLASHCARD SIÊU TRÍ NHỚ");
    expect(page).not.toContain("cảnh liên tưởng");
  });

  it("offers vocabulary and grammar flashcard modes", () => {
    const page = readFileSync(join(process.cwd(), "app/study/flashcards/page.tsx"), "utf8");
    const session = readFileSync(join(process.cwd(), "app/study/flashcards/flashcard-session.tsx"), "utf8");

    expect(page).toContain('href="/study/flashcards?kind=vocabulary"');
    expect(page).toContain('href="/study/flashcards?kind=grammar"');
    expect(page).toContain("loadFlashcards");
    expect(session).toContain('kind: "grammar"');
    expect(session).toContain("MẪU NGỮ PHÁP TOPIK");
    expect(session).toContain("Đã nhớ mẫu này");
  });
});
