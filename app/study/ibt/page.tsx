import { OfficialIbtTutorial } from "./official-ibt-tutorial";
import { officialIbtTutorial } from "./official-ibt-tutorial-data";
import "./ibt.css";

export const metadata = {
  title: "TOPIK II IBT 체험 — đề trải nghiệm chính thức",
  description: "Trải nghiệm trọn bộ giao diện TOPIK II IBT chính thức: Nghe 30 câu, Đọc 30 câu và Viết 3 câu.",
  alternates: { canonical: "/study/ibt" },
};

export default function IbtPage() {
  return <OfficialIbtTutorial tutorial={officialIbtTutorial} />;
}
