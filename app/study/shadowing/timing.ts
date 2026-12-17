export type PracticeMode = "listen" | "repeat" | "practice";
export type TimedSentence = { start: number; end: number };

export function activeSentenceIndex(sentences: readonly TimedSentence[], time: number) {
  return sentences.findIndex((sentence) => time >= sentence.start && time < sentence.end);
}

export function boundaryAction(time: number, end: number, mode: PracticeMode, paused: boolean) {
  if (paused || time < end || mode === "listen") return null;
  return mode === "repeat" ? "repeat" : "pause";
}

export function shouldAdvanceFilmClip(autoAdvance: boolean, mode: PracticeMode, hasEnded: boolean) {
  return autoAdvance && hasEnded && mode === "listen";
}

export function timestamp(time: number) {
  return `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, "0")}`;
}

function roundTime(value: number) {
  return Math.round(value * 1000) / 1000;
}

/** Estimate per-word karaoke times from a sentence cue. SRT has no real word clock, so weight by character length and leave a little silence at both ends. */
export function karaokeTimes(korean: string, start: number, end: number) {
  const tokens = korean.split(" ").filter(Boolean);
  if (!tokens.length) return [];
  const span = Math.max(0, end - start);
  const lead = Math.min(0.16, span * 0.1);
  const tail = Math.min(0.2, span * 0.14);
  let from = start + lead;
  let to = end - tail;
  if (to - from < 0.08) {
    from = start;
    to = end;
  }
  const weights = tokens.map((token) => Math.max(1, [...token].length));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const usable = to - from;
  let cursor = from;
  return weights.map((weight, index) => {
    const next = index === weights.length - 1 ? end : cursor + usable * (weight / total);
    const slot = { start: roundTime(cursor), end: roundTime(next) };
    cursor = next;
    return slot;
  });
}

export function usesAlignedWordTimes(stored: readonly { start: number; end: number }[] | undefined, wordCount: number) {
  if (!stored || stored.length !== wordCount || wordCount < 2) return false;
  const spans = stored.map((word) => word.end - word.start);
  return Math.max(...spans) - Math.min(...spans) > 0.04;
}

export function wordHighlightTimes(
  korean: string,
  start: number,
  end: number,
  stored?: readonly { start: number; end: number }[],
) {
  const count = korean.split(" ").filter(Boolean).length;
  // Clamped/overlapping ASR slots can make later words unreachable. Keep real
  // onsets when the clock is valid, but stitch gaps so middle words stay lit
  // (Soniox often leaves long silence between 60ms tokens).
  if (stored && stored.length === count && count > 0 && stored.every((word, index) =>
    Number.isFinite(word.start) && Number.isFinite(word.end)
    && word.start >= start && word.end <= end && word.end > word.start
    && (index === 0 || word.start >= stored[index - 1].end)
  )) {
    return stitchWordHighlightGaps(stored, end);
  }
  return karaokeTimes(korean, start, end);
}

/** Bridge short pauses between words without holding one through a long silence. */
export function stitchWordHighlightGaps(stored: readonly { start: number; end: number }[], sentenceEnd: number) {
  return stored.map((word, index) => {
    const nextStart = index < stored.length - 1 ? stored[index + 1].start : sentenceEnd;
    const end = index < stored.length - 1 ? Math.min(nextStart, word.end + 0.75) : sentenceEnd;
    return { start: roundTime(word.start), end: roundTime(Math.max(word.end, end)) };
  });
}
