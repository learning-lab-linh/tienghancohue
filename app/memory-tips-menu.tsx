"use client";

import { Brain, Clapperboard, MessageSquareText, SearchCheck, Sparkles, TimerReset, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const memoryTips = [
  {
    icon: Clapperboard,
    title: "Biến từ thành cảnh phim",
    description: "Tạo một hình ảnh chuyển động, nhiều màu và hơi vô lý. Não nhớ cảnh đặc biệt tốt hơn chữ rời rạc.",
    action: "Ví dụ: 학교 — tưởng tượng một ngôi trường khổng lồ đang đi bộ.",
  },
  {
    icon: Sparkles,
    title: "Phóng đại liên tưởng",
    description: "Làm vật thể cực lớn, cực nhỏ hoặc phát ra âm thanh kỳ lạ để tạo dấu ấn cảm xúc.",
    action: "Dành 3 giây nhìn rõ cảnh trong đầu trước khi lật thẻ.",
  },
  {
    icon: SearchCheck,
    title: "Tự kiểm tra",
    description: "Che nghĩa và cố nhớ trước. Việc tự gọi lại thông tin giúp nhớ bền hơn chỉ đọc đi đọc lại.",
    action: "Đoán thành tiếng, sau đó mới lật Flashcard để kiểm tra.",
  },
  {
    icon: TimerReset,
    title: "Ôn cách quãng",
    description: "Ôn lại ngay trước khi quên thay vì học dồn trong một buổi.",
    action: "Ôn sau 10 phút, 1 ngày, 3 ngày, 7 ngày và 14 ngày.",
  },
  {
    icon: MessageSquareText,
    title: "Đặt từ vào câu của bạn",
    description: "Gắn từ mới với một người, nơi chốn hoặc việc thật trong đời sống để tạo nhiều đường truy xuất ký ức.",
    action: "Nói một câu ngắn có từ mới ngay sau khi đánh dấu “Đã nhớ”.",
  },
] as const;

export function MemoryTipsMenu({ onBeforeOpen }: { onBeforeOpen?: () => void } = {}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const openGuide = () => {
    onBeforeOpen?.();
    dialogRef.current?.showModal();
  };

  return (
    <>
      <button className="memory-tips-trigger" type="button" aria-haspopup="dialog" onClick={openGuide}>
        <Brain aria-hidden="true" />
        <span>Mẹo siêu trí nhớ</span>
      </button>
      {mounted && createPortal(
        <dialog
          className="memory-tips-dialog"
          ref={dialogRef}
          aria-labelledby="memory-tips-title"
          aria-describedby="memory-tips-description"
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="memory-tips-panel">
            <header>
              <span><Brain aria-hidden="true" /></span>
              <div><small>HỌC ÍT · NHỚ LÂU</small><h2 id="memory-tips-title">Mẹo siêu trí nhớ</h2></div>
              <form method="dialog"><button autoFocus type="submit" aria-label="Đóng mẹo siêu trí nhớ"><X aria-hidden="true" /></button></form>
            </header>
            <p id="memory-tips-description">Năm kỹ thuật đơn giản để biến mỗi Flashcard thành một ký ức dễ gọi lại.</p>
            <div className="memory-tips-list">
              {memoryTips.map((tip, index) => {
                const Icon = tip.icon;
                return (
                  <article key={tip.title}>
                    <span><Icon aria-hidden="true" /></span>
                    <div><small>0{index + 1}</small><h3>{tip.title}</h3><p>{tip.description}</p><em>{tip.action}</em></div>
                  </article>
                );
              })}
            </div>
            <footer><strong>Quy trình 20 giây</strong><span>Nhìn từ → tạo cảnh → đoán nghĩa → lật thẻ → nói một câu.</span></footer>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
