'use client';
export default function StoryError({ reset }: { reset: () => void }) {
  return <main style={{ maxWidth: 640, margin: '80px auto', padding: 24 }}><h1>Chưa mở được thư viện truyện</h1><p>Không kết nối được dữ liệu. Bạn hãy thử lại sau một chút.</p><button onClick={reset}>Thử lại</button></main>;
}
