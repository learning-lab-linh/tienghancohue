import { CatalogHeader, CatalogFooter } from "@/app/catalog-shell";
import { pictureLessons } from "./data";
import { PictureHome } from "./picture-home";

export const metadata = { title: "Học tiếng Hàn qua hình ảnh — TOPIK.Today", description: "Quan sát, chọn đáp án và tự viết câu tiếng Hàn qua những bài học hình ảnh ngắn." };

export default function PictureLearningPage() {
  return <main className="catalog-page picture-page"><CatalogHeader active="study" subtitle="Quan sát · nói · viết · nhớ lâu hơn" title="Học tiếng Hàn qua hình ảnh" /><PictureHome lessons={pictureLessons} /><CatalogFooter /></main>;
}
