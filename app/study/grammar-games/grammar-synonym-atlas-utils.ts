export function compactGrammarPatternLabel(pattern: string) {
  const withEinNeun = pattern.match(/^-\(?(?:으\)?)?ㄴ\/는\s*(.+)$/);
  if (withEinNeun) {
    return `(으)ㄴ/는 ${withEinNeun[1]}`;
  }

  return pattern
    .replace(/^-\(?(?:으\)?)?(?:ㄴ\/는)?\s*/, "")
    .replace(/^-/, "")
    .replace(/^\(?(?:으\)?)?(?:ㄴ\/는)?\s*/, "");
}
