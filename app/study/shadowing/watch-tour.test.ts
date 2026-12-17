import { describe, expect, it } from "vitest";
import {
  shouldStartShadowingWatchTour,
  shadowingWatchTourDone,
  shadowingWatchTourOptions,
  shadowingWatchTourSteps,
  shadowingWatchTourStepsFor,
  shadowingWatchTourStorageKey,
} from "./watch-tour";

describe("shadowing watch tour", () => {
  it("starts only until the viewer finishes or skips", () => {
    expect(shouldStartShadowingWatchTour(null)).toBe(true);
    expect(shouldStartShadowingWatchTour("")).toBe(true);
    expect(shouldStartShadowingWatchTour(shadowingWatchTourDone)).toBe(false);
    expect(shadowingWatchTourStorageKey).toBe("topik-shadowing-watch-tour");
  });

  it("covers smooth-playback tips in Vietnamese", () => {
    expect(shadowingWatchTourSteps.map((step) => step.popover.title)).toEqual([
      "Xem phim mượt hơn",
      "Để video kịp tải",
      "Layout xem phim",
      "Toàn màn hình",
      "Phụ đề tiếng Hàn",
      "Tua khi đã dừng",
    ]);
    expect(shadowingWatchTourOptions()).toMatchObject({
      showProgress: true,
      nextBtnText: "Tiếp",
      doneBtnText: "Xong",
      skipMissingElement: true,
      popoverClass: "shadowing-watch-tour-popover",
    });
  });

  it("skips missing landmarks", () => {
    const present = new Set(['[data-tour="shadowing-stage"]', '[data-tour="shadowing-layout"]']);
    expect(
      shadowingWatchTourStepsFor({
        querySelector: (selector) => (present.has(selector) ? {} : null),
      }).map((step) => step.popover.title),
    ).toEqual(["Xem phim mượt hơn", "Để video kịp tải", "Layout xem phim"]);
  });
});
