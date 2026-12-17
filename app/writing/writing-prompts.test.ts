import { describe, expect, it } from "vitest";
import { countAnswerCells } from "./writing-answer-sheet-model";
import { writingPrompts } from "./writing-prompts";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

describe("writingPrompts", () => {
  it("contains every archived TOPIK II question 53 used by the app", () => {
    expect(writingPrompts.map((prompt) => prompt.examId)).toEqual([
      "102", "101", "100", "99", "98", "97", "96", "91", "83", "64", "60", "52", "47", "41", "37", "36", "35",
    ]);
  });

  it("keeps exam ids unique and provides complete practice metadata", () => {
    expect(new Set(writingPrompts.map((prompt) => prompt.examId)).size).toBe(writingPrompts.length);

    for (const prompt of writingPrompts) {
      expect(prompt.title.length).toBeGreaterThan(0);
      expect(prompt.summary.length).toBeGreaterThan(0);
      expect(prompt.sourceUrl).toMatch(/^https:\/\//);
      expect(["official", "reconstructed"]).toContain(prompt.sourceKind);
      expect(prompt.materials.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("marks only the reconstructed 102nd prompt as reconstructed", () => {
    expect(writingPrompts.filter((prompt) => prompt.sourceKind === "reconstructed").map((prompt) => prompt.examId)).toEqual(["102"]);
  });

  it("provides a complete chart image for the reconstructed 102nd prompt", () => {
    expect(writingPrompts.find((prompt) => prompt.examId === "102")?.imagePath).toBe("/writing/q53/102.webp");
  });

  it("provides the official chart image for the 35th prompt", () => {
    expect(writingPrompts.find((prompt) => prompt.examId === "35")?.imagePath).toBe("/writing/q53/35.webp");
  });

  it("provides the supplied chart image for the 97th prompt", () => {
    const climate = writingPrompts.find((prompt) => prompt.examId === "97");

    expect(climate?.imagePath).toBe("/writing/q53/97.webp");
    expect(existsSync(join(process.cwd(), "public/writing/q53/97.webp"))).toBe(true);
  });

  it("provides a sourced model answer for every prompt", () => {
    for (const prompt of writingPrompts) {
      expect(prompt.modelAnswer.length).toBeGreaterThan(150);
      expect(prompt.answerSourceUrl).toMatch(/^https:\/\//);
      expect(["official", "reference"]).toContain(prompt.answerKind);
    }
  });

  it("does not present reconstructed or unofficial material as an official answer", () => {
    expect(writingPrompts.filter((prompt) => prompt.answerKind === "reference").map((prompt) => prompt.examId)).toEqual(["102", "101", "100", "99", "98", "97", "96", "47"]);
  });

  it("keeps the souvenir revenue rise, buyer split, and both causes for the 101st prompt", () => {
    const souvenirs = writingPrompts.find((prompt) => prompt.examId === "101");

    expect(souvenirs?.year).toBe(2025);
    expect(souvenirs?.imagePath).toBe("/writing/q53/101.webp");
    expect(existsSync(join(process.cwd(), "public/writing/q53/101.webp"))).toBe(true);
    expect(countAnswerCells(souvenirs?.modelAnswer ?? "")).toBeGreaterThanOrEqual(200);
    expect(countAnswerCells(souvenirs?.modelAnswer ?? "")).toBeLessThanOrEqual(300);
    expect(souvenirs?.modelAnswer).toContain("2022년 72억 원에서 2024년 223억 원으로 약 3배 증가하였다");
    expect(souvenirs?.modelAnswer).toContain("한국인의 기념품 매출액은 3배 증가하였고 외국인은 4배 증가한 것으로 나타났다");
    expect(souvenirs?.modelAnswer).toContain("기념으로 만든 고급 기념품이 증가하였고");
    expect(souvenirs?.modelAnswer).toContain("전통미를 살린 독특한 기념품이 늘어나면서 소장 욕구가 증가했기 때문이다");
    expect(souvenirs?.analysis?.steps).toHaveLength(4);
    expect(souvenirs?.analysis?.formulas).toHaveLength(9);
    expect(souvenirs?.analysis?.answerFrame).toEqual([
      "○○에서 △△에 대해 조사한 자료에 따르면,",
      "A는 X에서 Y로 약 N배 증가하였다.",
      "이를 ○○별로 보면",
      "A는 N배 증가하였고 B는 N배 증가한 것으로 나타났다.",
      "이러한 변화는",
      "○○가 증가하였고,",
      "△△가 늘어나면서 □□가 증가했기 때문이다.",
    ]);
  });

  it("keeps the revenue rise, genre shares, and both causes for the 100th prompt", () => {
    const studios = writingPrompts.find((prompt) => prompt.examId === "100");

    expect(studios?.year).toBe(2025);
    expect(studios?.imagePath).toBe("/writing/q53/100.webp");
    expect(existsSync(join(process.cwd(), "public/writing/q53/100.webp"))).toBe(true);
    expect(countAnswerCells(studios?.modelAnswer ?? "")).toBeGreaterThanOrEqual(200);
    expect(countAnswerCells(studios?.modelAnswer ?? "")).toBeLessThanOrEqual(300);
    expect(studios?.modelAnswer).toContain("2014년 6천억 원에서 2024년 5조 3천억 원으로 약 9배 증가하였다");
    expect(studios?.modelAnswer).toContain("드라마의 매출액 비율은 28%에서 85%로 약 3배 증가한 반면");
    expect(studios?.modelAnswer?.match(/예능과 기타의[^.]*/)?.[0]).toBe("예능과 기타의 비율은 감소하였다");
    expect(studios?.modelAnswer).toContain("글로벌 동영상 플랫폼이 확산되면서 한국 드라마의 시청 수가 증가하였고");
    expect(studios?.modelAnswer).toContain("해외 수요 증가로 해외 방송사로의 수출이 확대되었기 때문이다");
    expect(studios?.analysis?.steps).toHaveLength(4);
    expect(studios?.analysis?.formulas).toHaveLength(9);
    expect(studios?.analysis?.answerFrame).toEqual([
      "○○에 대한 자료에 따르면,",
      "A는 X에서 Y로 약 N배 증가하였다.",
      "이를 ○○별로 보면",
      "A의 비율은 X%에서 Y%로 증가한 반면,",
      "B와 C의 비율은 감소하였다.",
      "이러한 변화는",
      "○○하면서 △△가 증가하였고,",
      "□□의 증가로 ◇◇가 확대되었기 때문이다.",
    ]);
  });

  it("keeps the total rise, age comparison, and both causes for the 99th prompt", () => {
    const baseball = writingPrompts.find((prompt) => prompt.examId === "99");

    expect(baseball?.year).toBe(2025);
    expect(baseball?.imagePath).toBe("/writing/q53/99.webp");
    expect(existsSync(join(process.cwd(), "public/writing/q53/99.webp"))).toBe(true);
    expect(countAnswerCells(baseball?.modelAnswer ?? "")).toBeGreaterThanOrEqual(200);
    expect(countAnswerCells(baseball?.modelAnswer ?? "")).toBeLessThanOrEqual(300);
    expect(baseball?.modelAnswer).toContain("2022년 640만 명에서 2024년 1,090만 명으로 약 1.7배 증가하였다");
    expect(baseball?.modelAnswer).toContain("20~30대 관람객 수는 2배 증가하였고 40~50대는 1.2배 증가하였다");
    expect(baseball?.modelAnswer).toContain("응원하는 문화가 인기를 얻으면서 젊은 층 관람객이 증가하였고");
    expect(baseball?.modelAnswer).toContain("미디어 노출이 늘어나면서 신규 팬층이 형성되었기 때문이다");
    expect(baseball?.analysis?.steps).toHaveLength(4);
    expect(baseball?.analysis?.formulas).toHaveLength(9);
    expect(baseball?.analysis?.answerFrame).toEqual([
      "○○에서 △△에 대해 조사한 자료에 따르면,",
      "A는 X에서 Y로 약 N배 증가하였다.",
      "이를 ○○별로 보면",
      "A는 N배 증가하였고 B는 N배 증가하였다.",
      "이러한 변화는",
      "○○하면서 △△가 증가하였고,",
      "□□하면서 ◇◇가 형성되었기 때문이다.",
    ]);
  });

  it("keeps the total rise, genre split, novel surge, and both causes for the 98th prompt", () => {
    const literature = writingPrompts.find((prompt) => prompt.examId === "98");

    expect(literature?.year).toBe(2024);
    expect(literature?.imagePath).toBe("/writing/q53/98.webp");
    expect(existsSync(join(process.cwd(), "public/writing/q53/98.webp"))).toBe(true);
    expect(countAnswerCells(literature?.modelAnswer ?? "")).toBeGreaterThanOrEqual(200);
    expect(countAnswerCells(literature?.modelAnswer ?? "")).toBeLessThanOrEqual(300);
    expect(literature?.modelAnswer).toContain("2014년 53편에서 2024년 205편으로 약 4배 증가하였다");
    expect(literature?.modelAnswer?.match(/시와 희곡의[^,]+/)?.[0]).toBe("시와 희곡의 해외 출판 수도 증가하였으며");
    expect(literature?.modelAnswer).toContain("특히 소설은 40편에서 155편으로 크게 증가하였다");
    expect(literature?.modelAnswer).toContain("해외 문학상 수상이 증가하면서 해외 독자가 늘어났고");
    expect(literature?.modelAnswer).toContain("번역 지원도 확대되었기 때문이다");
    expect(literature?.analysis?.steps).toHaveLength(5);
    expect(literature?.analysis?.formulas).toHaveLength(9);
    expect(literature?.analysis?.answerFrame).toEqual([
      "자료에 따르면",
      "A는 X에서 Y로 약 N배 증가하였다.",
      "이를 ○○별로 보면",
      "A와 B도 증가하였으며,",
      "특히 C는 X에서 Y로 크게 증가하였다.",
      "이러한 변화는",
      "○○가 증가하면서 △△가 늘어났고",
      "□□도 확대되었기 때문이다.",
    ]);
  });

  it("keeps the climate forecast, expected problems, solution, and analysis for the 97th prompt", () => {
    const climate = writingPrompts.find((prompt) => prompt.examId === "97");

    expect(climate?.year).toBe(2024);
    expect(climate?.modelAnswer).toContain("1900년 13.8도에서 2023년 14.9도로 상승하였으며");
    expect(climate?.modelAnswer).toContain("2100년에는 17.5도까지 상승할 것으로 예상된다");
    expect(climate?.modelAnswer).toContain("폭염과 홍수 등의 발생률이 2배 이상 증가하고");
    expect(climate?.modelAnswer).toContain("화석 연료의 사용을 줄여 온실가스를 감소시켜야 한다");
    expect(climate?.analysis?.steps).toHaveLength(6);
    expect(climate?.analysis?.formulas).toHaveLength(10);
    expect(climate?.analysis?.answerFrame).toEqual([
      "자료에 따르면",
      "A에서 B로 상승하였으며",
      "C까지 상승할 것으로 예상된다.",
      "이에 따라",
      "N배 이상 증가하고",
      "~로 인해 문제가 심화될 것으로 보인다.",
      "이러한 문제를 해결하기 위해서는",
      "~을 줄여 ~을 감소시켜야 한다.",
    ]);
  });

  it("keeps the age-rank reversal and both causes in the 102nd prompt", () => {
    const camping = writingPrompts.find((prompt) => prompt.examId === "102");

    expect(camping?.modelAnswer).toContain("2019년에는 20~30대가 1위를 차지하였고 40~50대가 2위로 나타났다");
    expect(camping?.modelAnswer).toContain("이와 달리 2024년에는 40~50대가 1위를 차지하였고 20~30대가 2위로 나타났다");
    expect(camping?.modelAnswer).toContain("캠핑 장비의 고급화와 캠핑장 대여료 증가로 인해 경제력이 요구되었고");
    expect(camping?.modelAnswer).toContain("자녀와의 여가 활동을 위한 가족 단위 캠핑이 증가하였기 때문이다");
  });

  it("keeps the marathon analysis on the 96th prompt", () => {
    const marathon = writingPrompts.find((prompt) => prompt.examId === "96");
    const convenienceStores = writingPrompts.find((prompt) => prompt.examId === "91");

    expect(marathon?.modelAnswer).toContain("인주시 마라톤 대회 참가자 수의 변화");
    expect(marathon?.modelAnswer).toContain("2013년 40만 명에서 2023년 100만 명으로 약 2.5배 증가하였다");
    expect(convenienceStores?.modelAnswer).not.toContain("마라톤");
  });

  it("provides step-by-step analysis for the 102nd and 96th prompts", () => {
    const camping = writingPrompts.find((prompt) => prompt.examId === "102");
    const marathon = writingPrompts.find((prompt) => prompt.examId === "96");

    expect(camping?.analysis?.steps).toHaveLength(4);
    expect(camping?.analysis?.formulas).toHaveLength(9);
    expect(camping?.analysis?.steps[2].example).toContain("이와 달리 2024년에는 40~50대가 1위를 차지하였고");
    expect(marathon?.analysis?.steps).toHaveLength(4);
    expect(marathon?.analysis?.formulas).toHaveLength(7);
    expect(marathon?.analysis?.steps[2].example).toContain("20~30대 참가자 수는 4배 증가하였고");
  });

  it("keeps prompt analysis collapsed until the learner opens it", () => {
    const practice = readFileSync(join(process.cwd(), "app/writing/writing-practice.tsx"), "utf8");

    expect(practice).toContain("prompt.analysis");
    expect(practice).toContain('<details className="writing-prompt-analysis"');
    expect(practice).toMatch(/<details(?=[^>]*writing-prompt-analysis)(?![^>]*\bopen\b)[^>]*>/);
    expect(practice).toContain("Phân tích đề");
    expect(practice).toContain("Nhấn để xem");
    expect(practice).toContain("Nhấn để ẩn");
    expect(practice).toContain("Khung của đáp án mẫu");
    expect(practice).toContain("Công thức cần nhớ");
  });

  it("provides a prompt-specific N1–N3 hint for every exercise", () => {
    for (const prompt of writingPrompts) {
      expect(prompt.openingHint.n3.length).toBeGreaterThan(0);
      expect(prompt.openingHint.sentence.length).toBeGreaterThan(10);
    }
  });

  it("covers the body and conclusion variables in the in-exercise hint", () => {
    const practice = readFileSync(join(process.cwd(), "app/writing/writing-practice.tsx"), "utf8");

    for (const label of ["T1 · T2", "A · B", "G1 · G2", "C1 · C2", "F"]) {
      expect(practice).toContain(label);
    }
    expect(practice).toContain("Thân bài · Lấy và so sánh số liệu");
    expect(practice).toContain("Kết bài · Nguyên nhân hoặc dự báo");
  });

  it("teaches learners how to identify the formula variables before writing", () => {
    const practice = readFileSync(join(process.cwd(), "app/writing/writing-practice.tsx"), "utf8");

    for (const label of ["N1", "N2", "N3", "T1", "T2", "A", "B", "C1", "C2", "F"]) {
      expect(practice).toContain(label);
    }
    expect(practice).toContain("결혼문화연구소에서");
    expect(practice).toContain("20대 이상 성인 남녀 3,000명을 대상으로");
  });

  it("separates the writing guide from the practice workspace", () => {
    const practice = readFileSync(join(process.cwd(), "app/writing/writing-practice.tsx"), "utf8");

    expect(practice).toContain('useState<"guide" | "practice">("guide")');
    expect(practice).toContain("Bắt đầu luyện viết");
    expect(practice).toContain("Xem lại hướng dẫn");
  });

  it("links the plain written-style reminder to its dedicated lesson", () => {
    const practice = readFileSync(join(process.cwd(), "app/writing/writing-practice.tsx"), "utf8");
    const lesson = readFileSync(join(process.cwd(), "app/writing/plain-style/page.tsx"), "utf8");

    expect(practice.match(/href="\/writing\/plain-style"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(lesson).toContain("Động từ có patchim");
    expect(lesson).toContain("Động từ không có patchim");
    expect(lesson).toContain("Tính từ và danh từ");
    expect(lesson).toContain("Không trộn với -습니다");
  });
});
