import { describe, expect, it } from "vitest";
import { buildTopikLevelForecasts } from "./topik-level-forecast";

describe("buildTopikLevelForecasts", () => {
  it("estimates readiness and balanced listening/writing targets after a reading test", () => {
    const forecasts = buildTopikLevelForecasts({
      currentScore: 60,
      currentSection: "읽기",
    });

    expect(forecasts).toEqual([
      expect.objectContaining({
        level: 3,
        passScore: 120,
        estimatedTotal: 180,
        readinessPercent: 100,
        remainingCombined: 60,
        remainingTargets: [
          { key: "listening", label: "Nghe", targetScore: 30 },
          { key: "writing", label: "Viết", targetScore: 30 },
        ],
      }),
      expect.objectContaining({
        level: 4,
        passScore: 150,
        readinessPercent: 100,
        remainingCombined: 90,
        remainingTargets: [
          { key: "listening", label: "Nghe", targetScore: 45 },
          { key: "writing", label: "Viết", targetScore: 45 },
        ],
      }),
      expect.objectContaining({
        level: 5,
        passScore: 190,
        readinessPercent: 95,
        remainingCombined: 130,
        remainingTargets: [
          { key: "listening", label: "Nghe", targetScore: 65 },
          { key: "writing", label: "Viết", targetScore: 65 },
        ],
      }),
      expect.objectContaining({
        level: 6,
        passScore: 230,
        readinessPercent: 78,
        remainingCombined: 170,
        remainingTargets: [
          { key: "listening", label: "Nghe", targetScore: 85 },
          { key: "writing", label: "Viết", targetScore: 85 },
        ],
      }),
    ]);
  });

  it("uses reading and writing as the remaining skills after a listening test", () => {
    const [levelThree] = buildTopikLevelForecasts({
      currentScore: 51,
      currentSection: "듣기",
    });

    expect(levelThree.remainingTargets).toEqual([
      { key: "reading", label: "Đọc", targetScore: 35 },
      { key: "writing", label: "Viết", targetScore: 34 },
    ]);
  });

  it("keeps a target achievable when the two remaining skills need exactly 200 points", () => {
    const levelSix = buildTopikLevelForecasts({
      currentScore: 30,
      currentSection: "읽기",
    }).at(-1);

    expect(levelSix).toEqual(
      expect.objectContaining({
        level: 6,
        achievable: true,
        remainingCombined: 200,
        shortfallAfterMaximum: 0,
        remainingTargets: [
          { key: "listening", label: "Nghe", targetScore: 100 },
          { key: "writing", label: "Viết", targetScore: 100 },
        ],
      }),
    );
  });

  it("explains when the remaining two skills cannot reach a level", () => {
    const levelSix = buildTopikLevelForecasts({
      currentScore: 0,
      currentSection: "읽기",
    }).at(-1);

    expect(levelSix).toEqual(
      expect.objectContaining({
        level: 6,
        achievable: false,
        remainingCombined: 230,
        shortfallAfterMaximum: 30,
        remainingTargets: null,
      }),
    );
  });

  it("clamps an out-of-range section score before calculating the forecast", () => {
    const [levelThree] = buildTopikLevelForecasts({
      currentScore: 120,
      currentSection: "읽기",
    });

    expect(levelThree).toEqual(
      expect.objectContaining({
        estimatedTotal: 300,
        readinessPercent: 100,
        remainingCombined: 20,
      }),
    );
  });
});
