# TOPIK — linh vật học tập bổ sung

Tạo bằng công cụ imagegen tích hợp, ngày 2026-09-22. Ảnh tham chiếu nhận diện: `public/mascots/grammar-hero.png`. Prompt đầy đủ nằm trong `prompts.json`.

| Ảnh | Mục đích | R2 object key |
| --- | --- | --- |
| listening.png | Luyện nghe với tai nghe | mascots/learning-v3/listening.png |
| speaking.png | Luyện nói với micro | mascots/learning-v3/speaking.png |
| roadmap.png | Lộ trình học tập | mascots/learning-v3/roadmap.png |

Đã tải cả ba ảnh PNG lên R2 và xác nhận ContentLength bằng bản gốc. File trong thư mục này là bản nguồn/dự phòng; R2 là nơi lưu media production theo quy ước dự án.

Giao diện dùng URL `https://media.topik.today/mascots/learning-v3/` qua `app/mascot-assets.ts`: bản đồ ở đầu trang `/study`, tai nghe ở `/study/types` khi chọn kỹ năng nghe, micro ở đầu các trang danh mục Shadowing. Không thêm ảnh vào màn hình làm bài hoặc trình phát video.
