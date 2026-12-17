// Driver.js 1.8 product tour: driver({ steps }).drive()
// Sources:
// https://driverjs.com/docs/basic-usage
// https://driverjs.com/docs/configuration (skipMissingElement, onDestroyed, button labels)

export const welcomeTourStorageKey = "topik-welcome-tour";
export const welcomeTourDone = "done";

export function shouldStartWelcomeTour(
  stored: string | null,
  installGuideSeen = true,
  shadowingIntroSeen = true,
) {
  if (!installGuideSeen || !shadowingIntroSeen) return false;
  return stored !== welcomeTourDone;
}

export const welcomeTourSteps = [
  {
    popover: {
      title: "Chào mừng đến TOPIK",
      description: "Mình dẫn bạn qua vài chỗ chính: menu học, luyện đề, và game từ vựng. Chưa đầy một phút.",
    },
  },
  {
    element: '[data-tour="home"]',
    popover: {
      title: "Về trang chủ",
      description: "Bấm logo bất cứ lúc nào để quay lại danh sách đề thi.",
      side: "bottom" as const,
    },
  },
  {
    element: '[data-tour="menu"]',
    popover: {
      title: "Menu học tập",
      description: "Mở menu này để vào luyện đề, học theo dạng, từ vựng, flashcard và game từ vựng.",
      side: "left" as const,
    },
  },
  {
    element: '[data-tour="exams"]',
    popover: {
      title: "Luyện đề thi",
      description: "Chọn kỳ thi, TOPIK I hoặc II, nghe hoặc đọc — làm như đề thật.",
      side: "top" as const,
    },
  },
  {
    element: '[data-tour="study"]',
    popover: {
      title: "Học có lộ trình",
      description: "Hiểu dạng câu, luyện từng nhóm, rồi phân tích đề khi bạn đã quen.",
      side: "top" as const,
    },
  },
  {
    element: '[data-tour="games"]',
    popover: {
      title: "Game từ vựng",
      description: "Chơi phản xạ nghĩa để kéo dài chuỗi. Chuỗi tốt nhất lên bảng xếp hạng.",
      side: "left" as const,
    },
  },
];

export function welcomeTourStepsFor(root: { querySelector: (selector: string) => unknown }) {
  return welcomeTourSteps.filter((step) => !("element" in step) || !step.element || Boolean(root.querySelector(step.element)));
}

export function welcomeTourOptions(root?: { querySelector: (selector: string) => unknown }) {
  return {
    showProgress: true,
    progressText: "{{current}} / {{total}}",
    nextBtnText: "Tiếp",
    prevBtnText: "Trước",
    doneBtnText: "Xong",
    overlayColor: "#132a46",
    overlayOpacity: 0.55,
    stagePadding: 8,
    stageRadius: 12,
    popoverClass: "welcome-tour-popover",
    disableActiveInteraction: true,
    skipMissingElement: true,
    showButtons: ["next", "close"] as Array<"next" | "close">,
    steps: root ? welcomeTourStepsFor(root) : [...welcomeTourSteps],
  };
}
