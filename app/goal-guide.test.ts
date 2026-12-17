import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getTopikGoal, topikGoals } from "./goal-guide";

const menu = readFileSync(join(process.cwd(), "app/goal-guide-menu.tsx"), "utf8");

describe("TOPIK goal guide", () => {
  it("covers all six TOPIK levels", () => {
    expect(topikGoals.map((goal) => goal.level)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("uses level 3 as the default goal", () => {
    expect(getTopikGoal(99).level).toBe(3);
  });

  it("marks writing as unavailable in TOPIK I", () => {
    expect(getTopikGoal(2).skills.find((skill) => skill.key === "writing")?.scoreRange).toBe("Không thi");
  });

  it("shows the minimum correct-question target for level 3", () => {
    expect(getTopikGoal(3).skills.find((skill) => skill.key === "listening")?.target).toBe("Tối thiểu 18/50 câu đúng");
  });

  it("presents the level path as a ticket with TOPIK I and II groups", () => {
    expect(menu).toContain("goal-ticket");
    expect(menu).toContain("goal-ascent");
    expect(menu).toContain("TOPIK I");
    expect(menu).toContain("TOPIK II");
    expect(menu).toContain("is-unavailable");
    expect(menu).toContain('aria-labelledby="goal-guide-title"');
  });
});
