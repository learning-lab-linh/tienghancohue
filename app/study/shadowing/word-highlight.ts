type HighlightWord = { classList: Pick<DOMTokenList, "add" | "remove"> };
type WordTime = { start: number; end: number };

/** Paint the audio clock's current word in the same animation frame, without
 * reconciling the full transcript through React on every word boundary. */
export function createWordHighlighter(className: string) {
  let current: HighlightWord | undefined;
  function clear() {
    current?.classList.remove(className);
    current = undefined;
  }
  return {
    clear,
    update(words: ArrayLike<HighlightWord>, times: readonly WordTime[], time: number) {
      const index = times.findIndex((word) => time >= word.start && time < word.end);
      const next = index < 0 ? undefined : words[index];
      if (next === current) return;
      clear();
      next?.classList.add(className);
      current = next;
    },
  };
}
