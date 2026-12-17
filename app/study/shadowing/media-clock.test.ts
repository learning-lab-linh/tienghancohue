import { describe, expect, it } from "vitest";
import { playbackClockTime } from "./media-clock";
import { activeSentenceIndex } from "./timing";

describe("shadowing video clock", () => {
  it("does not advance to the next sentence from a leading video frame", () => {
    const sentences = [
      { start: 1000, end: 1004 },
      { start: 1004, end: 1008 },
    ];
    const audioTime = 1003.2;
    const frame = { mediaTime: 1003.8, observedAt: 1000 };
    const current = activeSentenceIndex(sentences, audioTime);
    expect(current).toBe(0);
    expect(activeSentenceIndex(sentences, playbackClockTime(audioTime, frame, 1040, 1, false, false))).toBe(current);
  });
  it("follows presented frames when currentTime lags on iPhone", () => {
    expect(playbackClockTime(10, { mediaTime: 10.6, observedAt: 1000 }, 1040, 1, false, false)).toBeCloseTo(10.64);
    expect(playbackClockTime(10, { mediaTime: 10.6, observedAt: 1000 }, 1040, 1.25, false, false)).toBeCloseTo(10.65);
  });

  it("uses currentTime for a stale frame, pause, or seek", () => {
    const frame = { mediaTime: 10.6, observedAt: 1000 };
    expect(playbackClockTime(10, frame, 1201, 1, false, false)).toBe(10);
    expect(playbackClockTime(10, frame, 1040, 1, true, false)).toBe(10);
    expect(playbackClockTime(10, frame, 1040, 1, false, true)).toBe(10);
    expect(playbackClockTime(10, null, 1040, 1, false, false)).toBe(10);
    expect(playbackClockTime(20, frame, 1040, 1, false, false)).toBe(20);
    expect(playbackClockTime(2, frame, 1040, 1, false, false)).toBe(2);
  });
});
