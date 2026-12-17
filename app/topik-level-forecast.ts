import { topikGoals } from "./goal-guide";

export type TopikExamSection = "듣기" | "읽기";

export type RemainingSkillTarget = {
  key: "listening" | "reading" | "writing";
  label: "Nghe" | "Đọc" | "Viết";
  targetScore: number;
};

export type TopikLevelForecast = {
  level: 3 | 4 | 5 | 6;
  passScore: number;
  estimatedTotal: number;
  readinessPercent: number;
  remainingCombined: number;
  achievable: boolean;
  shortfallAfterMaximum: number;
  remainingTargets: [RemainingSkillTarget, RemainingSkillTarget] | null;
};

const topikTwoGoals = topikGoals.filter(
  (goal): goal is typeof goal & { level: 3 | 4 | 5 | 6 } =>
    goal.exam === "TOPIK II",
);

function remainingSkills(
  currentSection: TopikExamSection,
): [Omit<RemainingSkillTarget, "targetScore">, Omit<RemainingSkillTarget, "targetScore">] {
  if (currentSection === "듣기") {
    return [
      { key: "reading", label: "Đọc" },
      { key: "writing", label: "Viết" },
    ];
  }

  return [
    { key: "listening", label: "Nghe" },
    { key: "writing", label: "Viết" },
  ];
}

export function buildTopikLevelForecasts({
  currentScore,
  currentSection,
}: {
  currentScore: number;
  currentSection: TopikExamSection;
}): TopikLevelForecast[] {
  const normalizedScore = Math.min(100, Math.max(0, Math.round(currentScore)));
  const estimatedTotal = normalizedScore * 3;
  const skills = remainingSkills(currentSection);

  return topikTwoGoals.map((goal) => {
    const remainingCombined = Math.max(0, goal.passScore - normalizedScore);
    const achievable = remainingCombined <= 200;
    const firstTarget = Math.ceil(remainingCombined / 2);

    return {
      level: goal.level,
      passScore: goal.passScore,
      estimatedTotal,
      readinessPercent: Math.min(
        100,
        Math.round((estimatedTotal / goal.passScore) * 100),
      ),
      remainingCombined,
      achievable,
      shortfallAfterMaximum: Math.max(0, remainingCombined - 200),
      remainingTargets: achievable
        ? [
            { ...skills[0], targetScore: firstTarget },
            { ...skills[1], targetScore: remainingCombined - firstTarget },
          ]
        : null,
    };
  });
}
