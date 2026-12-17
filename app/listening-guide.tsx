"use client";

import { useEffect, useRef } from "react";

export function ListeningGuide({ open, playing, error, onPlay, onClose }: {
  open: boolean;
  playing: boolean;
  error: string;
  onPlay: () => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} className="listening-guide" aria-labelledby="listening-guide-title" onCancel={onClose}>
      <header>
        <span>TRƯỚC KHI LÀM BÀI NGHE</span>
        <button type="button" aria-label="Đóng hướng dẫn âm thanh" onClick={onClose}>×</button>
      </header>
      <h2 id="listening-guide-title">Bạn đã nghe rõ âm thanh chưa?</h2>
      <p>Một số trình duyệt cần bạn nhấn phát để bật âm thanh. Hãy kiểm tra trước khi tiếp tục làm bài.</p>
      <ol>
        <li><strong>Kiểm tra loa hoặc tai nghe</strong><p>Tăng âm lượng media, bỏ tắt tiếng tab và kiểm tra âm thanh có đang chuyển sang tai nghe Bluetooth không.</p></li>
        <li><strong>Nhấn phát âm thanh</strong><p>Nút bên dưới phát trực tiếp bài nghe của đề. Bạn có thể tạm dừng bằng nút phát trên đầu đề.</p></li>
        <li><strong>Nếu vẫn chưa nghe thấy</strong><p>Kiểm tra kết nối mạng rồi nhấn thử lại. Nếu đang mở trong Zalo hoặc Facebook, hãy mở trang bằng Safari hoặc Chrome và nhấn phát lại.</p></li>
      </ol>
      <p role="status" className="listening-guide-status">{error || (playing ? "Bài nghe đang phát. Nếu chưa nghe thấy, hãy kiểm tra âm lượng và thiết bị đầu ra." : "Nhấn nút bên dưới khi bạn sẵn sàng nghe.")}</p>
      <p className="listening-guide-note">Thời gian làm bài vẫn đang chạy. Bạn luôn có thể mở lại hướng dẫn từ “Không nghe thấy âm thanh?”.</p>
      <footer>
        <button type="button" onClick={onPlay}>{playing ? "Phát lại từ vị trí hiện tại" : "Phát / thử lại âm thanh"}</button>
        <button type="button" onClick={onClose}>{playing ? "Đã nghe rõ · Tiếp tục" : "Đóng hướng dẫn"}</button>
      </footer>
    </dialog>
  );
}
