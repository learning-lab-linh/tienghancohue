import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/firebase", () => ({ getFirebaseAuth: vi.fn(), signInWithGoogle: vi.fn() }));

import { WritingGradeResultView } from "./writing-grade-panel";

describe("WritingGradeResultView", () => {
  it("shows the official 30-point rubric and learning feedback", () => {
    const html = renderToStaticMarkup(<WritingGradeResultView grade={{
      totalScore: 24,
      content: { score: 6, maxScore: 7, feedback: "Đủ dữ liệu chính." },
      organization: { score: 5, maxScore: 7, feedback: "Trình tự hợp lý." },
      language: { score: 13, maxScore: 16, feedback: "Còn lỗi tiểu từ." },
      summary: "Bài đúng hướng.",
      strengths: ["Dùng đúng số liệu"],
      improvements: ["Sửa tiểu từ"],
      corrections: [{ original: "증가했다 때문에", corrected: "증가했기 때문에", explanation: "Sửa liên kết." }],
      revisedAnswer: "자료에 따르면 변화가 나타났다.",
    }} />);

    expect(html).toContain("24");
    expect(html).toContain("/ 30 điểm");
    expect(html).toContain("Nội dung &amp; yêu cầu");
    expect(html).toContain("Cấu trúc triển khai");
    expect(html).toContain("Sử dụng ngôn ngữ");
    expect(html).toContain("Điểm AI ước tính");
    expect(html).toContain("증가했기 때문에");
  });
});
