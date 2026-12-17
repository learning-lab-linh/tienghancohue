import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { buildCaptionBundleFromRows, captionBundleKey, captionBundlePath, emptyCaptionBundle, validateCaptionBundle } from "./caption-bundle";

describe("caption bundle on R2", () => {
  it("builds deterministic R2 keys and paths", () => {
    expect(captionBundleKey("miracle-in-cell-no-7-full")).toBe("shadowing/captions/miracle-in-cell-no-7-full.json");
    expect(captionBundlePath("lesson-1")).toBe("/shadowing/captions/lesson-1.json");
  });

  it("validates matching sentence and word-time arrays", () => {
    expect(validateCaptionBundle({
      sentences: [{ start: 0, end: 1, korean: "하나", vietnamese: "Một", romanization: "hana" }],
      wordTimes: [[{ start: 0, end: 1 }]],
    })).toEqual({
      sentences: [{ start: 0, end: 1, korean: "하나", vietnamese: "Một", romanization: "hana" }],
      wordTimes: [[{ start: 0, end: 1 }]],
    });
    expect(() => validateCaptionBundle({ sentences: [{ start: 0, end: 1, korean: "a", vietnamese: "" }], wordTimes: [] })).toThrow(/bằng nhau/);
    expect(emptyCaptionBundle()).toEqual({ sentences: [], wordTimes: [] });
  });

  it("orders legacy Firestore rows when migrating", () => {
    const bundle = buildCaptionBundleFromRows([
      { id: "b", data: { start: 2, end: 3, korean: "둘", vietnamese: "Hai", wordTimes: [{ start: 2, end: 3 }] } },
      { id: "a", data: { start: 0, end: 1, korean: "하나", vietnamese: "Một" } },
    ]);
    expect(bundle.sentences.map(s => s.korean)).toEqual(["하나", "둘"]);
    expect(bundle.wordTimes).toEqual([[], [{ start: 2, end: 3 }]]);
  });
});
