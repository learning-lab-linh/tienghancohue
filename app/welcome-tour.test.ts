import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  shouldStartWelcomeTour,
  welcomeTourDone,
  welcomeTourOptions,
  welcomeTourSteps,
  welcomeTourStepsFor,
  welcomeTourStorageKey,
} from "./welcome-tour";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("first-visit welcome tour", () => {
  it("starts only until the visitor finishes or skips the tour", () => {
    expect(shouldStartWelcomeTour(null)).toBe(true);
    expect(shouldStartWelcomeTour("")).toBe(true);
    expect(shouldStartWelcomeTour(welcomeTourDone)).toBe(false);
    expect(shouldStartWelcomeTour(null, false)).toBe(false);
    expect(shouldStartWelcomeTour(null, true, false)).toBe(false);
    expect(welcomeTourStorageKey).toBe("topik-welcome-tour");
  });

  it("walks the main catalog landmarks in Vietnamese", () => {
    expect(welcomeTourSteps.map((step) => step.popover.title)).toEqual([
      "Chào mừng đến TOPIK",
      "Về trang chủ",
      "Menu học tập",
      "Luyện đề thi",
      "Học có lộ trình",
      "Game từ vựng",
    ]);
    expect(welcomeTourOptions()).toMatchObject({
      showProgress: true,
      nextBtnText: "Tiếp",
      doneBtnText: "Xong",
      skipMissingElement: true,
      showButtons: ["next", "close"],
    });
    const home = new Set(['[data-tour="home"]', '[data-tour="menu"]', '[data-tour="exams"]']);
    expect(
      welcomeTourStepsFor({ querySelector: (selector) => (home.has(selector) ? {} : null) }).map((step) => step.popover.title),
    ).toEqual(["Chào mừng đến TOPIK", "Về trang chủ", "Menu học tập", "Luyện đề thi"]);
  });

  it("starts a single Driver.js tour from the root layout", () => {
    const tour = projectFile("components/welcome-tour.tsx");
    expect(projectFile("app/layout.tsx")).toContain("<ShadowingIntroPrompt />");
    expect(projectFile("app/layout.tsx")).toContain("<PwaInstallPrompt />");
    expect(projectFile("app/layout.tsx")).toContain("<WelcomeTour />");
    expect(projectFile("app/catalog-shell.tsx")).not.toContain("<WelcomeTour />");
    expect(tour).toContain('from "driver.js"');
    expect(tour).toContain("tour.drive()");
    expect(tour).toContain("activeWelcomeTour");
    expect(projectFile("app/catalog-shell.tsx")).toContain('data-tour="home"');
    expect(projectFile("app/catalog-mobile-nav.tsx")).toContain('data-tour="menu"');
    expect(projectFile("app/exam-app.tsx")).toContain('data-tour="exams"');
    expect(projectFile("app/study/page.tsx")).toContain('data-tour="study"');
    expect(projectFile("app/study/games/page.tsx")).toContain('data-tour="games"');
    expect(projectFile("app/study/games/vocabulary-game-hub.tsx")).toContain('data-tour="games"');
  });
});
