import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isImmersiveRoute } from "../../immersive-route";
import { OfficialIbtTutorial } from "./official-ibt-tutorial";
import { officialIbtTutorial } from "./official-ibt-tutorial-data";

describe("official TOPIK IBT tutorial", () => {
  it("reserves the IBT route for the uninterrupted official exam UI", () => {
    expect(isImmersiveRoute("/study/ibt")).toBe(true);
    expect(isImmersiveRoute("/study")).toBe(false);
  });

  it("does not load the paper-exam repository on the IBT route", () => {
    const pageSource = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");

    expect(pageSource).toContain("officialIbtTutorial");
    expect(pageSource).not.toContain("getExam(");
    expect(pageSource).not.toContain("getExamCatalog(");
  });

  it("uses the official IBT tutorial instead of a paper exam", () => {
    expect(officialIbtTutorial.sourceUrl).toBe(
      "https://www.topik.go.kr/asset/vendor/tutorial/exam2/login.html",
    );
    expect(officialIbtTutorial.informationUrl).toBe(
      "https://www.topik.go.kr/TWSTDY/TWSTDY0210.do",
    );
  });

  it("embeds the complete official experience without recreating its protected questions", () => {
    const html = renderToStaticMarkup(<OfficialIbtTutorial tutorial={officialIbtTutorial} />);

    expect(html).toContain("<iframe");
    expect(html).toContain("https://www.topik.go.kr/asset/vendor/tutorial/exam2/login.html");
    expect(html).toContain('allow="autoplay"');
    expect(html).toContain('title="TOPIK II IBT 체험"');
    expect(html).not.toContain("[13~14]");
    expect(html).not.toContain("TOPIK LAB");
    expect(html).not.toContain("Luyện tập 15 câu");
    expect(html).not.toContain("Thi thật toàn bộ đề");
  });
});
