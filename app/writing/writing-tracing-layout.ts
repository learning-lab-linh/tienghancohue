import { ANSWER_SHEET_CAPACITY, ANSWER_SHEET_COLUMNS } from "./writing-answer-sheet-model";

export type TracingCell = { text: string; punctuation: string };

// TOPIK 원고지 사용법: paragraph indents, paired digits and end-of-line punctuation.
// The writing reference is kept as local prompt data; no external document is required at runtime.
export function toTracingCells(value: string): TracingCell[] {
  const cells: TracingCell[] = [];
  const append = (text = "") => cells.push({ text, punctuation: "" });
  const paragraphs = value.trim().split(/\r?\n+/).map(p => p.trim()).filter(Boolean);

  for (const paragraph of paragraphs) {
    while (cells.length % ANSWER_SHEET_COLUMNS) append();
    append(); // The first cell of every paragraph is empty.
    const tokens = paragraph.match(/\d{1,2}|……|[\s\S]/gu) ?? [];
    let needsSpace = false;
    for (const token of tokens) {
      if (/\s/u.test(token)) {
        // A word space is omitted when the previous row is already full.
        if (cells.length % ANSWER_SHEET_COLUMNS && cells.at(-1)?.text) append();
        needsSpace = false;
        continue;
      }
      if (needsSpace && !/^[’”」』)\]}]$/u.test(token)) {
        if (cells.length % ANSWER_SHEET_COLUMNS && cells.at(-1)?.text) append();
        needsSpace = false;
      }
      if (token === "……" || token === "―" || token === "—") {
        const part = token === "……" ? "…" : token;
        append(part);
        append(part);
      } else if (/^[.,:;?!’”」』)\]}]$/u.test(token) && cells.length % ANSWER_SHEET_COLUMNS === 0) {
        cells[cells.length - 1].punctuation += token;
      } else {
        append(token);
      }
      if (token === "?" || token === "!") needsSpace = true;
    }
  }
  const capacity = Math.max(ANSWER_SHEET_CAPACITY, Math.ceil(cells.length / ANSWER_SHEET_COLUMNS) * ANSWER_SHEET_COLUMNS);
  while (cells.length < capacity) append();
  return cells;
}
