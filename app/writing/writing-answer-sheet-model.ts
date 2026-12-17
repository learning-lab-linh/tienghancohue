export const ANSWER_SHEET_COLUMNS = 25;
export const ANSWER_SHEET_CAPACITY = 300;

type AnswerCell = {
  end: number;
  start: number;
  text: string;
};

function isDigit(character: string) {
  return character >= "0" && character <= "9";
}

function answerCells(value: string): AnswerCell[] {
  const cells: AnswerCell[] = [];
  let offset = 0;

  for (const character of Array.from(value)) {
    const start = offset;
    offset += character.length;
    const previous = cells.at(-1);

    if (isDigit(character) && previous && previous.text.length === 1 && isDigit(previous.text)) {
      previous.text += character;
      previous.end = offset;
      continue;
    }

    cells.push({ end: offset, start, text: character });
  }

  return cells;
}

export function toAnswerCells(value: string): string[] {
  const content = answerCells(value)
    .slice(0, ANSWER_SHEET_CAPACITY)
    .map(cell => cell.text);

  return [...content, ...Array(ANSWER_SHEET_CAPACITY - content.length).fill("")];
}

export function countAnswerCells(value: string) {
  return Math.min(answerCells(value).length, ANSWER_SHEET_CAPACITY);
}

export function answerCellIndexAtTextOffset(value: string, textOffset: number) {
  const safeOffset = Math.max(0, Math.min(textOffset, value.length));
  return Math.min(
    answerCells(value).filter(cell => cell.end <= safeOffset).length,
    ANSWER_SHEET_CAPACITY,
  );
}

export function answerTextOffsetForCell(value: string, cellIndex: number) {
  const cells = answerCells(value);
  return cells[Math.max(0, cellIndex)]?.start ?? value.length;
}

export function fitAnswerSheetValue(value: string) {
  const cells = answerCells(value);
  if (cells.length <= ANSWER_SHEET_CAPACITY) return value;
  return value.slice(0, cells[ANSWER_SHEET_CAPACITY - 1].end);
}
