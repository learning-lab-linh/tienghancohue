import { describe, expect, it } from "vitest";
import { createWordHighlighter } from "./word-highlight";

function word() {
  const classes = new Set<string>();
  return { classList: { add: (value: string) => classes.add(value), remove: (value: string) => classes.delete(value) }, classes };
}

describe("frame-synchronous word highlight", () => {
  it("switches the visible word immediately at the audio boundary", () => {
    const words = [word(), word()];
    const highlight = createWordHighlighter("spoken");
    const times = [{ start: 1, end: 1.2 }, { start: 1.2, end: 1.5 }];
    highlight.update(words, times, 1);
    expect(words.map((item) => item.classes.has("spoken"))).toEqual([true, false]);
    highlight.update(words, times, 1.2);
    expect(words.map((item) => item.classes.has("spoken"))).toEqual([false, true]);
  });

  it("clears silence and pause, and handles backward seeks and changing sentences", () => {
    const first = [word()];
    const second = [word()];
    const highlight = createWordHighlighter("spoken");
    highlight.update(first, [{ start: 1, end: 2 }], 1.5);
    highlight.update(first, [{ start: 1, end: 2 }], 2);
    expect(first[0].classes.size).toBe(0);
    highlight.update(second, [{ start: 3, end: 4 }], 3.5);
    highlight.update(first, [{ start: 1, end: 2 }], 1);
    expect(second[0].classes.size).toBe(0);
    expect(first[0].classes.has("spoken")).toBe(true);
    highlight.clear();
    expect(first[0].classes.size).toBe(0);
  });
});
