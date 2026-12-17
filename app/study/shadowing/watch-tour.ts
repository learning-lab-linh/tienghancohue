// Driver.js tour for shadowing watch / fullscreen cinema.
// Pattern mirrors app/welcome-tour.ts

export const shadowingWatchTourStorageKey = "topik-shadowing-watch-tour";
export const shadowingWatchTourDone = "done";

export function shouldStartShadowingWatchTour(stored: string | null) {
  return stored !== shadowingWatchTourDone;
}

export const shadowingWatchTourSteps = [
  {
    popover: {
      title: "Xem phim mượt hơn",
      description:
        "Vài mẹo nhỏ để đỡ lag: ưu tiên Wi‑Fi, đợi poster/video sẵn sàng rồi mới Phát, và tránh tua lung tung ngay lúc mới mở.",
    },
  },
  {
    element: '[data-tour="shadowing-stage"]',
    popover: {
      title: "Để video kịp tải",
      description:
        "Phim full khá nặng. Chạm hoặc nhấn Space để phát/tạm dừng. Nếu bị giật, tạm dừng 5–10 giây để máy buffer rồi xem tiếp.",
      side: "bottom" as const,
    },
  },
  {
    element: '[data-tour="shadowing-layout"]',
    popover: {
      title: "Layout xem phim",
      description:
        "Nút này bật chế độ Xem phim (video lớn, phụ đề Hàn trên khung). Trên điện thoại sẽ tự xoay ngang. Muốn luyện từng câu thì chuyển lại Luyện tập.",
      side: "left" as const,
    },
  },
  {
    element: '[data-tour="shadowing-fullscreen"]',
    popover: {
      title: "Toàn màn hình",
      description:
        "Xem đắm hơn trên màn lớn. Điện thoại tự xoay ngang. Esc hoặc nút thu nhỏ để thoát. Thanh tua chỉ hiện khi bạn tạm dừng.",
      side: "left" as const,
    },
  },
  {
    element: '[data-tour="shadowing-caption"]',
    popover: {
      title: "Phụ đề tiếng Hàn",
      description:
        "Câu Hàn hiện phía trên; từ đang nói được highlight. Phim đã có sẵn tiếng Việt nên không chồng bản dịch thêm.",
      side: "bottom" as const,
    },
  },
  {
    element: '[data-tour="shadowing-seek"]',
    popover: {
      title: "Tua khi đã dừng",
      description:
        "Tạm dừng rồi mới kéo thanh tiến trình. Tua khi đang phát dễ làm iPhone/Safari phải tải lại và bị lag.",
      side: "top" as const,
    },
  },
];

export function shadowingWatchTourStepsFor(root: { querySelector: (selector: string) => unknown }) {
  return shadowingWatchTourSteps.filter(
    (step) => !("element" in step) || !step.element || Boolean(root.querySelector(step.element)),
  );
}

export function shadowingWatchTourOptions(root?: { querySelector: (selector: string) => unknown }) {
  return {
    showProgress: true,
    progressText: "{{current}} / {{total}}",
    nextBtnText: "Tiếp",
    prevBtnText: "Trước",
    doneBtnText: "Xong",
    overlayColor: "#1a2418",
    overlayOpacity: 0.58,
    stagePadding: 10,
    stageRadius: 14,
    popoverClass: "shadowing-watch-tour-popover",
    disableActiveInteraction: true,
    skipMissingElement: true,
    showButtons: ["next", "previous", "close"] as Array<"next" | "previous" | "close">,
    steps: root ? shadowingWatchTourStepsFor(root) : [...shadowingWatchTourSteps],
  };
}
