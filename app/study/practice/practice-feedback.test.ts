import { describe, expect, it } from "vitest";
import type { PracticeItem } from "../../statistics/exam-analysis";
import { buildIncorrectFeedback, grammarForPracticeQuestion } from "./practice-feedback";

const question = {
  id: "reading-1",
  examId: "102",
  num: 1,
  type: "topic",
  question: "무엇에 대한 이야기입니까?",
  context: "저는 누나와 동생이 있습니다. 우리 가족은 네 명입니다.",
  options: ["나이", "가족", "직업", "운동"],
  answer: 2,
} satisfies PracticeItem;

describe("buildIncorrectFeedback", () => {
  it("returns no dialog content when the selected answer is correct", () => {
    expect(buildIncorrectFeedback(question, 2)).toBeNull();
  });

  it("builds an explanatory dialog model when the selected answer is wrong", () => {
    const feedback = buildIncorrectFeedback(question, 1);

    expect(feedback).toMatchObject({
      correctSymbol: "②",
      correctText: "가족",
    });
    expect(feedback?.explanation).toContain("gia đình");
    expect(feedback?.tip?.length).toBeGreaterThan(20);
  });

  it("finds grammar in the active question so learners can open its meaning", () => {
    const grammarQuestion = {
      ...question,
      context: "약을 먹어야 해요.",
    } satisfies PracticeItem;

    expect(grammarForPracticeQuestion(grammarQuestion)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          term: "-아/어야",
          meaning: "phải, chỉ khi",
        }),
      ]),
    );
  });
});
