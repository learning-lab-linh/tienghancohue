export type WritingAnalysisStep = {
  title: string;
  formula: string;
  example: string;
  explanation: string;
};

export type WritingPrompt = {
  examId: string;
  year: number;
  title: string;
  summary: string;
  materialType: "Biểu đồ" | "Khảo sát" | "Sơ đồ";
  materials: readonly string[];
  imagePath?: string;
  sourceKind: "official" | "reconstructed";
  sourceUrl: string;
  modelAnswer: string;
  answerKind: "official" | "reference";
  answerSourceUrl: string;
  answerCharacterCount?: number;
  analysis?: {
    steps: readonly WritingAnalysisStep[];
    answerFrame?: readonly string[];
    formulas: readonly string[];
  };
  openingHint: {
    n1: string | null;
    n2: string | null;
    n3: string;
    sentence: string;
  };
};

export const writingPrompts: readonly WritingPrompt[] = [
  {
    examId: "102", year: 2025, title: "Sự thay đổi dân số cắm trại tại Hàn Quốc",
    summary: "Mô tả mức tăng tổng số người cắm trại, sự đổi thứ hạng theo độ tuổi và các nguyên nhân được cung cấp.",
    materialType: "Biểu đồ", sourceKind: "reconstructed", imagePath: "/writing/q53/102.webp",
    materials: ["2019: 3,4 triệu người → 2024: 6,5 triệu người (xấp xỉ 2 lần)", "2019: nhóm 20–30 tuổi đứng thứ 1; 2024: nhóm 40–50 tuổi đứng thứ 1", "Nguyên nhân: thiết bị/chi phí cắm trại tăng và hoạt động giải trí gia đình tăng"],
    sourceUrl: "https://www.tienghanthuvi.edu.vn/2026/07/hd-viet-topik-ii-102-p2.html",
    modelAnswer: "한국관광공사에서 한국 캠핑 인구의 변화에 대해 조사한 자료에 따르면, 캠핑 인구는 2019년 340만 명에서 2024년 650만 명으로 약 2배 증가하였다. 이를 연령별 순위 변화로 보면, 2019년에는 20~30대가 1위를 차지하였고 40~50대가 2위로 나타났다. 이와 달리 2024년에는 40~50대가 1위를 차지하였고 20~30대가 2위로 나타났다. 이러한 변화는 캠핑 장비의 고급화와 캠핑장 대여료 증가로 인해 경제력이 요구되었고, 자녀와의 여가 활동을 위한 가족 단위 캠핑이 증가하였기 때문이다.",
    answerKind: "reference",
    answerSourceUrl: "https://www.tienghanthuvi.edu.vn/2026/07/hd-viet-topik-ii-102-p2.html",
    analysis: {
      steps: [
        {
          title: "Mở bài",
          formula: "~에 대해 조사한 자료에 따르면",
          example: "한국관광공사에서 한국 캠핑 인구의 변화에 대해 조사한 자료에 따르면,",
          explanation: "Giới thiệu cơ quan khảo sát và chủ đề thay đổi dân số cắm trại tại Hàn Quốc.",
        },
        {
          title: "Mức tăng tổng thể",
          formula: "A에서 B로 증가하였다 / 약 N배 증가하였다",
          example: "캠핑 인구는 2019년 340만 명에서 2024년 650만 명으로 약 2배 증가하였다.",
          explanation: "Nêu đủ hai mốc thời gian, hai số liệu và mức tăng xấp xỉ 2 lần.",
        },
        {
          title: "Thứ hạng theo độ tuổi",
          formula: "이를 ~별로 보면 / A가 1위를 차지하였다 / 이와 달리",
          example: "이를 연령별 순위 변화로 보면, 2019년에는 20~30대가 1위를 차지하였고 40~50대가 2위로 나타났다. 이와 달리 2024년에는 40~50대가 1위를 차지하였고 20~30대가 2위로 나타났다.",
          explanation: "Đối chiếu sự đảo thứ hạng giữa hai nhóm tuổi vào năm 2019 và 2024.",
        },
        {
          title: "Nguyên nhân",
          formula: "~로 인해 / ~을 위한 / ~기 때문이다",
          example: "이러한 변화는 캠핑 장비의 고급화와 캠핑장 대여료 증가로 인해 경제력이 요구되었고, 자녀와의 여가 활동을 위한 가족 단위 캠핑이 증가하였기 때문이다.",
          explanation: "Kết nối đúng hai nguyên nhân được cung cấp, không bổ sung ý kiến ngoài biểu đồ.",
        },
      ],
      formulas: [
        "~에 대해 조사한 자료에 따르면",
        "A에서 B로 증가하였다 / 감소하였다",
        "약 N배 증가하였다",
        "이를 ~별로 보면",
        "A가 1위를 차지하였다",
        "B가 2위로 나타났다",
        "이와 달리",
        "~로 인해",
        "~기 때문이다",
      ],
    },
    openingHint: { n1: "한국관광공사", n2: null, n3: "한국 캠핑 인구의 변화", sentence: "한국관광공사에서 한국 캠핑 인구의 변화에 대해 조사한 자료에 따르면 다음과 같다." },
  },
  {
    examId: "101", year: 2025, title: "Sự thay đổi doanh thu quà lưu niệm Bảo tàng thành phố Inju",
    summary: "Mô tả mức tăng tổng doanh thu, so sánh người Hàn Quốc với người nước ngoài và hai nguyên nhân được cung cấp.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/101.webp",
    materials: [
      "2022: 72억 원 → 2024: 223억 원 (khoảng 3 lần)",
      "Người Hàn Quốc tăng 3 lần; người nước ngoài tăng 4 lần",
      "Nguyên nhân: quà lưu niệm cao cấp làm để kỷ niệm tăng; quà độc đáo mang vẻ đẹp truyền thống tăng nên mong muốn sưu tầm tăng",
    ],
    sourceUrl: "https://onthitopik.com/",
    modelAnswer: "박물관문화재단에서 인주시박물관 기념품 매출액 변화에 대해 조사한 자료에 따르면, 인주시박물관의 기념품 매출액은 2022년 72억 원에서 2024년 223억 원으로 약 3배 증가하였다. 이를 대상별로 보면 한국인의 기념품 매출액은 3배 증가하였고 외국인은 4배 증가한 것으로 나타났다. 이러한 변화는 기념으로 만든 고급 기념품이 증가하였고, 한국의 전통미를 살린 독특한 기념품이 늘어나면서 소장 욕구가 증가했기 때문이다.",
    answerKind: "reference",
    answerSourceUrl: "https://onthitopik.com/",
    analysis: {
      steps: [
        {
          title: "Mở bài",
          formula: "~에 대해 조사한 자료에 따르면",
          example: "박물관문화재단에서 인주시박물관 기념품 매출액 변화에 대해 조사한 자료에 따르면,",
          explanation: "Giới thiệu Quỹ Văn hóa Bảo tàng và nội dung khảo sát về doanh thu quà lưu niệm của Bảo tàng thành phố Inju.",
        },
        {
          title: "Mức tăng tổng thể",
          formula: "A에서 B로 약 N배 증가하였다",
          example: "인주시박물관의 기념품 매출액은 2022년 72억 원에서 2024년 223억 원으로 약 3배 증가하였다.",
          explanation: "Nêu đủ hai mốc thời gian, hai mức doanh thu và mức tăng khoảng 3 lần mà đề đã cho.",
        },
        {
          title: "Phân tích theo đối tượng",
          formula: "이를 ~별로 보면 / A는 N배 증가하였고 B는 N배 증가한 것으로 나타났다",
          example: "이를 대상별로 보면 한국인의 기념품 매출액은 3배 증가하였고 외국인은 4배 증가한 것으로 나타났다.",
          explanation: "Đây là mức tăng của từng nhóm khách. Người Hàn Quốc tăng 3 lần, người nước ngoài tăng 4 lần.",
        },
        {
          title: "Nguyên nhân",
          formula: "~이/가 증가하다 / ~면서 / ~이/가 늘어나다 / 이러한 변화는 ~기 때문이다",
          example: "이러한 변화는 기념으로 만든 고급 기념품이 증가하였고, 한국의 전통미를 살린 독특한 기념품이 늘어나면서 소장 욕구가 증가했기 때문이다.",
          explanation: "Nối đúng hai ý đề cho: quà cao cấp làm để kỷ niệm tăng, và quà độc đáo mang vẻ đẹp truyền thống tăng nên mong muốn sưu tầm cũng tăng.",
        },
      ],
      answerFrame: [
        "○○에서 △△에 대해 조사한 자료에 따르면,",
        "A는 X에서 Y로 약 N배 증가하였다.",
        "이를 ○○별로 보면",
        "A는 N배 증가하였고 B는 N배 증가한 것으로 나타났다.",
        "이러한 변화는",
        "○○가 증가하였고,",
        "△△가 늘어나면서 □□가 증가했기 때문이다.",
      ],
      formulas: [
        "~에 대해 조사한 자료에 따르면",
        "A에서 B로 약 N배 증가하였다",
        "이를 ~별로 보면",
        "A는 N배 증가하였고 B는 N배 증가하였다",
        "~의 경우에는",
        "~것으로 나타났다",
        "~면서",
        "~이/가 늘어나다",
        "이러한 변화는 ~기 때문이다",
      ],
    },
    openingHint: { n1: "박물관문화재단", n2: null, n3: "인주시박물관 기념품 매출액 변화", sentence: "박물관문화재단에서 인주시박물관 기념품 매출액 변화에 대해 조사한 자료에 따르면 다음과 같다." },
  },
  {
    examId: "100", year: 2025, title: "Sự thay đổi doanh thu công ty sản xuất video truyền hình",
    summary: "Mô tả mức tăng tổng doanh thu, sự đổi tỷ trọng theo thể loại và hai nguyên nhân được cung cấp.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/100.webp",
    materials: [
      "2014: 6천억 원 → 2024: 5조 3천억 원 (khoảng 9 lần)",
      "Phim truyền hình: 28% → 85% (khoảng 3 lần); giải trí và thể loại khác giảm, đề không ghi số",
      "Nguyên nhân: nền tảng video toàn cầu phổ biến nên lượt xem phim Hàn tăng; nhu cầu phim Hàn ở nước ngoài tăng nên xuất khẩu sang đài nước ngoài được mở rộng",
    ],
    sourceUrl: "https://onthitopik.com/",
    modelAnswer: "한국콘텐츠협회의 방송 영상 제작사 매출액 변화에 대한 자료에 따르면, 방송 영상 제작사의 매출액은 2014년 6천억 원에서 2024년 5조 3천억 원으로 약 9배 증가하였다. 이를 장르별로 보면 드라마의 매출액 비율은 28%에서 85%로 약 3배 증가한 반면, 예능과 기타의 비율은 감소하였다. 이러한 변화는 글로벌 동영상 플랫폼이 확산되면서 한국 드라마의 시청 수가 증가하였고, 한국 드라마의 해외 수요 증가로 해외 방송사로의 수출이 확대되었기 때문이다.",
    answerKind: "reference",
    answerSourceUrl: "https://onthitopik.com/",
    analysis: {
      steps: [
        {
          title: "Mở bài",
          formula: "~에 대한 자료에 따르면",
          example: "한국콘텐츠협회의 방송 영상 제작사 매출액 변화에 대한 자료에 따르면,",
          explanation: "Đề ghi nguồn là tư liệu của Hiệp hội Nội dung Hàn Quốc, không ghi cơ quan khảo sát, nên mở bằng ~에 대한 자료에 따르면.",
        },
        {
          title: "Mức tăng tổng thể",
          formula: "A에서 B로 약 N배 증가하였다",
          example: "방송 영상 제작사의 매출액은 2014년 6천억 원에서 2024년 5조 3천억 원으로 약 9배 증가하였다.",
          explanation: "Nêu đủ hai mốc thời gian, hai mức doanh thu và mức tăng khoảng 9 lần mà đề đã cho.",
        },
        {
          title: "Tỷ trọng theo thể loại",
          formula: "이를 ~별로 보면 / A의 비율은 X%에서 Y%로 증가한 반면 B는 감소하였다",
          example: "이를 장르별로 보면 드라마의 매출액 비율은 28%에서 85%로 약 3배 증가한 반면, 예능과 기타의 비율은 감소하였다.",
          explanation: "Chỉ phim truyền hình có số tỷ trọng. Giải trí và thể loại khác giảm nhưng đề không ghi số, nên chỉ nêu chiều hướng.",
        },
        {
          title: "Nguyên nhân",
          formula: "~면서 / ~의 증가로 / ~로의 수출이 확대되다 / 이러한 변화는 ~기 때문이다",
          example: "이러한 변화는 글로벌 동영상 플랫폼이 확산되면서 한국 드라마의 시청 수가 증가하였고, 한국 드라마의 해외 수요 증가로 해외 방송사로의 수출이 확대되었기 때문이다.",
          explanation: "Nối đúng hai chuỗi nguyên nhân–kết quả: nền tảng video toàn cầu phổ biến nên lượt xem phim Hàn tăng, và nhu cầu ở nước ngoài tăng nên xuất khẩu sang đài nước ngoài được mở rộng.",
        },
      ],
      answerFrame: [
        "○○에 대한 자료에 따르면,",
        "A는 X에서 Y로 약 N배 증가하였다.",
        "이를 ○○별로 보면",
        "A의 비율은 X%에서 Y%로 증가한 반면,",
        "B와 C의 비율은 감소하였다.",
        "이러한 변화는",
        "○○하면서 △△가 증가하였고,",
        "□□의 증가로 ◇◇가 확대되었기 때문이다.",
      ],
      formulas: [
        "~에 대한 자료에 따르면",
        "A에서 B로 약 N배 증가하였다",
        "이를 ~별로 보면",
        "A의 비율은 X%에서 Y%로 증가하였다",
        "A는 증가한 반면 B는 감소하였다",
        "~면서",
        "~에 대한 수요가 증가하다",
        "~로의 수출이 확대되다",
        "이러한 변화는 ~기 때문이다",
      ],
    },
    openingHint: { n1: "한국콘텐츠협회", n2: null, n3: "방송 영상 제작사 매출액 변화", sentence: "한국콘텐츠협회의 방송 영상 제작사 매출액 변화에 대한 자료에 따르면 다음과 같다." },
  },
  {
    examId: "99", year: 2025, title: "Sự thay đổi khán giả bóng chày chuyên nghiệp Hàn Quốc",
    summary: "Mô tả mức tăng tổng số khán giả, so sánh hai nhóm tuổi và hai nguyên nhân được cung cấp.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/99.webp",
    materials: [
      "2022: 640만 명 → 2024: 1,090만 명 (khoảng 1,7 lần)",
      "Nhóm 20–30 tuổi tăng 2 lần; nhóm 40–50 tuổi tăng 1,2 lần",
      "Nguyên nhân: văn hóa cổ vũ cùng nhau tại sân được ưa chuộng nên khán giả trẻ tăng; cầu thủ ngôi sao xuất hiện nhiều trên truyền thông nên hình thành nhóm người hâm mộ mới",
    ],
    sourceUrl: "https://onthitopik.com/",
    modelAnswer: "한국스포츠연구소에서 한국 프로 야구 관람객 변화에 대해 조사한 자료에 따르면, 한국 프로 야구 관람객 수는 2022년 640만 명에서 2024년 1,090만 명으로 약 1.7배 증가하였다. 이를 연령별로 보면 20~30대 관람객 수는 2배 증가하였고 40~50대는 1.2배 증가하였다. 이러한 변화는 야구장에서 함께 응원하는 문화가 인기를 얻으면서 젊은 층 관람객이 증가하였고, 스타급 선수의 미디어 노출이 늘어나면서 신규 팬층이 형성되었기 때문이다.",
    answerKind: "reference",
    answerSourceUrl: "https://onthitopik.com/",
    analysis: {
      steps: [
        {
          title: "Mở bài",
          formula: "~에 대해 조사한 자료에 따르면",
          example: "한국스포츠연구소에서 한국 프로 야구 관람객 변화에 대해 조사한 자료에 따르면,",
          explanation: "Giới thiệu Viện Nghiên cứu Thể thao Hàn Quốc và nội dung khảo sát về sự thay đổi lượng khán giả bóng chày chuyên nghiệp.",
        },
        {
          title: "Mức tăng tổng thể",
          formula: "A에서 B로 약 N배 증가하였다",
          example: "한국 프로 야구 관람객 수는 2022년 640만 명에서 2024년 1,090만 명으로 약 1.7배 증가하였다.",
          explanation: "Nêu đủ hai mốc thời gian, hai số liệu và mức tăng khoảng 1,7 lần mà đề đã cho.",
        },
        {
          title: "So sánh theo độ tuổi",
          formula: "이를 ~별로 보면 / A는 N배 증가하였고 B는 N배 증가하였다",
          example: "이를 연령별로 보면 20~30대 관람객 수는 2배 증가하였고 40~50대는 1.2배 증가하였다.",
          explanation: "Đây là mức tăng của từng nhóm tuổi. Nhóm 20–30 tăng 2 lần, nhóm 40–50 tăng 1,2 lần.",
        },
        {
          title: "Nguyên nhân",
          formula: "~면서 / 인기를 얻다 / ~이/가 형성되다 / 이러한 변화는 ~기 때문이다",
          example: "이러한 변화는 야구장에서 함께 응원하는 문화가 인기를 얻으면서 젊은 층 관람객이 증가하였고, 스타급 선수의 미디어 노출이 늘어나면서 신규 팬층이 형성되었기 때문이다.",
          explanation: "Nối đúng hai chuỗi nguyên nhân–kết quả: văn hóa cổ vũ được ưa chuộng nên khán giả trẻ tăng, và cầu thủ ngôi sao xuất hiện nhiều hơn trên truyền thông nên hình thành nhóm người hâm mộ mới.",
        },
      ],
      answerFrame: [
        "○○에서 △△에 대해 조사한 자료에 따르면,",
        "A는 X에서 Y로 약 N배 증가하였다.",
        "이를 ○○별로 보면",
        "A는 N배 증가하였고 B는 N배 증가하였다.",
        "이러한 변화는",
        "○○하면서 △△가 증가하였고,",
        "□□하면서 ◇◇가 형성되었기 때문이다.",
      ],
      formulas: [
        "~에 대해 조사한 자료에 따르면",
        "A에서 B로 약 N배 증가하였다",
        "이를 ~별로 보면",
        "A는 N배 증가하였고 B는 N배 증가하였다",
        "~면서",
        "인기를 얻다",
        "~이/가 증가하다 / 늘어나다",
        "~이/가 형성되다",
        "이러한 변화는 ~기 때문이다",
      ],
    },
    openingHint: { n1: "한국스포츠연구소", n2: null, n3: "한국 프로 야구 관람객 변화", sentence: "한국스포츠연구소에서 한국 프로 야구 관람객 변화에 대해 조사한 자료에 따르면 다음과 같다." },
  },
  {
    examId: "98", year: 2024, title: "Xuất bản tác phẩm văn học Hàn Quốc ở nước ngoài",
    summary: "Mô tả mức tăng tổng số tác phẩm, phần tăng theo thể loại và hai nguyên nhân được cung cấp.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/98.webp",
    materials: [
      "2014: 53편 → 2024: 205편 (khoảng 4 lần)",
      "Thơ và kịch đều tăng nhưng đề không ghi số; tiểu thuyết: 40편 (2014) → 155편 (2024)",
      "Nguyên nhân: tiểu thuyết đoạt giải văn học nước ngoài tăng nên độc giả nước ngoài tăng; hỗ trợ dịch tiểu thuyết được mở rộng",
    ],
    sourceUrl: "https://onthitopik.com/",
    modelAnswer: "한국문학연구소에서 한국 문학 작품의 해외 출판 현황에 대해 조사한 자료에 따르면, 한국 문학 작품의 해외 출판 수는 2014년 53편에서 2024년 205편으로 약 4배 증가하였다. 이를 장르별로 보면 시와 희곡의 해외 출판 수도 증가하였으며, 특히 소설은 40편에서 155편으로 크게 증가하였다. 이러한 변화는 소설의 해외 문학상 수상이 증가하면서 해외 독자가 늘어났고 소설의 번역 지원도 확대되었기 때문이다.",
    answerKind: "reference",
    answerSourceUrl: "https://onthitopik.com/",
    analysis: {
      steps: [
        {
          title: "Mở bài",
          formula: "~에 대해 조사한 자료에 따르면",
          example: "한국문학연구소에서 한국 문학 작품의 해외 출판 현황에 대해 조사한 자료에 따르면,",
          explanation: "Giới thiệu Viện Nghiên cứu Văn học Hàn Quốc và nội dung khảo sát về tình hình xuất bản các tác phẩm văn học Hàn Quốc ở nước ngoài.",
        },
        {
          title: "Mức tăng tổng thể",
          formula: "A에서 B로 약 N배 증가하였다",
          example: "한국 문학 작품의 해외 출판 수는 2014년 53편에서 2024년 205편으로 약 4배 증가하였다.",
          explanation: "Nêu đủ hai mốc thời gian, hai số liệu và mức tăng khoảng 4 lần mà đề đã cho.",
        },
        {
          title: "Phân loại theo thể loại",
          formula: "이를 ~별로 보면",
          example: "이를 장르별로 보면 시와 희곡의 해외 출판 수도 증가하였으며,",
          explanation: "Thơ và kịch đều tăng, nhưng biểu đồ không ghi số. Chỉ nêu xu hướng, không tự thêm số liệu.",
        },
        {
          title: "Tiểu thuyết tăng mạnh",
          formula: "특히 / A에서 B로 크게 증가하였다",
          example: "특히 소설은 2014년 40편에서 2024년 155편으로 크게 증가하였다.",
          explanation: "Tiểu thuyết là nhóm có số liệu cụ thể và tăng mạnh nhất, nên tách bằng 특히.",
        },
        {
          title: "Nguyên nhân",
          formula: "A가 증가하면서 B가 늘어났고 / ~이/가 확대되다 / 이러한 변화는 ~기 때문이다",
          example: "이러한 변화는 소설의 해외 문학상 수상이 증가하면서 해외 독자가 늘어났고 소설의 번역 지원도 확대되었기 때문이다.",
          explanation: "Nối đúng hai nguyên nhân đề cho: giải thưởng kéo theo độc giả nước ngoài tăng, và hỗ trợ dịch thuật được mở rộng.",
        },
      ],
      answerFrame: [
        "자료에 따르면",
        "A는 X에서 Y로 약 N배 증가하였다.",
        "이를 ○○별로 보면",
        "A와 B도 증가하였으며,",
        "특히 C는 X에서 Y로 크게 증가하였다.",
        "이러한 변화는",
        "○○가 증가하면서 △△가 늘어났고",
        "□□도 확대되었기 때문이다.",
      ],
      formulas: [
        "~에 대해 조사한 자료에 따르면",
        "A에서 B로 증가하였다",
        "약 N배 증가하였다",
        "이를 ~별로 보면",
        "특히",
        "크게 증가하였다",
        "A가 증가하면서 B도 증가하였다",
        "~이/가 확대되다",
        "이러한 변화는 ~기 때문이다",
      ],
    },
    openingHint: { n1: "한국문학연구소", n2: null, n3: "한국 문학 작품의 해외 출판 현황", sentence: "한국문학연구소에서 한국 문학 작품의 해외 출판 현황에 대해 조사한 자료에 따르면 다음과 같다." },
  },
  {
    examId: "97", year: 2024, title: "Biến đổi nhiệt độ trung bình Trái Đất",
    summary: "Mô tả nhiệt độ trong quá khứ, dự báo tương lai, các vấn đề dự kiến và giải pháp giảm khí nhà kính.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/97.webp",
    materials: [
      "Nhiệt độ trung bình Trái Đất: năm 1900 là 13,8°C → năm 2023 là 14,9°C → dự báo năm 2100 là 17,5°C",
      "Vấn đề dự kiến: tỷ lệ nắng nóng và lũ lụt tăng ít nhất 2 lần; hạn hán làm trầm trọng thêm tình trạng thiếu lương thực",
      "Giải pháp: giảm sử dụng nhiên liệu hóa thạch như dầu mỏ → giảm khí nhà kính",
    ],
    sourceUrl: "https://onthitopik.com/",
    modelAnswer: "한국환경연구소에서 지구 평균 기온 변화에 대해 조사한 자료에 따르면 지구 평균 기온은 1900년 13.8도에서 2023년 14.9도로 상승하였으며 2100년에는 17.5도까지 상승할 것으로 예상된다. 이에 따라 폭염과 홍수 등의 발생률이 2배 이상 증가하고 가뭄으로 인해 식량 부족 문제가 심화될 것으로 보인다. 이러한 문제를 해결하기 위해서는 석유와 같은 화석 연료의 사용을 줄여 온실가스를 감소시켜야 한다.",
    answerKind: "reference",
    answerSourceUrl: "https://onthitopik.com/",
    analysis: {
      steps: [
        {
          title: "Mở bài",
          formula: "~에 대해 조사한 자료에 따르면",
          example: "한국환경연구소에서 지구 평균 기온 변화의 문제와 해결 방안에 대해 조사한 자료에 따르면,",
          explanation: "Giới thiệu Viện Nghiên cứu Môi trường Hàn Quốc và nội dung khảo sát về biến đổi nhiệt độ, vấn đề và giải pháp.",
        },
        {
          title: "Thay đổi nhiệt độ",
          formula: "A에서 B로 상승하였다",
          example: "지구 평균 기온은 1900년 13.8도에서 2023년 14.9도로 상승하였다.",
          explanation: "Với nhiệt độ, 상승하다 tự nhiên hơn 증가하다; nêu đúng hai mốc đã xảy ra.",
        },
        {
          title: "Dự đoán tương lai",
          formula: "A까지 상승할 것으로 예상된다",
          example: "2100년에는 17.5도까지 상승할 것으로 예상된다.",
          explanation: "Năm 2100 là dữ liệu dự báo nên dùng 것으로 예상된다, không dùng dạng quá khứ 상승하였다.",
        },
        {
          title: "Nắng nóng và lũ lụt",
          formula: "이에 따라 / ~이/가 N배 이상 증가할 것으로 예상된다",
          example: "이에 따라 폭염과 홍수 등의 발생률이 2배 이상 증가할 것으로 예상된다.",
          explanation: "Dùng 이에 따라 để nối sự gia tăng nhiệt độ với hệ quả là tần suất thiên tai tăng.",
        },
        {
          title: "Hạn hán và thiếu lương thực",
          formula: "~로 인해 / 문제가 심화되다",
          example: "또한 가뭄으로 인해 식량 부족 문제가 심화될 것으로 예상된다.",
          explanation: "Trình bày đúng quan hệ nguyên nhân–kết quả: hạn hán khiến vấn đề thiếu lương thực nghiêm trọng hơn.",
        },
        {
          title: "Giải pháp",
          formula: "이러한 문제를 해결하기 위해 ~아/어야 한다 / 이를 통해 ~을/를 줄일 수 있다",
          example: "이러한 문제를 해결하기 위해 화석 연료의 사용을 줄여야 한다. 이를 통해 온실가스를 줄일 수 있다.",
          explanation: "Nêu hành động cần thực hiện và kết quả trực tiếp mà dữ liệu đề đã cung cấp.",
        },
      ],
      answerFrame: [
        "자료에 따르면",
        "A에서 B로 상승하였으며",
        "C까지 상승할 것으로 예상된다.",
        "이에 따라",
        "N배 이상 증가하고",
        "~로 인해 문제가 심화될 것으로 보인다.",
        "이러한 문제를 해결하기 위해서는",
        "~을 줄여 ~을 감소시켜야 한다.",
      ],
      formulas: [
        "~에 대해 조사한 자료에 따르면",
        "A에서 B로 상승하였다",
        "A까지 상승할 것으로 예상된다",
        "이에 따라",
        "~이/가 N배 이상 증가할 것으로 예상된다",
        "~로 인해",
        "문제가 심화되다",
        "~것으로 예상된다",
        "이러한 문제를 해결하기 위해 ~아/어야 한다",
        "이를 통해 ~을/를 줄일 수 있다",
      ],
    },
    openingHint: { n1: "한국환경연구소", n2: null, n3: "지구 평균 기온 변화의 문제와 해결 방안", sentence: "한국환경연구소에서 지구 평균 기온 변화의 문제와 해결 방안에 대해 조사한 자료에 따르면 다음과 같다." },
  },
  {
    examId: "96", year: 2024, title: "Số người tham gia giải marathon thành phố Inju",
    summary: "Phân tích mức tăng người tham gia, so sánh hai nhóm tuổi và giải thích nguyên nhân.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/96.webp",
    materials: ["2013: 400.000 người → 2023: 1.000.000 người (2,5 lần)", "Nhóm 20–30 tuổi tăng 4 lần; nhóm 40–50 tuổi tăng 1,3 lần", "Nguyên nhân: quan tâm sức khỏe và các nhóm marathon qua SNS"],
    sourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    modelAnswer: "한국스포츠연구소에서 인주시 마라톤 대회 참가자 수의 변화에 대해 조사한 자료에 따르면, 참가자 수는 2013년 40만 명에서 2023년 100만 명으로 약 2.5배 증가하였다. 이를 연령별로 보면, 20~30대 참가자 수는 4배 증가하였고 40~50대 참가자 수는 1.3배 증가하였다. 이러한 변화는 건강 관리에 대한 관심이 증가하면서 달리기 문화가 확산되었기 때문이다. 또한 SNS를 통한 마라톤 모임이 활성화되면서 20~30대 참가자가 증가한 것으로 나타났다.",
    answerKind: "reference", answerSourceUrl: "https://learning-korean.com/topik/96-2-writing/",
    analysis: {
      steps: [
        {
          title: "Mở bài",
          formula: "~에 대해 조사한 자료에 따르면",
          example: "한국스포츠연구소에서 인주시 마라톤 대회 참가자 수의 변화에 대해 조사한 자료에 따르면,",
          explanation: "Giới thiệu Viện Nghiên cứu Thể thao Hàn Quốc và nội dung khảo sát.",
        },
        {
          title: "Mức tăng tổng thể",
          formula: "A에서 B로 증가하였다 / 약 N배 증가하였다",
          example: "참가자 수는 2013년 40만 명에서 2023년 100만 명으로 약 2.5배 증가하였다.",
          explanation: "Nêu mức tăng từ 400.000 lên 1.000.000 người trong mười năm.",
        },
        {
          title: "So sánh theo độ tuổi",
          formula: "이를 ~별로 보면 / A는 N배 증가하였고 B는 N배 증가하였다",
          example: "이를 연령별로 보면, 20~30대 참가자 수는 4배 증가하였고 40~50대 참가자 수는 1.3배 증가하였다.",
          explanation: "Phân biệt đây là mức tăng của từng nhóm tuổi, không phải thứ hạng.",
        },
        {
          title: "Nguyên nhân",
          formula: "~면서 / ~로 인해 / ~것으로 나타났다",
          example: "이러한 변화는 건강 관리에 대한 관심이 증가하면서 달리기 문화가 확산되었기 때문이다. 또한 SNS를 통한 마라톤 모임이 활성화되면서 20~30대 참가자가 증가한 것으로 나타났다.",
          explanation: "Trình bày riêng hai chuỗi nguyên nhân–kết quả mà đề đã cung cấp.",
        },
      ],
      formulas: [
        "~에 대해 조사한 자료에 따르면",
        "A에서 B로 증가하였다 / 감소하였다",
        "약 N배 증가하였다",
        "이를 ~별로 보면",
        "A는 N배 증가하였고 B는 N배 증가하였다",
        "이러한 변화는 ~기 때문이다",
        "~면서 / ~로 인해 / ~것으로 나타났다",
      ],
    },
    openingHint: { n1: "한국스포츠연구소", n2: null, n3: "인주시 마라톤 대회 참가자 수의 변화", sentence: "한국스포츠연구소에서 인주시 마라톤 대회 참가자 수의 변화에 대해 조사한 자료에 따르면 다음과 같다." },
  },
  {
    examId: "91", year: 2023, title: "Sự thay đổi doanh thu cửa hàng tiện lợi",
    summary: "So sánh doanh thu cửa hàng tiện lợi với siêu thị lớn, nêu nguyên nhân và triển vọng.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/91.webp",
    materials: ["Cửa hàng tiện lợi: 17,2 nghìn tỉ won → 22,3 nghìn tỉ won", "Siêu thị lớn: 24,2 nghìn tỉ won → 24,3 nghìn tỉ won", "Nguyên nhân: tăng số cửa hàng, dễ tiếp cận và nhu cầu hàng đóng gói nhỏ"],
    sourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    modelAnswer: "산업경제연구소의 조사에 따르면 대형 마트의 매출액은 2015년에 24조 2천억 원이었던 것이 2022년에 24조 3천억 원으로 큰 변화가 없었다. 그에 비해 편의점 매출액은 2015년에 17조 2천억 원이었던 것이 2022년에 22조 3천억 원으로 크게 증가한 것을 알 수 있었다. 이렇게 편의점 매출액이 크게 증가한 원인은 첫째, 편의점 수가 증가하여 고객 접근성이 향상되고, 둘째, 소포장 상품의 수요가 증가했기 때문이다. 이런 추세로 볼 때 2023년에는 편의점의 매출액이 대형 마트를 넘어설 것으로 전망된다.",
    answerKind: "official", answerSourceUrl: "https://www.soruremu.com/minnatopik/kkm/", answerCharacterCount: 288,
    openingHint: { n1: "산업경제연구소", n2: null, n3: "대형 마트와 편의점의 매출액 변화", sentence: "산업경제연구소에서 대형 마트와 편의점의 매출액 변화를 조사하였다." },
  },
  {
    examId: "83", year: 2022, title: "Sự thay đổi số hộ gia đình ở thành phố Inju",
    summary: "Trình bày số hộ, cơ cấu theo số thành viên, nguyên nhân và dự báo hộ một người.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/83.webp",
    materials: ["2001: 150.000 hộ → 2021: 210.000 hộ (1,4 lần)", "Hộ 1 người: 15% → 30%; hộ 2–3 người: 45% → 50%; hộ từ 4 người: 40% → 20%", "Dự báo năm 2040: hộ 1 người từ 43% trở lên"],
    sourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    modelAnswer: "인주시 사회연구소에서는 인주시의 가구 수 변화를 조사하였다. 조사 결과 인주시의 가구 수는 2001년에 15만 가구에서 2021년에는 21만 가구로 1.4배 증가하였다. 이는 인원수별 가구의 비율이 1인 가구는 2001년에 15%에서 2021년에는 30%로 크게 증가하였고 2~3인 가구는 45%에서 50%로 증가한 반면, 4인 이상 가구는 40%에서 20%로 큰 폭으로 감소하였기 때문이다. 이러한 변화는 독립한 20대와 노인 가구 증가의 결과로 보인다. 2040년에는 1인 가구가 43% 이상이 될 전망이다.",
    answerKind: "official", answerSourceUrl: "https://www.soruremu.com/minnatopik/kkm/", answerCharacterCount: 287,
    openingHint: { n1: "인주시 사회연구소", n2: null, n3: "인주시의 가구 수 변화", sentence: "인주시 사회연구소에서는 인주시의 가구 수 변화를 조사하였다." },
  },
  {
    examId: "64", year: 2019, title: "Sự thay đổi của thị trường mua sắm trực tuyến",
    summary: "Mô tả tổng doanh thu, thay đổi theo thiết bị và nguyên nhân của xu hướng.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/64.webp",
    materials: ["Tổng doanh thu: 46 nghìn tỉ won → 92 nghìn tỉ won", "Máy tính: 32 → 39 nghìn tỉ won; điện thoại: 14 → 53 nghìn tỉ won", "Nguyên nhân: hàng hóa đa dạng và điện thoại dễ tiếp cận hơn máy tính"],
    sourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    modelAnswer: "온라인 쇼핑 시장의 변화에 대해 조사한 결과, 온라인 쇼핑 시장의 전체 매출액은 2014년에 46조 원, 2018년에 92조 원으로 4년 만에 크게 증가한 것으로 나타났다. 사용 기기에 따른 매출액은 컴퓨터의 경우 2014년에 32조 원, 2018년에 39조 원으로 소폭 증가한 반면 스마트폰은 2014년에 14조 원, 2018년에 53조 원으로 매출액이 큰 폭으로 증가하였다. 이와 같이 온라인 쇼핑 시장이 변화한 원인은 온라인으로 다양한 상품 구매가 가능해졌고 스마트폰이 컴퓨터에 비해 쇼핑 접근성이 높아졌기 때문이다.",
    answerKind: "official", answerSourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    openingHint: { n1: null, n2: null, n3: "온라인 쇼핑 시장의 변화", sentence: "온라인 쇼핑 시장의 변화에 대해 조사한 결과는 다음과 같다." },
  },
  {
    examId: "60", year: 2018, title: "Sự thay đổi người sử dụng xe đạp ở thành phố Inju",
    summary: "Mô tả số người sử dụng, mục đích sử dụng và lý do thay đổi.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/60.webp",
    materials: ["2007: 40.000 → 2012: 90.000 → 2017: 210.000 người", "Tập thể dục/đi dạo tăng 4 lần; đi làm tăng 14 lần; mục đích khác tăng 3 lần", "Nguyên nhân: xây đường xe đạp và mở rộng điểm cho thuê"],
    sourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    modelAnswer: "인주시의 자전거 이용자 변화를 살펴보면, 자전거 이용자 수는 2007년 4만 명에서 2012년에는 9만 명, 2017년에는 21만 명으로, 지난 10년간 약 5배 증가하였다. 특히 2012년부터 2017년까지 자전거 이용자 수가 급증한 것으로 나타났다. 이와 같이 자전거 이용자 수가 증가한 이유는 자전거 도로가 개발되고 자전거 빌리는 곳이 확대되었기 때문인 것으로 보인다. 자전거 이용 목적을 보면, 10년간 운동 및 산책은 4배, 출퇴근은 14배, 기타는 3배 늘어난 것으로 나타났으며, 출퇴근 시 이용이 가장 높은 증가율을 보였다.",
    answerKind: "official", answerSourceUrl: "https://www.soruremu.com/minnatopik/kkm/", answerCharacterCount: 299,
    openingHint: { n1: null, n2: null, n3: "인주시의 자전거 이용자 변화", sentence: "인주시의 자전거 이용자 변화를 살펴보면 다음과 같다." },
  },
  {
    examId: "52", year: 2017, title: "Có nhất thiết phải sinh con không?",
    summary: "So sánh câu trả lời của nam và nữ, sau đó trình bày các lý do đứng đầu của nhóm trả lời không.",
    materialType: "Khảo sát", sourceKind: "official", imagePath: "/writing/q53/52.webp",
    materials: ["Nam: có 80%, không 20%; nữ: có 67%, không 33%", "Lý do nam: gánh nặng nuôi con, cuộc sống tự do", "Lý do nữ: cuộc sống tự do, duy trì đời sống công việc"],
    sourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    modelAnswer: "결혼문화연구소에서 20대 이상 성인 남녀 3,000명을 대상으로 ‘아이를 꼭 낳아야 하는가’에 대해 조사하였다. 그 결과 ‘그렇다’라고 응답한 남자는 80%, 여자는 67%였고, ‘아니다’라고 응답한 남자는 20%, 여자는 33%였다. 이들이 ‘아니다’라고 응답한 이유에 대해 남자는 양육비가 부담스러워서, 여자는 자유로운 생활을 원해서라고 응답한 경우가 가장 많았다. 이어 남자는 자유로운 생활을 원해서, 여자는 직장 생활을 유지하고 싶어서라고 응답하였다.",
    answerKind: "official", answerSourceUrl: "https://www.hancom.cn/usr/uploads/2022/07/1715921841.pdf", answerCharacterCount: 258,
    openingHint: { n1: "결혼문화연구소", n2: "20대 이상 성인 남녀 3,000명", n3: "아이를 꼭 낳아야 하는가", sentence: "결혼문화연구소에서 20대 이상 성인 남녀 3,000명을 대상으로 ‘아이를 꼭 낳아야 하는가’에 대해 조사하였다." },
  },
  {
    examId: "47", year: 2016, title: "Hiện trạng du học sinh nước ngoài tại Hàn Quốc",
    summary: "Mô tả mức tăng số du học sinh, nguyên nhân và kỳ vọng trong tương lai.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/47.webp",
    materials: ["2000: 4.000 người → 2016: 100.000 người", "Nguyên nhân: quan tâm tới Hàn Quốc/tiếng Hàn và nỗ lực thu hút của các trường đại học", "Kỳ vọng năm 2023: 200.000 du học sinh"],
    sourceUrl: "https://www.soruremu.com/minnatopik/kkm/",
    modelAnswer: "최근 국내에서 유학하는 외국인 유학생이 급증했다. 2000년에 4천 명이던 유학생이 가파른 상승세를 보이다 잠시 주춤하더니 다시 증가세를 보이며 2016년에 이르러 10만 명이 되었다. 이러한 증가의 원인으로 우선 외국인들의 한국과 한국어에 대한 관심이 증가한 것을 들 수 있다. 한국 대학에서 유학생을 유치하려는 노력도 유학생의 증가에 큰 영향을 미친 것으로 보인다. 이러한 영향이 계속 이어진다면 2023년에는 외국인 유학생이 20만 명에 이를 것으로 기대된다.",
    answerKind: "reference", answerSourceUrl: "https://learning-korean.com/topik/47-th-topik%E2%85%B1writing-questions-english-translations-model-answers/",
    openingHint: { n1: null, n2: null, n3: "국내 외국인 유학생 현황", sentence: "최근 국내에서 유학하는 외국인 유학생이 급증했다." },
  },
  {
    examId: "41", year: 2015, title: "Cách nâng cao năng lực viết",
    summary: "So sánh kết quả khảo sát giữa giáo viên và học sinh về ba phương pháp luyện viết.",
    materialType: "Khảo sát", sourceKind: "official", imagePath: "/writing/q53/41.webp",
    materials: ["Giáo viên: đọc nhiều 45%, chép bài hay 30%, luyện nhiều chủ đề 25%", "Học sinh: đọc nhiều 25%, chép bài hay 10%, luyện nhiều chủ đề 65%"],
    sourceUrl: "https://learning-korean.com/wp-content/uploads/TOPIK/41_TOPIK2/41_TOPIK2_Test-Listening-Writing.pdf",
    modelAnswer: "교사와 학생 300명을 대상으로 글쓰기 능력을 향상시키는 방법에 대해 설문 조사를 실시하였다. 그 결과 교사와 학생의 생각이 다르다는 것을 알 수 있었다. 교사의 경우 글을 잘 쓰려면 책을 많이 읽어야 한다가 45%로 가장 높게 나타났지만 학생의 경우에는 다양한 주제로 연습하기가 65%로 가장 높았다. 다음으로 교사는 좋은 글을 따라 써야 한다가 30%, 다양한 주제로 연습해야 한다가 25%를 차지했다. 반면에 학생들은 책을 많이 읽어야 한다가 25%로 나타났고, 좋은 글을 따라 써야 한다는 10%에 그쳤다.",
    answerKind: "official", answerSourceUrl: "https://a-plusthailand.com/wp-content/uploads/2025/04/41st-TOPIK-2-Answer.pdf",
    openingHint: { n1: null, n2: "교사와 학생 각 300명", n3: "글쓰기 능력을 향상시키는 방법", sentence: "교사와 학생 각 300명을 대상으로 글쓰기 능력을 향상시키는 방법에 대해 설문 조사를 실시하였다." },
  },
  {
    examId: "37", year: 2014, title: "Cách phân loại phương tiện truyền thông đại chúng",
    summary: "Giải thích ba nhóm phương tiện cùng ví dụ và đặc trưng của từng nhóm.",
    materialType: "Sơ đồ", sourceKind: "official", imagePath: "/writing/q53/37.webp",
    materials: ["Phương tiện in: sách, tạp chí, báo — lưu trữ lâu, độ tin cậy cao", "Phương tiện điện tử: TV, radio — truyền sinh động, giải trí tốt", "Phương tiện truyền thông: Internet — giao tiếp hai chiều, sản xuất nhiều thông tin"],
    sourceUrl: "https://kajiritate-no-hangul.com/TOPIK/37_TOPIK2_1.pdf",
    modelAnswer: "대중매체란 많은 사람에게 대량으로 정보와 생각을 전달하는 수단을 말한다. 이러한 대중매체에는 다양한 양식이 있는데, 표현 양식을 기준으로 나누면 크게 인쇄매체, 전파매체, 통신매체이다. 인쇄매체는 책이나 잡지, 신문 등으로 기록이 오래 보관되고 정보의 신뢰도가 높다는 특징이 있다. 다음으로 전파매체가 있는데 텔레비전, 라디오 등이 이에 속한다. 정보를 생생하게 전달하고 오락성이 뛰어나다는 특징을 가진다. 마지막으로 인터넷과 같은 통신매체를 들 수 있다. 쌍방향 소통이 가능하고 다량의 정보를 생산한다는 특징이 있다.",
    answerKind: "official", answerSourceUrl: "https://a-plusthailand.com/wp-content/uploads/2025/04/37th-TOPIK-2-Answer.pdf",
    openingHint: { n1: null, n2: null, n3: "표현 양식에 따른 대중매체의 분류", sentence: "대중매체는 표현 양식을 기준으로 크게 인쇄매체, 전파매체, 통신매체로 나눌 수 있다." },
  },
  {
    examId: "36", year: 2014, title: "Nguyên nhân và hiện trạng gia tăng hộ một người",
    summary: "Trình bày tỷ lệ hộ một người thay đổi và ba nguyên nhân được nêu trong đề.",
    materialType: "Biểu đồ", sourceKind: "official", imagePath: "/writing/q53/36.webp",
    materials: ["2000: 16% tổng số hộ → 2012: 26%", "Nguyên nhân: quan niệm hôn nhân thay đổi và sống độc thân tăng", "Dân số cao tuổi tăng; phụ nữ tham gia xã hội nhiều hơn"],
    sourceUrl: "https://kajiritate-no-hangul.com/TOPIK/36_TOPIK2_1.pdf",
    modelAnswer: "최근 한국 사회에서는 1인 가구가 계속 증가하고 있다. 2000년 전체 가구 수의 16%에 불과했던 1인 가구는 꾸준히 증가하여 2012년에는 26%에 도달했다. 12년 사이에 10%가 증가한 것이다. 이러한 증가의 원인은 다음과 같다. 첫째, 결혼관의 변화로 인한 독신자 수의 증가이다. 둘째, 노인 인구가 증가하면서 1인 가구도 증가하게 되었다. 셋째, 여성의 사회 진출도 1인 가구가 증가하는 데 영향을 주었다. 이러한 원인으로 1인 가구 수는 앞으로도 지속적으로 증가할 전망이다.",
    answerKind: "official", answerSourceUrl: "https://a-plusthailand.com/wp-content/uploads/2025/04/36th-TOPIK-2-Answer.pdf",
    openingHint: { n1: null, n2: null, n3: "1인 가구 증가 원인 및 현황", sentence: "최근 한국 사회에서는 1인 가구가 계속 증가하고 있다." },
  },
  {
    examId: "35", year: 2014, title: "Cơ sở công cộng cần thiết theo độ tuổi",
    summary: "So sánh nhu cầu của nhóm tuổi 30 và 60, sau đó nêu nhận xét dựa trên số liệu.",
    materialType: "Khảo sát", sourceKind: "official", imagePath: "/writing/q53/35.webp",
    materials: ["Tuổi 30: công viên 22%, bệnh viện/nhà thuốc 28%, biểu diễn/trung tâm văn hóa 40%, khác 10%", "Tuổi 60: công viên 22%, bệnh viện/nhà thuốc 50%, biểu diễn/trung tâm văn hóa 23%, khác 5%"],
    sourceUrl: "https://koreya.kr/m/19?category=914318",
    modelAnswer: "30대와 60대 성인 남녀를 대상으로 필요하다고 생각하는 공공시설에 대한 설문조사를 실시하였다. 조사 결과 30대의 경우 공연장·문화센터가 40%로 가장 높게 나타났으며 병원·약국이 28%로 그 뒤를 이었다. 반면에 60대는 병원·약국이 전체의 절반 수준인 50%로 가장 높게 나타났으며 공연장·문화센터가 23%로 조사되었다. 공원 시설의 필요성에 대한 견해는 30대와 60대가 22%로 동일하게 나타났다. 이상의 설문 조사 결과를 통해 자신의 나이와 직접적으로 관계가 있는 공공시설에 대한 요구가 상대적으로 크다는 사실을 알 수 있다.",
    answerKind: "official", answerSourceUrl: "https://a-plusthailand.com/wp-content/uploads/2025/04/35th-TOPIK-2-Answer.pdf",
    openingHint: { n1: null, n2: "30대와 60대 성인 남녀", n3: "필요하다고 생각하는 공공시설", sentence: "30대와 60대 성인 남녀를 대상으로 필요하다고 생각하는 공공시설에 대한 설문조사를 실시하였다." },
  },
];
