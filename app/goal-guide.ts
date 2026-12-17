export type TopikSkillTarget = {
  key: "listening" | "reading" | "writing";
  label: string;
  scoreRange: string;
  target: string;
  note: string;
};

export type TopikGoal = {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  exam: "TOPIK I" | "TOPIK II";
  passScore: number;
  safeScore: number;
  focus: string;
  skills: TopikSkillTarget[];
};

const topikOneSkills = (listening: number, reading: number, listeningScore: string, readingScore: string): TopikSkillTarget[] => [
  { key: "listening", label: "Nghe", scoreRange: `${listeningScore} điểm`, target: `Tối thiểu ${listening}/30 câu đúng`, note: "Ưu tiên câu tranh, hội thoại ngắn và ý chính." },
  { key: "reading", label: "Đọc", scoreRange: `${readingScore} điểm`, target: `Tối thiểu ${reading}/40 câu đúng`, note: "Chắc từ vựng cơ bản và câu nối nội dung." },
  { key: "writing", label: "Viết", scoreRange: "Không thi", target: "Không có phần thi", note: "TOPIK I không có phần thi viết." },
];

const topikTwoSkills = (listening: number, reading: number, writing: number, scores: [string, string, string]): TopikSkillTarget[] => [
  { key: "listening", label: "Nghe", scoreRange: `${scores[0]} điểm`, target: `Tối thiểu ${listening}/50 câu đúng`, note: "Giữ chắc câu đầu, sau đó luyện suy luận và thái độ." },
  { key: "reading", label: "Đọc", scoreRange: `${scores[1]} điểm`, target: `Tối thiểu ${reading}/50 câu đúng`, note: "Ưu tiên ngữ pháp, sắp xếp câu và tìm ý chính." },
  { key: "writing", label: "Viết", scoreRange: `${scores[2]} điểm`, target: `Hoàn thành tối thiểu ${writing}/4 câu`, note: writing < 4 ? "Chắc câu 51–52 trước khi nâng dần bài luận." : "Luyện đủ câu 51–54, tập trung bố cục bài luận." },
];

export const topikGoals: TopikGoal[] = [
  { level: 1, exam: "TOPIK I", passScore: 80, safeScore: 100, focus: "Nền tảng sinh hoạt hằng ngày", skills: topikOneSkills(11, 18, "35–50", "45–60") },
  { level: 2, exam: "TOPIK I", passScore: 140, safeScore: 160, focus: "Từ vựng và tốc độ đọc cơ bản", skills: topikOneSkills(20, 30, "65–80", "75–90") },
  { level: 3, exam: "TOPIK II", passScore: 120, safeScore: 140, focus: "Chắc câu dễ ở cả ba kỹ năng", skills: topikTwoSkills(18, 18, 2, ["35–50", "35–50", "30–45"]) },
  { level: 4, exam: "TOPIK II", passScore: 150, safeScore: 170, focus: "Cân bằng nghe, đọc và viết ngắn", skills: topikTwoSkills(25, 25, 3, ["50–65", "50–65", "50–65"]) },
  { level: 5, exam: "TOPIK II", passScore: 190, safeScore: 210, focus: "Tăng câu suy luận và chất lượng bài luận", skills: topikTwoSkills(33, 33, 3, ["65–80", "65–80", "60–75"]) },
  { level: 6, exam: "TOPIK II", passScore: 230, safeScore: 250, focus: "Độ chính xác cao và viết học thuật", skills: topikTwoSkills(40, 40, 4, ["80–90", "80–90", "70–85"]) },
];

export function getTopikGoal(level: number) {
  return topikGoals.find((goal) => goal.level === level) ?? topikGoals[2];
}
