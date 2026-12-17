export type QuestionTypeGuide = {
  name: string;
  goal: string;
  clue: string;
  steps: [string, string, string];
};

const guides: { matches: RegExp; guide: QuestionTypeGuide }[] = [
  {
    matches: /들어갈|빈칸|\(\s*[　 ]?\s*\)/,
    guide: {
      name: "Điền vào chỗ trống",
      goal: "Chọn từ hoặc cấu trúc giúp câu hoàn chỉnh cả về nghĩa lẫn ngữ pháp.",
      clue: "Tập trung vào từ nối, đuôi câu và quan hệ nghĩa quanh chỗ trống.",
      steps: ["Đọc phần ngay trước và sau chỗ trống.", "Đoán loại từ hoặc cấu trúc cần điền.", "Loại đáp án sai ngữ pháp trước, rồi so nghĩa."],
    },
  },
  {
    matches: /순서|배열/,
    guide: {
      name: "Sắp xếp thứ tự",
      goal: "Khôi phục trình tự tự nhiên của câu hoặc đoạn văn.",
      clue: "Tìm câu mở đầu không phụ thuộc ngữ cảnh, sau đó nối đại từ và từ liên kết.",
      steps: ["Xác định câu mở đầu.", "Ghép các cặp có từ nối hoặc nội dung tiếp nối.", "Đọc lại toàn đoạn để kiểm tra mạch logic."],
    },
  },
  {
    matches: /주제|제목|중심 생각|중심생각/,
    guide: {
      name: "Tìm chủ đề hoặc ý chính",
      goal: "Chọn ý bao quát toàn bộ đoạn, không chỉ một chi tiết đúng.",
      clue: "Ý chính thường lặp lại bằng nhiều cách ở đầu, cuối hoặc sau từ chuyển ý.",
      steps: ["Đọc câu đầu và câu cuối.", "Gạch từ khóa được nhắc lại.", "Loại đáp án quá hẹp, quá rộng hoặc trái giọng điệu."],
    },
  },
  {
    matches: /비슷한|같은 의미|의미가.*같/,
    guide: {
      name: "Chọn nghĩa tương đương",
      goal: "Tìm cách diễn đạt giữ nguyên ý và sắc thái của phần được hỏi.",
      clue: "Kiểm tra cả nghĩa từ vựng, thì, phủ định và mức độ chắc chắn.",
      steps: ["Diễn đạt phần được hỏi bằng lời đơn giản.", "So từng đáp án về nghĩa và sắc thái.", "Loại đáp án chỉ giống từ nhưng khác ý."],
    },
  },
  {
    matches: /내용.*맞|맞는 것|일치/,
    guide: {
      name: "Chọn nội dung đúng",
      goal: "Đối chiếu từng đáp án với thông tin được nêu trực tiếp trong bài.",
      clue: "Bẫy thường đổi chủ thể, thời gian, số lượng hoặc quan hệ nguyên nhân–kết quả.",
      steps: ["Đọc đáp án để biết thông tin cần tìm.", "Định vị câu chứa từ khóa trong bài.", "So chính xác chủ thể, thời gian và mức độ."],
    },
  },
];

const fallback: QuestionTypeGuide = {
  name: "Đọc hiểu yêu cầu",
  goal: "Xác định chính xác đề đang hỏi gì trước khi xử lý nội dung.",
  clue: "Khoanh động từ mệnh lệnh và từ khóa phân biệt các đáp án.",
  steps: ["Đọc câu lệnh và xác định nhiệm vụ.", "Tìm bằng chứng trực tiếp trong câu hoặc đoạn.", "Loại đáp án mâu thuẫn trước khi chọn."],
};

export function questionTypeGuide(title: string): QuestionTypeGuide {
  return guides.find(({ matches }) => matches.test(title))?.guide ?? fallback;
}
