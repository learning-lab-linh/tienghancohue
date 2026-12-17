import { describe, expect, it } from "vitest";
import { toTracingCells } from "./writing-tracing-layout";
import { writingPrompts } from "./writing-prompts";

const texts = (value: string) => toTracingCells(value).map((cell) => cell.text);

describe("원고지 tracing layout", () => {
  it("indents the first paragraph and each new paragraph by one cell", () => {
    const cells = texts("한국\n다음");
    expect(cells.slice(0, 3)).toEqual(["", "한", "국"]);
    expect(cells.slice(25, 28)).toEqual(["", "다", "음"]);
  });
  it("groups Arabic digits in pairs without losing decimal or thousands punctuation", () => {
    expect(texts("2019년 340만 2.5배 3,000명").slice(0, 20)).toEqual([
      "", "20", "19", "년", "", "34", "0", "만", "", "2", ".", "5", "배", "", "3", ",", "00", "0", "명", "",
    ]);
  });
  it("does not leave a word space at the start of a wrapped line", () => {
    expect(texts("가".repeat(24) + " 나")[25]).toBe("나");
  });
  it("puts punctuation alongside the final character instead of starting the next row", () => {
    const cells = toTracingCells("가".repeat(24) + ". 다음");
    expect(cells[24]).toEqual({ text: "가", punctuation: "." });
    expect(cells[25].text).toBe("다");
  });
  it("leaves one space after question/exclamation marks, without duplicating source spaces", () => {
    expect(texts("왜?네!  정말.").slice(0, 10)).toEqual(["", "왜", "?", "", "네", "!", "", "정", "말", "."]);
  });
  it("uses two cells for a dash or ellipsis", () => {
    expect(texts("가―나……다").slice(0, 8)).toEqual(["", "가", "―", "―", "나", "…", "…", "다"]);
  });
  it("keeps every answer character and provides complete rows with at least 300 cells", () => {
    for (const prompt of writingPrompts) {
      const cells = toTracingCells(prompt.modelAnswer);
      expect(cells.length).toBeGreaterThanOrEqual(300);
      expect(cells.length % 25).toBe(0);
      expect(cells.map(c => c.text + c.punctuation).join("")).toBe(prompt.modelAnswer.replace(/\s/g, ""));
    }
  });
});
