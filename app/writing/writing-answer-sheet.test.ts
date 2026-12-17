import { describe, expect, it } from "vitest";
import {
  ANSWER_SHEET_CAPACITY,
  ANSWER_SHEET_COLUMNS,
  answerCellIndexAtTextOffset,
  answerTextOffsetForCell,
  countAnswerCells,
  fitAnswerSheetValue,
  toAnswerCells,
} from "./writing-answer-sheet-model";

describe("TOPIK writing answer sheet", () => {
  it("uses the official 25-column, 300-cell layout", () => {
    expect(ANSWER_SHEET_COLUMNS).toBe(25);
    expect(ANSWER_SHEET_CAPACITY).toBe(300);
    expect(toAnswerCells("")).toHaveLength(300);
  });

  it("places Korean text into individual cells", () => {
    const cells = toAnswerCells("자료에 따르면");

    expect(cells.slice(0, 7)).toEqual(["자", "료", "에", " ", "따", "르", "면"]);
  });

  it("places two consecutive digits in each cell", () => {
    const cells = toAnswerCells("123가45");

    expect(cells.slice(0, 4)).toEqual(["12", "3", "가", "45"]);
    expect(countAnswerCells("123가45")).toBe(4);
  });

  it("maps the text cursor to grouped number cells", () => {
    const value = "가12나3";

    expect(answerCellIndexAtTextOffset(value, 2)).toBe(1);
    expect(answerCellIndexAtTextOffset(value, 3)).toBe(2);
    expect(answerTextOffsetForCell(value, 1)).toBe(1);
    expect(answerTextOffsetForCell(value, 2)).toBe(3);
  });

  it("fits content by answer cells rather than raw characters", () => {
    const sixHundredDigits = "1".repeat(600);

    expect(fitAnswerSheetValue(sixHundredDigits)).toBe(sixHundredDigits);
    expect(fitAnswerSheetValue(`${sixHundredDigits}2`)).toBe(sixHundredDigits);
  });

  it("never renders content beyond the answer sheet", () => {
    expect(toAnswerCells("가".repeat(301)).filter(Boolean)).toHaveLength(300);
  });
});
