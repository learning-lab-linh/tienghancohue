import { describe, expect, it } from "vitest";
import { buildReadingGuidance } from "./exam-explanations";

describe("buildReadingGuidance", () => {
  it("uses the passage and correct answer in the explanation", () => {
    const guidance = buildReadingGuidance({
      question: "무엇에 대한 내용입니까?",
      context: "저는 누나가 있습니다. 동생도 있습니다.",
      correctText: "가족",
    });

    expect(guidance.explanation).toContain("누나");
    expect(guidance.explanation).toContain("동생");
    expect(guidance.explanation).toContain("chị gái");
    expect(guidance.explanation).toContain("gia đình");
    expect(guidance.explanation).toContain("가족");
    expect(guidance.tip).toContain("câu đầu");
  });

  it("gives a negative-question tip for mismatched-content questions", () => {
    const guidance = buildReadingGuidance({
      question: "다음을 읽고 맞지 않는 것을 고르십시오.",
      context: ["월요일에 쉽니다.", "화요일에 문을 엽니다."],
      correctText: "화요일에 쉽니다.",
    });

    expect(guidance.tip).toContain("phủ định");
  });

  it("gives a sequence-specific quick tip", () => {
    const guidance = buildReadingGuidance({
      type: "sequence",
      correctText: "(나)-(가)-(다)",
    });

    expect(guidance.tip).toContain("mở đầu");
  });
});
