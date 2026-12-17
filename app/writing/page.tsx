import { CatalogFooter, CatalogHeader } from "../catalog-shell";
import { mascotAssets } from "../mascot-assets";
import { WritingPractice } from "./writing-practice";

export const metadata = {
  title: "Luyện viết TOPIK II câu 53",
  description: "Luyện viết TOPIK II câu 53: phân tích biểu đồ, bảng, sơ đồ — đề công khai kèm hướng dẫn tiếng Việt.",
  alternates: { canonical: "/writing" },
};

export default function WritingPage() {
  return (
    <main className="catalog-page writing-page">
      <CatalogHeader
        active="study"
        heroAsset={mascotAssets.studying}
        subtitle="Viết đúng dữ liệu · Đủ 200–300 ký tự · Đúng văn phong"
        title="Luyện viết TOPIK II · Câu 53"
      />
      <WritingPractice />
      <CatalogFooter
        title="TOPIK II 쓰기 53번"
        description="Kho đề phân tích biểu đồ, bảng và sơ đồ để luyện viết 200–300 ký tự."
      />
    </main>
  );
}
