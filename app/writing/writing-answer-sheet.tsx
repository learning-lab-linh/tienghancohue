"use client";

import { useEffect, useRef, useState } from "react";
import {
  answerCellIndexAtTextOffset,
  answerTextOffsetForCell,
  fitAnswerSheetValue,
  toAnswerCells,
} from "./writing-answer-sheet-model";

type WritingAnswerSheetProps = {
  value: string;
  onChange: (value: string) => void;
};

export function WritingAnswerSheet({ value, onChange }: WritingAnswerSheetProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [cursor, setCursor] = useState(answerCellIndexAtTextOffset(value, value.length));
  const cells = toAnswerCells(value);

  useEffect(() => setCursor(answerCellIndexAtTextOffset(value, value.length)), [value]);

  const focusCell = (index: number) => {
    const position = answerTextOffsetForCell(value, index);
    inputRef.current?.focus();
    inputRef.current?.setSelectionRange(position, position);
    setCursor(answerCellIndexAtTextOffset(value, position));
  };

  return (
    <div className="writing-answer-sheet">
      <div className="writing-answer-instruction">
        <strong>53</strong>
        <span>아래 빈칸에 200자에서 300자 이내로 작문하십시오. (띄어쓰기 포함)</span>
      </div>
      <div className="writing-answer-grid" aria-hidden="true">
        {cells.map((character, index) => {
          const count = index + 1;
          return (
            <button
              className={cursor === index ? "is-cursor" : undefined}
              data-count={count % 50 === 0 ? count : undefined}
              key={index}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => focusCell(index)}
              tabIndex={-1}
              type="button"
            >
              {character === " " ? " " : character}
            </button>
          );
        })}
      </div>
      <span className="writing-answer-watermark" aria-hidden="true">53</span>
      <textarea
        aria-describedby="writing-count-help"
        aria-label="Viết câu trả lời bằng tiếng Hàn, tối đa 300 ô"
        className="writing-answer-input"
        onChange={(event) => {
          const nextValue = fitAnswerSheetValue(event.target.value);
          onChange(nextValue);
          setCursor(answerCellIndexAtTextOffset(nextValue, event.target.selectionStart));
        }}
        onKeyUp={(event) => setCursor(answerCellIndexAtTextOffset(value, event.currentTarget.selectionStart))}
        onSelect={(event) => setCursor(answerCellIndexAtTextOffset(value, event.currentTarget.selectionStart))}
        placeholder="자료에 따르면 …"
        ref={inputRef}
        spellCheck={false}
        value={value}
      />
    </div>
  );
}
