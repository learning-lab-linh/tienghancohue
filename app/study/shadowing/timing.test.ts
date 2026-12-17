import { describe, expect, it } from "vitest";
import { activeSentenceIndex, boundaryAction, karaokeTimes, shouldAdvanceFilmClip, usesAlignedWordTimes, wordHighlightTimes } from "./timing";

const sentences = [{ start: 1, end: 2 }, { start: 3, end: 5 }];
describe("shadowing playback", () => {
  it("does not highlight silence or retain a sentence after seeking backward", () => {
    expect(activeSentenceIndex(sentences, 3.5)).toBe(1);
    expect(activeSentenceIndex(sentences, 0)).toBe(-1);
    expect(activeSentenceIndex(sentences, 2.5)).toBe(-1);
  });
  it("uses inclusive starts and exclusive ends", () => {
    expect(activeSentenceIndex(sentences, 1)).toBe(0);
    expect(activeSentenceIndex(sentences, 2)).toBe(-1);
  });
  it("loops only at the selected sentence boundary and never while paused", () => {
    expect(boundaryAction(1.9, 2, "repeat", false)).toBe(null);
    expect(boundaryAction(2, 2, "repeat", false)).toBe("repeat");
    expect(boundaryAction(4, 2, "repeat", true)).toBe(null);
  });
  it("weights karaoke slots by character length and keeps them inside the cue", () => {
    const words = karaokeTimes("야 성빈이뿐이겠어?", 1, 3);
    expect(words).toHaveLength(2);
    expect(words[0].start).toBeGreaterThan(1);
    expect(words[1].end).toBe(3);
    expect(words[1].end - words[1].start).toBeGreaterThan(words[0].end - words[0].start);
  });
  it("pauses in practice mode and continues in listening mode", () => {
    expect(boundaryAction(2.1, 2, "practice", false)).toBe("pause");
    expect(boundaryAction(2.1, 2, "listen", false)).toBe(null);
  });
  it("auto-advances a film only when listening continuously and the clip has ended", () => {
    expect(shouldAdvanceFilmClip(true, "listen", true)).toBe(true);
    expect(shouldAdvanceFilmClip(false, "listen", true)).toBe(false);
    expect(shouldAdvanceFilmClip(true, "repeat", true)).toBe(false);
    expect(shouldAdvanceFilmClip(true, "practice", true)).toBe(false);
    expect(shouldAdvanceFilmClip(true, "listen", false)).toBe(false);
  });
  it("uses stored Soniox word times unchanged", () => {
    expect(usesAlignedWordTimes([{ start: 0, end: 1 }, { start: 1, end: 2 }], 2)).toBe(false);
    expect(usesAlignedWordTimes([{ start: 0, end: 0.3 }, { start: 0.3, end: 2 }], 2)).toBe(true);
    const stored = [
      { start: 11.13, end: 11.55 },
      { start: 11.79, end: 12.27 },
      { start: 12.81, end: 12.87 },
    ];
    expect(wordHighlightTimes("오늘도 아침을 수", 10.5, 14.3, stored)).toEqual([
      { start: 11.13, end: 11.79 },
      { start: 11.79, end: 12.81 },
      { start: 12.81, end: 14.3 },
    ]);
    expect(wordHighlightTimes("야 성빈이뿐이겠어?", 1, 3)).toEqual(karaokeTimes("야 성빈이뿐이겠어?", 1, 3));
  });
  it("keeps middle words lit when Soniox leaves long gaps between short tokens", () => {
    // Miracle in Cell No. 7 style: first/last tokens look fine, middle is ~60ms with silence.
    const korean = "오늘은 그리고 아빠를.";
    const stored = [
      { start: 100, end: 100.36 },
      { start: 100.9, end: 100.96 },
      { start: 101.5, end: 104.2 },
    ];
    const words = wordHighlightTimes(korean, 100, 104.2, stored);
    expect(words).toEqual([
      { start: 100, end: 100.9 },
      { start: 100.9, end: 101.5 },
      { start: 101.5, end: 104.2 },
    ]);
    expect(words[1].end - words[1].start).toBeGreaterThan(0.5);
  });
});

import handsomeGuysData from "./handsome-guys-data.json";

it("aligns every visible Korean word with an interval inside its sentence", () => {
  expect(handsomeGuysData.wordTimes).toHaveLength(handsomeGuysData.sentences.length);
  handsomeGuysData.sentences.forEach((sentence, index) => {
    const words = handsomeGuysData.wordTimes[index];
    expect(words.length).toBeGreaterThan(0);
    expect(words.length).toBeLessThanOrEqual(sentence.korean.split(" ").filter(Boolean).length + 2);
    words.forEach((word) => {
      expect(word.start).toBeGreaterThanOrEqual(sentence.start);
      expect(word.end).toBeLessThanOrEqual(sentence.end);
      expect(word.end).toBeGreaterThanOrEqual(word.start);
    });
  });
});

it("falls back when film word times overlap and crowd the last words into the cue end", () => {
  // Equal slots for the last two words used to prevent highlighting the final word.
  const korean = "전기차로 개조했더니 확실히 조용하시죠.";
  const stored = [
    { start: 117.63, end: 117.69 },
    { start: 121.83, end: 122.01 },
    { start: 122.01, end: 122.05 },
    { start: 122.01, end: 122.05 },
  ];
  const words = wordHighlightTimes(korean, 117.63, 122.05, stored);
  expect(words).toEqual(karaokeTimes(korean, 117.63, 122.05));
  expect(words[1].start).toBeLessThan(120);
  expect(words[3].start).toBeGreaterThanOrEqual(words[2].end);
});

it("does not keep a word highlighted through a long silence inside a film cue", () => {
  const words = wordHighlightTimes("야 지금 야", 4847.25, 5016.45, [
    { start: 4847.25, end: 4847.37 },
    { start: 4847.49, end: 4847.73 },
    { start: 5016.27, end: 5016.45 },
  ]);
  expect(words[1].end).toBeLessThan(4849);
  expect(words[2].start).toBe(5016.27);
});

it("rejects non-finite, empty and out-of-cue word intervals", () => {
  for (const stored of [
    [{ start: NaN, end: 2 }],
    [{ start: 1, end: Infinity }],
    [{ start: 2, end: 2 }],
    [{ start: 0, end: 2 }],
    [{ start: 1, end: 4 }],
  ]) {
    expect(wordHighlightTimes("안녕", 1, 3, stored)).toEqual(karaokeTimes("안녕", 1, 3));
  }
});
