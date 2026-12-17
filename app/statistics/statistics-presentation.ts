export type StatisticsKind = "vocabulary" | "grammar";

const presentations = {
  vocabulary: {
    pageSize: 30,
    resultLayout: "table",
    headerTitle: "Kho từ vựng TOPIK",
    headerSubtitle: "Tra từ, xem tần suất và mở đúng câu trong đề thật",
    eyebrow: "VOCABULARY INDEX",
    overviewTitle: "Ưu tiên những từ xuất hiện nhiều trong đề.",
    overviewDescription: "Tra nghĩa tiếng Việt, so sánh tần suất và mở ngay câu hỏi đã sử dụng từ đó.",
    resultsTitle: "Từ vựng được dùng nhiều nhất",
  },
  grammar: {
    pageSize: 20,
    resultLayout: "cards",
    headerTitle: "Bản đồ ngữ pháp TOPIK",
    headerSubtitle: "Học mẫu câu qua tần suất và ngữ cảnh đề thi",
    eyebrow: "GRAMMAR ATLAS",
    overviewTitle: "Nhìn thấy mẫu câu trong ngữ cảnh thật.",
    overviewDescription: "Mỗi mẫu ngữ pháp đi cùng nghĩa, độ phổ biến và các câu hỏi từng xuất hiện.",
    resultsTitle: "Mẫu ngữ pháp theo độ phổ biến",
  },
} as const;

export function getStatisticsPresentation(kind: StatisticsKind) {
  return presentations[kind];
}
