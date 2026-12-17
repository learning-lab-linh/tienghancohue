import { describe, expect, it } from "vitest";
import type { ExamTextRecord } from "./statistics";
import {
  analyzeExamSection,
  analyzeQuestionType,
  collectPracticeQuestions,
  extractQuestionTypes,
  listQuestionTypes,
  shuffled,
  type PracticeQuestionBank,
} from "./exam-analysis";

function record(
  examId: string,
  questionNumber: number,
  text: string,
  groupHeading?: string,
): ExamTextRecord {
  return {
    examId,
    level: "TOPIK II",
    section: "reading",
    questionNumber,
    text,
    groupHeading,
  };
}

const meanings = {
  회사: { headword: "회사", meaning: "công ty" },
  학교: { headword: "학교", meaning: "trường học" },
  감기약: { headword: "감기약", meaning: "thuốc cảm" },
} as const;

describe("extractQuestionTypes", () => {
  it("groups consecutive questions under a forwarded heading and strips score/range markup", () => {
    const types = extractQuestionTypes([
      record("102", 1, "이사를 온 지 일 년이 됐다.", "※ [1~2] (　)에 들어갈 말로 가장 알맞은 것을 고르십시오. (각 2점)"),
      record("102", 2, "나뭇잎 색이 변해 간다."),
      record("102", 3, "늦을지도 모른다.", "<p>※ [3~4] 다음 밑줄 친 부분과 의미가 비슷한 것을 고르십시오. (각 2점)</p>"),
      record("102", 4, "예상한 대로 떨어졌다."),
    ]);

    expect(types).toEqual([
      {
        title: "(　)에 들어갈 말로 가장 알맞은 것을 고르십시오.",
        start: 1,
        end: 2,
        count: 2,
      },
      {
        title: "다음 밑줄 친 부분과 의미가 비슷한 것을 고르십시오.",
        start: 3,
        end: 4,
        count: 2,
      },
    ]);
  });
});

describe("analyzeExamSection", () => {
  it("counts important vocabulary, grammar, recurring old-exam words, and question types", () => {
    const records = [
      record("102", 1, "회사에서 일한다. 회사 근처 학교가 있다.", "※ [1~2] 다음을 읽고 알맞은 것을 고르십시오. (각 2점)"),
      record("102", 2, "학교에 가기 때문에 일찍 일어난다."),
      record("96", 1, "회사 회사 회사 학교가 크다."),
      record("91", 1, "감기약을 먹고 나서 열이 내렸다."),
    ];

    const analysis = analyzeExamSection(records, "102", "TOPIK II", "reading", {
      vocabularyLookup: (term) => meanings[term as keyof typeof meanings] ?? null,
    });

    expect(analysis.questionCount).toBe(2);
    expect(analysis.vocabulary.map((item) => item.term)).toEqual(["학교", "회사"]);
    expect(analysis.grammar.map((item) => item.term)).toContain("-기 때문에");
    expect(analysis.recurringVocabulary.map((item) => item.term)).toEqual(["회사"]);
    expect(analysis.questionTypes).toEqual([
      {
        title: "다음을 읽고 알맞은 것을 고르십시오.",
        start: 1,
        end: 2,
        count: 2,
      },
    ]);
  });
});

describe("listQuestionTypes", () => {
  it("aggregates the Nth question block from every exam in the same level and section", () => {
    const records = [
      record("102", 1, "회사에서 일한다.", "※ [1~2] (　)에 들어갈 말로 가장 알맞은 것을 고르십시오. (각 2점)"),
      record("102", 2, "학교에 간다."),
      record("102", 3, "감기약을 먹고 나서 열이 내렸다.", "※ [3~4] 다음 밑줄 친 부분과 의미가 비슷한 것을 고르십시오. (각 2점)"),
      record("96", 1, "회사 회사", "※ [1~2] ( )에 들어갈 가장 알맞은 것을 고르십시오. (각 2점)"),
      record("96", 2, "학교 학교"),
      record("96", 3, "약을 먹고 나서 잔다.", "※ [3~4] 밑줄 친 부분과 의미가 가장 비슷한 것을 고르십시오. (각 2점)"),
    ];

    expect(listQuestionTypes(records, "TOPIK II", "reading")).toEqual([
      {
        index: 1,
        title: "(　)에 들어갈 말로 가장 알맞은 것을 고르십시오.",
        questionCount: 4,
        examCount: 2,
      },
      {
        index: 2,
        title: "다음 밑줄 친 부분과 의미가 비슷한 것을 고르십시오.",
        questionCount: 2,
        examCount: 2,
      },
    ]);
  });
});

describe("analyzeQuestionType", () => {
  it("collects vocabulary, grammar, and questions for one type across exams", () => {
    const records = [
      record("102", 1, "회사에서 일한다.", "※ [1~2] (　)에 들어갈 말로 가장 알맞은 것을 고르십시오. (각 2점)"),
      record("102", 2, "학교에 간다."),
      record("102", 3, "감기약을 먹고 나서 열이 내렸다.", "※ [3~4] 다음 밑줄 친 부분과 의미가 비슷한 것을 고르십시오. (각 2점)"),
      record("96", 1, "회사 회사", "※ [1~2] ( )에 들어갈 가장 알맞은 것을 고르십시오. (각 2점)"),
      record("96", 2, "학교 학교"),
      record("96", 3, "약을 먹고 나서 잔다.", "※ [3~4] 밑줄 친 부분과 의미가 가장 비슷한 것을 고르십시오. (각 2점)"),
    ];
    const lookup = (term: string) => meanings[term as keyof typeof meanings] ?? null;
    const first = analyzeQuestionType(records, "TOPIK II", "reading", 1, { vocabularyLookup: lookup });
    const second = analyzeQuestionType(records, "TOPIK II", "reading", 2, { vocabularyLookup: lookup });
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    if (!first || !second) throw new Error("missing type analysis");

    expect(first.vocabulary.map((item) => item.term)).toEqual(["학교", "회사"]);
    expect(first.questions).toEqual([
      { examId: "102", questionNumber: 1 },
      { examId: "102", questionNumber: 2 },
      { examId: "96", questionNumber: 1 },
      { examId: "96", questionNumber: 2 },
    ]);
    expect(second.vocabulary.map((item) => item.term)).toEqual(["감기약"]);
    expect(second.grammar.map((item) => item.term)).toContain("-고 나서");
    expect(second.questions).toEqual([
      { examId: "102", questionNumber: 3 },
      { examId: "96", questionNumber: 3 },
    ]);
  });
});

describe("collectPracticeQuestions", () => {
  it("takes every question of that type from all exams, not in exam order after shuffle", () => {
    const banks: PracticeQuestionBank[] = [
      {
        examId: "102",
        level: "TOPIK II" as const,
        section: "reading" as const,
        answers: { "1": 1, "2": 4, "3": 2 },
        questions: [
          { num: 1, groupHeader: "※ [1~2] (　)에 들어갈 말로 가장 알맞은 것을 고르십시오.", options: ["온 지", "올 때", "오거나", "오다가"], context: "이사를 (     )." },
          { num: 2, options: ["간다", "갔다", "가면", "갈까"], context: "학교에 (     )." },
          { num: 3, groupHeader: "※ [3~4] 의미가 비슷한 것을 고르십시오.", options: ["늦는 셈이다", "늦어도 된다", "늦을 리가 없다", "늦을 수도 있다"], context: "늦을지도 모른다." },
        ],
      },
      {
        examId: "96",
        level: "TOPIK II" as const,
        section: "reading" as const,
        answers: { "1": 3, "2": 1 },
        questions: [
          { num: 1, groupHeader: "※ [1~2] ( )에 들어갈 가장 알맞은 것을 고르십시오.", options: ["온 지", "올 때", "오거나", "오다가"], context: "이사를 (     )." },
          { num: 2, options: ["간다", "갔다", "가면", "갈까"], context: "학교에 (     )." },
        ],
      },
    ];

    const first = collectPracticeQuestions(banks, "TOPIK II", "reading", 1);
    expect(first.map((item) => item.id)).toEqual([
      "102:reading:1",
      "102:reading:2",
      "96:reading:1",
      "96:reading:2",
    ]);
    expect(first.map((item) => item.answer)).toEqual([1, 4, 3, 1]);
    expect(collectPracticeQuestions(banks, "TOPIK II", "reading", 2)).toHaveLength(1);
  });
});

describe("shuffled", () => {
  it("keeps the same items but changes order", () => {
    const items = [1, 2, 3, 4, 5];
    const result = shuffled(items, () => 0);
    expect(result).toEqual([2, 3, 4, 5, 1]);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });
});
