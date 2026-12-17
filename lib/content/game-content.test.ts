import { expect, it } from "vitest";
import { buildAntonymRound, buildSynonymRound } from "@/app/study/games/vocabulary-game-data";
import { buildGrammarMeaningRound } from "@/app/study/grammar-games/grammar-game-data";

it("uses repository-supplied game banks instead of bundled defaults", () => {
  const pairs = Array.from({ length: 4 }, (_, i) => ({ term: `remote-${i}`, meaning: `meaning-${i}`, antonym: `opposite-${i}`, antonymMeaning: `other-${i}` }));
  expect(buildAntonymRound(0, () => 0.5, [], pairs).prompt).toBe("remote-0");
  const groups = pairs.map(p => ({ term: p.term, meaning: p.meaning, explanation: "remote", synonyms: [p.antonym] }));
  expect(buildSynonymRound(0, () => 0.5, [], groups).answer).toBe("opposite-0");
  const patterns = pairs.map((p, id) => ({ id, term: p.term, meaning: p.meaning, tip: "tip", example: "example" }));
  expect(buildGrammarMeaningRound(0, () => 0.5, [], patterns).prompt).toBe("remote-0");
});
