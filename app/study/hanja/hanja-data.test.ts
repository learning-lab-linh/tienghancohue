import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildHanjaGameWords, buildHanjaQuestion, compoundsForSyllable, filterHanjaDictionary, filterHanjaFamilies, formatHanjaPrompt, hanjaFamilies, hanjaGameWords, nextHanjaFamilyId, progressPercent, verifiedHanjaDictionary } from "./hanja-data";
import { studyHanjaHref, studyHanjaLibraryHref } from "../../exam-route";
import dictionaryData from "../../data/hanja-2236.json";

describe("Hán–Hàn learning data", () => {
  it("ships a useful starter curriculum", () => {
    expect(hanjaFamilies).toHaveLength(12);
    expect(hanjaFamilies.every((family) => family.words.length >= 4)).toBe(true);
  });

  it("finds a family by Korean syllable, Sino-Vietnamese reading, or word", () => {
    expect(filterHanjaFamilies(hanjaFamilies, "국").map((item) => item.syllable)).toContain("국");
    expect(filterHanjaFamilies(hanjaFamilies, "quốc").map((item) => item.syllable)).toContain("국");
    expect(filterHanjaFamilies(hanjaFamilies, "국제").map((item) => item.syllable)).toContain("국");
  });

  it("turns verified dictionary rows into unique Korean–Sino game words", () => {
    expect(hanjaGameWords.length).toBeGreaterThanOrEqual(1900);
    expect(hanjaGameWords.every((word) => word.term.length >= 2)).toBe(true);
    expect(hanjaGameWords.some((word) => word.term === "차")).toBe(false);
    expect(hanjaGameWords[0]).toEqual({ term: "가공", reading: "Gia công" });
    expect(buildHanjaGameWords([
      { index: 1, korean: "가능", sinoVietnamese: "Khả năng", suspicious: false },
      { index: 2, korean: "가능", sinoVietnamese: "Khả năng", suspicious: false },
      { index: 3, korean: "가짜", sinoVietnamese: "Giả", suspicious: true },
      { index: 4, korean: "차", sinoVietnamese: "Trà", suspicious: false },
    ])).toEqual([{ term: "가능", reading: "Khả năng" }]);
  });

  it("builds a four-choice question with one correct answer", () => {
    const question = buildHanjaQuestion(hanjaFamilies, "guk");
    expect(question.options).toHaveLength(4);
    expect(question.options).toContain(question.answer);
    expect(question.word).toBe("국가");
    expect(question.sinoReading).toBe("Quốc gia");
  });

  it("never reveals the Sino-Vietnamese answer in the question prompt", () => {
    const question = buildHanjaQuestion(hanjaFamilies, "guk");
    expect(formatHanjaPrompt(question.word)).toBe("국가 nghĩa là gì?");
    expect(formatHanjaPrompt(question.word)).not.toContain(question.sinoReading);
  });

  it("calculates completed curriculum percentage", () => {
    expect(progressPercent(["guk", "ga", "gwan"], hanjaFamilies)).toBe(25);
  });

  it("moves to the next family and wraps after the final family", () => {
    expect(nextHanjaFamilyId(hanjaFamilies, hanjaFamilies[0].id)).toBe(hanjaFamilies[1].id);
    expect(nextHanjaFamilyId(hanjaFamilies, hanjaFamilies.at(-1)?.id ?? "")).toBe(hanjaFamilies[0].id);
  });

  it("searches the full dictionary in Korean and Vietnamese", () => {
    const entries = [{ index: 1, korean: "가공", sinoVietnamese: "Gia công" }, { index: 2, korean: "가치", sinoVietnamese: "Giá trị" }];
    expect(filterHanjaDictionary(entries, "가치")).toEqual([entries[1]]);
    expect(filterHanjaDictionary(entries, "gia cong")).toEqual([entries[0]]);
  });

  it("publishes only verified OCR rows from the licensed dictionary", () => {
    expect(verifiedHanjaDictionary.length).toBe(dictionaryData.summary.verified);
    expect(new Set(verifiedHanjaDictionary.map((entry) => entry.index)).size).toBe(verifiedHanjaDictionary.length);
    expect(verifiedHanjaDictionary.length).toBeGreaterThan(2000);
  });

  it("lists every verified compound that contains the selected syllable", () => {
    const guk = compoundsForSyllable(dictionaryData.entries, "국", hanjaFamilies[0].words);
    const koreans = guk.map((word) => word.korean);

    expect(koreans).toEqual(expect.arrayContaining(["국가", "국제", "외국", "약국"]));
    expect(koreans.every((korean) => korean.includes("국") && korean.length >= 2)).toBe(true);
    expect(koreans).not.toContain("가능");
    expect(guk.length).toBeGreaterThan(4);
    expect(guk.find((word) => word.korean === "국가")?.meaning).toBe("quốc gia, đất nước");
    expect(compoundsForSyllable([
      { index: 1, korean: "국가", sinoVietnamese: "Quốc gia" },
      { index: 2, korean: "가능", sinoVietnamese: "Khả năng" },
      { index: 3, korean: "국", sinoVietnamese: "Quốc" },
      { index: 4, korean: "약국", sinoVietnamese: "Dược cục", suspicious: true },
    ], "국").map((word) => word.korean)).toEqual(["국가"]);
  });

  it("opens the 2.236-word dictionary as a dedicated Hán–Hàn library page", () => {
    const libraryPage = readFileSync(join(process.cwd(), "app/study/hanja/library/page.tsx"), "utf8");
    const libraryView = readFileSync(join(process.cwd(), "app/study/hanja/hanja-dictionary-browse.tsx"), "utf8");
    const learning = readFileSync(join(process.cwd(), "app/study/hanja/hanja-learning.tsx"), "utf8");

    expect(studyHanjaHref()).toBe("/study/hanja");
    expect(studyHanjaLibraryHref()).toBe("/study/hanja/library");
    expect(libraryPage).toContain("Thư viện Hán–Hàn");
    expect(libraryView).toContain('name="hanja-dictionary-search"');
    expect(learning).not.toContain('name="hanja-dictionary-search"');
    expect(learning).toContain("compoundsForSyllable");
  });

  it("keeps compound Korean words on one horizontal line when highlighting the root", () => {
    const learning = readFileSync(join(process.cwd(), "app/study/hanja/hanja-learning.tsx"), "utf8");
    const styles = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

    expect(learning).toContain('className="hanja-word-reading"');
    expect(learning).not.toContain("<span key={`${korean}-${index}`}>");
    expect(styles).toContain(".hanja-word-reading");
    expect(styles).not.toContain(".hanja-word-family article > div span { display: block;");
  });
});
