import { describe, expect, it } from "vitest";
import { flowHref, statisticsHref, studyAnalyzeHref, studyHanjaHref, studyHanjaLibraryHref, studyHref, studyPracticeHref, studyPracticePlayHref, studyTypeHref, studyTypesHref } from "./exam-route";

describe("exam routes", () => {
  it("builds study, analysis, and exam hrefs", () => {
    expect(studyHref()).toBe("/study");
    expect(studyHanjaHref()).toBe("/study/hanja");
    expect(studyHanjaLibraryHref()).toBe("/study/hanja/library");
    expect(studyAnalyzeHref("102", "TOPIK II", "읽기")).toBe(
      "/study/analyze?exam=102&level=2&section=reading",
    );
    expect(studyTypesHref("TOPIK II", "읽기")).toBe(
      "/study/types?level=2&section=reading",
    );
    expect(studyTypeHref("TOPIK I", "듣기", 1)).toBe(
      "/study/types/1?level=1&section=listening",
    );
    expect(studyPracticeHref()).toBe("/study/practice");
    expect(studyPracticePlayHref("TOPIK II", "읽기", 3)).toBe(
      "/study/practice/play?level=2&section=reading&type=3",
    );
    expect(flowHref("start", "102", "TOPIK I", "듣기")).toBe(
      "/start?level=1&section=listening&exam=102",
    );
    expect(statisticsHref("grammar", "96", "TOPIK II", "reading")).toBe(
      "/statistics?kind=grammar&exam=96&level=TOPIK+II&section=reading",
    );
  });
});
