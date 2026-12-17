import type { PictureLesson } from "./model";

const walkDog: PictureLesson = {
  id: "walk-dog-in-the-park",
  title: "공원에서 강아지와 산책해요",
  subtitle: "아버지와 딸이 강아지를 데리고 공원을 걷고 있습니다.",
  category: "가족", level: 1, estimatedMinutes: 8, image: "/picture-learning/walk-dog.png", imageAlt: "공원에서 가족이 강아지와 함께 시간을 보내는 장면", status: "PUBLISHED",
  stages: [
    { id: "observe", title: "사진을 관찰해요", instruction: "사진 속 사람들은 무엇을 하고 있나요? 먼저 생각한 뒤 답을 골라 보세요.", exercise: { id: "observe", type: "multiple-choice", prompt: "사진 속 사람들은 무엇을 하고 있나요?", options: ["산책하고 있습니다", "요리하고 있습니다", "공부하고 있습니다"], answer: "산책하고 있습니다", hint: "공원에서 강아지와 함께 움직이고 있어요.", explanation: "사람들이 강아지를 데리고 공원을 걷고 있으므로 ‘산책하고 있습니다’가 맞습니다." } },
    { id: "vocabulary", title: "사진 속 단어를 찾아요", instruction: "사진에서 볼 수 있는 행동과 장소를 떠올려 보세요.", exercise: { id: "vocabulary", type: "multiple-choice", prompt: "‘산책하다’와 가장 가까운 뜻은 무엇인가요?", options: ["걷다", "요리하다", "기다리다"], answer: "걷다", explanation: "‘산책하다’는 기분 전환을 하려고 걷는다는 뜻입니다." } },
    { id: "grammar", title: "문법을 문맥에서 익혀요", instruction: "지금 진행 중인 행동을 말할 때 ‘-고 있다’를 사용합니다.", exercise: { id: "grammar", type: "fill-blank", prompt: "아버지와 딸이 강아지와 함께 공원을 ___ 있습니다.", acceptedAnswers: ["산책하고"], hint: "‘산책하다’에 ‘-고 있다’를 연결해 보세요.", explanation: "동사 어간에 ‘-고 있다’를 붙여 현재 진행 중인 행동을 표현합니다." } },
    { id: "order", title: "문장을 완성해요", instruction: "단어를 자연스러운 순서로 배열해 보세요.", exercise: { id: "order", type: "sentence-order", prompt: "다음 단어로 자연스러운 문장을 만들어 보세요.", tokens: ["공원에서", "아버지와 딸이", "강아지를", "데리고", "산책하고 있습니다"], acceptedAnswers: ["아버지와 딸이 공원에서 강아지를 데리고 산책하고 있습니다", "공원에서 아버지와 딸이 강아지를 데리고 산책하고 있습니다"], explanation: "장소를 나타내는 ‘공원에서’는 주어 뒤나 문장 앞에 올 수 있습니다." } },
    { id: "write", title: "사진을 설명해 보세요", instruction: "사진을 보고 한국어로 한두 문장을 직접 써 보세요. 정답과 달라도 사진과 관련 있고 자연스러우면 괜찮습니다.", exercise: { id: "write", type: "short-answer", prompt: "사진 속 장면을 한국어로 설명해 보세요.", acceptedAnswers: [""], hint: "‘누가 무엇을 하고 있습니다’ 형태로 시작해 보세요.", explanation: "직접 쓴 문장을 완성한 뒤 다음 단계에서 예시 표현을 확인할 수 있습니다." } },
  ],
  vocabulary: [{ term: "산책하다", meaning: "đi dạo", example: "저녁에 공원에서 산책해요." }, { term: "강아지", meaning: "chó con", example: "강아지가 공원에서 뛰어요." }, { term: "데리고", meaning: "dẫn theo", example: "동생을 데리고 병원에 갔어요." }],
  grammar: [{ pattern: "V-고 있다", meaning: "đang làm gì", usage: "Diễn tả hành động đang diễn ra.", example: "아이들이 공원에서 놀고 있어요." }],
  modelDescription: { korean: "아버지와 딸이 강아지를 데리고 공원에서 산책하고 있습니다. 날씨가 좋아서 가족이 함께 즐거운 시간을 보내고 있습니다.", vietnamese: "Một người bố và con gái đang dắt chó đi dạo trong công viên. Vì thời tiết đẹp nên gia đình đang tận hưởng thời gian vui vẻ bên nhau." },
};

function lesson(input: Omit<PictureLesson, "stages" | "status"> & { stages: PictureLesson["stages"] }): PictureLesson { return { ...input, status: "PUBLISHED" }; }

export const pictureLessons: PictureLesson[] = [
  walkDog,
  lesson({ id: "study-at-the-desk", title: "책상에서 공부해요", subtitle: "한 사람이 책상에서 책을 읽고 공부하고 있습니다.", category: "일상생활", level: 1, estimatedMinutes: 7, image: "/picture-learning/study-desk.png", imageAlt: "책상에서 학습하는 사람의 장면", stages: [
    { id: "observe", title: "사진을 관찰해요", instruction: "사진 속 사람의 행동을 골라 보세요.", exercise: { id: "observe", type: "multiple-choice", prompt: "사진 속 사람은 무엇을 하고 있나요?", options: ["공부하고 있습니다", "버스를 기다리고 있습니다", "요리하고 있습니다"], answer: "공부하고 있습니다", explanation: "책상 앞에서 책과 노트를 보고 있으므로 공부하는 상황입니다." } },
    { id: "vocabulary", title: "학습 단어를 익혀요", instruction: "공부하는 장소와 물건을 생각해 보세요.", exercise: { id: "vocabulary", type: "multiple-choice", prompt: "책을 읽고 글을 쓰는 장소는 어디인가요?", options: ["책상", "정류장", "주방"], answer: "책상", explanation: "책상은 공부하거나 글을 쓰는 데 사용하는 가구입니다." } },
    { id: "grammar", title: "-면서를 사용해요", instruction: "두 행동을 동시에 할 때 ‘-면서’를 사용할 수 있습니다.", exercise: { id: "grammar", type: "fill-blank", prompt: "음악을 들으___ 공부하고 있어요.", acceptedAnswers: ["면서"], explanation: "‘듣다’에 ‘-으면서’를 붙여 두 행동이 동시에 일어남을 말합니다." } },
    { id: "order", title: "문장을 완성해요", instruction: "단어를 자연스러운 순서로 배열하세요.", exercise: { id: "order", type: "sentence-order", prompt: "다음 단어로 문장을 만들어 보세요.", tokens: ["학생이", "책상에서", "한국어를", "공부하고 있습니다"], acceptedAnswers: ["학생이 책상에서 한국어를 공부하고 있습니다"], explanation: "주어, 장소, 목적어, 서술어 순서로 배열합니다." } },
    { id: "write", title: "사진을 설명해 보세요", instruction: "사진 속 학습 장면을 한두 문장으로 써 보세요.", exercise: { id: "write", type: "short-answer", prompt: "사진 속 사람은 무엇을 하고 있나요?", acceptedAnswers: [""], hint: "‘책상에서’와 ‘공부하고 있어요’를 사용해 보세요.", explanation: "사진과 관련된 자신의 문장을 작성했습니다." } },
  ], vocabulary: [{ term: "책상", meaning: "bàn học", example: "책상 위에 책이 있어요." }, { term: "공부하다", meaning: "học", example: "도서관에서 공부해요." }, { term: "노트", meaning: "vở ghi chép", example: "노트에 문장을 써요." }], grammar: [{ pattern: "V-(으)면서", meaning: "vừa làm A vừa làm B", usage: "Diễn tả hai hành động đồng thời.", example: "음악을 들으면서 책을 읽어요." }], modelDescription: { korean: "한 사람이 책상에서 책과 노트를 보면서 한국어를 공부하고 있습니다.", vietnamese: "Một người đang học tiếng Hàn tại bàn, vừa xem sách vừa nhìn vở ghi chép." } }),
  lesson({ id: "family-cooking-together", title: "가족이 함께 요리해요", subtitle: "가족이 주방에서 음식을 준비하고 있습니다.", category: "음식", level: 2, estimatedMinutes: 9, image: "/picture-learning/cooking-family.png", imageAlt: "가족이 주방에서 함께 음식을 준비하는 장면", stages: [
    { id: "observe", title: "사진을 관찰해요", instruction: "사진 속 가족의 활동을 골라 보세요.", exercise: { id: "observe", type: "multiple-choice", prompt: "가족은 어디에서 무엇을 하고 있나요?", options: ["주방에서 요리하고 있습니다", "공원에서 운동하고 있습니다", "교실에서 공부하고 있습니다"], answer: "주방에서 요리하고 있습니다", explanation: "가족이 주방에서 재료를 준비하고 있으므로 요리하는 장면입니다." } },
    { id: "vocabulary", title: "음식 단어를 익혀요", instruction: "요리할 때 사용하는 동작을 떠올려 보세요.", exercise: { id: "vocabulary", type: "multiple-choice", prompt: "재료를 칼로 작게 만드는 행동은 무엇인가요?", options: ["썰다", "기다리다", "타다"], answer: "썰다", explanation: "‘썰다’는 칼로 음식 재료를 자르는 행동입니다." } },
    { id: "grammar", title: "-아서/어서를 사용해요", instruction: "행동의 순서나 이유를 연결해 보세요.", exercise: { id: "grammar", type: "fill-blank", prompt: "채소를 씻___ 잘라요.", acceptedAnswers: ["어서", "고"], explanation: "‘씻어서’는 채소를 씻은 다음 자르는 순서를 자연스럽게 연결합니다." } },
    { id: "order", title: "문장을 완성해요", instruction: "가족의 행동을 자연스럽게 배열하세요.", exercise: { id: "order", type: "sentence-order", prompt: "다음 단어로 문장을 만들어 보세요.", tokens: ["가족이", "주방에서", "함께", "음식을", "만들고 있습니다"], acceptedAnswers: ["가족이 주방에서 함께 음식을 만들고 있습니다"], explanation: "‘함께’는 가족이 같이 행동한다는 뜻을 더해 줍니다." } },
    { id: "write", title: "사진을 설명해 보세요", instruction: "가족이 무엇을 준비하는지 두세 문장으로 써 보세요.", exercise: { id: "write", type: "short-answer", prompt: "가족의 요리 활동을 한국어로 설명해 보세요.", acceptedAnswers: [""], hint: "‘가족이 함께’와 ‘주방에서’를 사용해 보세요.", explanation: "직접 만든 설명은 요리 장면의 관찰과 표현 연습을 위한 답입니다." } },
  ], vocabulary: [{ term: "주방", meaning: "nhà bếp", example: "주방에서 저녁을 만들어요." }, { term: "재료", meaning: "nguyên liệu", example: "요리 재료를 준비했어요." }, { term: "썰다", meaning: "thái, cắt", example: "양파를 잘게 썰어요." }], grammar: [{ pattern: "V-아/어서", meaning: "rồi/vì", usage: "Nối các hành động theo thứ tự hoặc nêu lý do.", example: "손을 씻어서 요리를 시작해요." }], modelDescription: { korean: "가족이 주방에서 함께 음식을 만들고 있습니다. 한 사람은 채소를 준비하고 다른 사람은 재료를 섞고 있습니다.", vietnamese: "Gia đình đang cùng nhau nấu ăn trong bếp. Một người chuẩn bị rau củ, người khác trộn các nguyên liệu." } }),
  lesson({ id: "waiting-for-the-bus", title: "버스를 기다려요", subtitle: "사람들이 정류장에서 버스를 기다리고 있습니다.", category: "교통", level: 2, estimatedMinutes: 8, image: "/picture-learning/bus-stop.png", imageAlt: "사람들이 도시의 버스 정류장에서 기다리는 장면", stages: [
    { id: "observe", title: "사진을 관찰해요", instruction: "사람들이 다음에 무엇을 하려고 하는지 생각해 보세요.", exercise: { id: "observe", type: "multiple-choice", prompt: "사람들은 무엇을 기다리고 있나요?", options: ["버스를 기다리고 있습니다", "회의를 하고 있습니다", "음식을 만들고 있습니다"], answer: "버스를 기다리고 있습니다", explanation: "사람들이 버스 정류장에 서 있으므로 버스를 기다리는 상황입니다." } },
    { id: "vocabulary", title: "교통 단어를 익혀요", instruction: "버스를 타기 전에 있는 장소를 떠올려 보세요.", exercise: { id: "vocabulary", type: "multiple-choice", prompt: "버스를 기다리는 장소는 무엇인가요?", options: ["정류장", "주방", "회의실"], answer: "정류장", explanation: "정류장은 버스나 기차를 기다리고 타는 장소입니다." } },
    { id: "grammar", title: "-(으)려고를 사용해요", instruction: "목적이나 의도를 표현할 때 사용합니다.", exercise: { id: "grammar", type: "fill-blank", prompt: "학교에 가___ 버스를 기다려요.", acceptedAnswers: ["려고"], explanation: "‘가려고’는 학교에 가려는 목적을 나타냅니다." } },
    { id: "order", title: "문장을 완성해요", instruction: "장소와 행동을 자연스럽게 연결하세요.", exercise: { id: "order", type: "sentence-order", prompt: "다음 단어로 문장을 만들어 보세요.", tokens: ["사람들이", "정류장에서", "버스를", "기다리고 있습니다"], acceptedAnswers: ["사람들이 정류장에서 버스를 기다리고 있습니다"], explanation: "장소 뒤에 목적어와 행동을 이어서 말합니다." } },
    { id: "write", title: "사진을 설명해 보세요", instruction: "사람들이 어디에서 무엇을 하는지 써 보세요.", exercise: { id: "write", type: "short-answer", prompt: "사진 속 사람들의 행동을 설명해 보세요.", acceptedAnswers: [""], hint: "‘정류장에서 버스를 기다리고 있습니다’를 활용해 보세요.", explanation: "관찰한 장면을 자신의 말로 표현했습니다." } },
  ], vocabulary: [{ term: "정류장", meaning: "trạm dừng", example: "정류장에서 버스를 기다려요." }, { term: "기다리다", meaning: "chờ đợi", example: "친구를 기다리고 있어요." }, { term: "타다", meaning: "lên/đi phương tiện", example: "버스를 타고 학교에 가요." }], grammar: [{ pattern: "V-(으)려고", meaning: "định/để làm gì", usage: "Diễn tả mục đích hoặc ý định.", example: "친구를 만나려고 버스를 탔어요." }], modelDescription: { korean: "사람들이 버스 정류장에서 버스를 기다리고 있습니다. 학교나 회사에 가려고 차례를 지키며 서 있습니다.", vietnamese: "Mọi người đang chờ xe buýt tại trạm. Họ đứng xếp hàng để đi học hoặc đi làm." } }),
  lesson({ id: "office-team-meeting", title: "회의실에서 회의해요", subtitle: "직장인들이 회의실에서 의견을 나누고 있습니다.", category: "직장생활", level: 3, estimatedMinutes: 10, image: "/picture-learning/office-meeting.png", imageAlt: "직장인들이 회의실에서 함께 의견을 나누는 장면", stages: [
    { id: "observe", title: "사진을 관찰해요", instruction: "사람들의 관계와 활동을 생각해 보세요.", exercise: { id: "observe", type: "multiple-choice", prompt: "사람들은 무엇을 하고 있나요?", options: ["회의를 하고 있습니다", "강아지와 산책하고 있습니다", "버스를 기다리고 있습니다"], answer: "회의를 하고 있습니다", explanation: "회의실에서 사람들이 자료를 보며 의견을 나누고 있습니다." } },
    { id: "vocabulary", title: "직장 단어를 익혀요", instruction: "회의에서 의견을 말할 때 사용하는 단어를 찾아 보세요.", exercise: { id: "vocabulary", type: "multiple-choice", prompt: "회의에서 생각이나 주장을 말하는 것은 무엇인가요?", options: ["의견을 나누다", "잠을 자다", "요리하다"], answer: "의견을 나누다", explanation: "‘의견을 나누다’는 서로 생각을 이야기한다는 뜻입니다." } },
    { id: "grammar", title: "-기 위해서를 사용해요", instruction: "목적을 조금 더 격식 있게 표현해 보세요.", exercise: { id: "grammar", type: "fill-blank", prompt: "문제를 해결하___ 회의를 하고 있습니다.", acceptedAnswers: ["기 위해서"], explanation: "‘-기 위해서’는 어떤 목적을 이루기 위한 행동을 표현합니다." } },
    { id: "order", title: "문장을 완성해요", instruction: "회의의 목적과 행동을 자연스럽게 배열하세요.", exercise: { id: "order", type: "sentence-order", prompt: "다음 단어로 문장을 만들어 보세요.", tokens: ["직장인들이", "문제를 해결하기 위해서", "회의실에서", "의견을 나누고 있습니다"], acceptedAnswers: ["직장인들이 문제를 해결하기 위해서 회의실에서 의견을 나누고 있습니다", "직장인들이 회의실에서 문제를 해결하기 위해서 의견을 나누고 있습니다"], explanation: "목적 표현은 행동 앞에 놓아 목적을 분명하게 할 수 있습니다." } },
    { id: "write", title: "사진을 설명해 보세요", instruction: "회의의 목적과 분위기를 두세 문장으로 설명해 보세요.", exercise: { id: "write", type: "short-answer", prompt: "회의실 장면을 한국어로 설명해 보세요.", acceptedAnswers: [""], hint: "‘의견을 나누다’ 또는 ‘문제를 해결하기 위해서’를 사용해 보세요.", explanation: "사진을 근거로 자신의 해석을 한국어로 구성했습니다." } },
  ], vocabulary: [{ term: "회의실", meaning: "phòng họp", example: "오후에 회의실에서 만나요." }, { term: "의견", meaning: "ý kiến", example: "회의에서 의견을 말했어요." }, { term: "해결하다", meaning: "giải quyết", example: "문제를 함께 해결해요." }], grammar: [{ pattern: "V-기 위해서", meaning: "để làm gì", usage: "Nêu mục đích một cách rõ ràng, thường dùng trong văn viết và công việc.", example: "목표를 달성하기 위해서 계획을 세웠어요." }], modelDescription: { korean: "직장인들이 회의실에서 문제를 해결하기 위해서 의견을 나누고 있습니다. 모두 자료를 확인하며 진지하게 회의에 참여하고 있습니다.", vietnamese: "Các nhân viên đang trao đổi ý kiến trong phòng họp để giải quyết vấn đề. Mọi người kiểm tra tài liệu và nghiêm túc tham gia cuộc họp." } })
];

export function getPictureLesson(id: string) {
  return pictureLessons.find((lesson) => lesson.id === id);
}

export function getPictureCategories() {
  return [...new Set(pictureLessons.map((lesson) => lesson.category))];
}
