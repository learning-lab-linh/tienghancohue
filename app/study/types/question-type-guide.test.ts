import { describe, expect, it } from "vitest";
import { questionTypeGuide } from "./question-type-guide";

describe("questionTypeGuide", () => {
  it("turns a fill-in-the-blank instruction into an actionable Vietnamese guide", () => {
    expect(questionTypeGuide("(　)에 들어갈 말로 가장 알맞은 것을 고르십시오.")).toMatchObject({
      name: "Điền vào chỗ trống",
      goal: expect.stringContaining("hoàn chỉnh"),
      steps: expect.arrayContaining([
        expect.stringContaining("trước và sau"),
        expect.stringContaining("Loại"),
      ]),
    });
  });

  it("recognizes question-order tasks", () => {
    expect(questionTypeGuide("다음을 순서대로 맞게 배열한 것을 고르십시오.").name).toBe("Sắp xếp thứ tự");
  });

  it("still gives a useful solving process for an unknown instruction", () => {
    const guide = questionTypeGuide("새로운 문제 유형입니다.");
    expect(guide.name).toBe("Đọc hiểu yêu cầu");
    expect(guide.steps).toHaveLength(3);
  });
});
