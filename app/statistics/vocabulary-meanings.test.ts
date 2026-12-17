import { describe, expect, it } from "vitest";
import { keepVocabularyWithMeanings, vocabularyMeaning } from "./vocabulary-meanings";

describe("keepVocabularyWithMeanings", () => {
  it("drops dictionary hits whose headword is a different word", () => {
    const result = keepVocabularyWithMeanings(
      [
        { term: "가서" },
        { term: "하면" },
        { term: "내가" },
        { term: "만드" },
        { term: "위한" },
      ],
      (term) =>
        ({
          가서: { headword: "다가서다", meaning: "đến gần" },
          하면: { headword: "왜냐하면", meaning: "bởi vì" },
          내가: { headword: "내가다", meaning: "mang ra" },
          만드: { headword: "곤드레만드레", meaning: "say bí tỉ" },
          위한: { headword: "-기 위한", meaning: "để, nhằm, dành cho" },
        })[term],
    );

    expect(result).toEqual([]);
  });

  it("keeps conjugated forms whose lemma is the dictionary headword", () => {
    const result = keepVocabularyWithMeanings(
      [
        { term: "많은" },
        { term: "갑니다" },
        { term: "다양한" },
        { term: "됩니다" },
      ],
      (term) =>
        ({
          많은: { headword: "많다", meaning: "nhiều" },
          갑니다: { headword: "가다", meaning: "đi" },
          다양한: { headword: "다양하다", meaning: "đa dạng" },
          됩니다: { headword: "되다", meaning: "trở thành, được" },
        })[term],
    );

    expect(result.map((item) => item.term)).toEqual(["많은", "갑니다", "다양한", "됩니다"]);
  });
});

describe("vocabularyMeaning data", () => {
  it("gives 한번 the meaning 'một lần', not an intensifier", () => {
    const entry = vocabularyMeaning("한번");
    expect(entry?.meaning).toMatch(/một lần/i);
    expect(entry?.meaning).not.toMatch(/rất/);
  });

  it("does not treat 하지 as the solar term Hạ chí", () => {
    expect(vocabularyMeaning("하지")?.meaning ?? "").not.toMatch(/Hạ chí/i);
  });
});
