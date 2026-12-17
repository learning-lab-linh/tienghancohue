import { Sparkles } from "lucide-react";
import { GamesPageFrame } from "./games-page-frame";
import { GameModeNav } from "./vocabulary-game-hub";

export const metadata = {
  title: "Game từ vựng tiếng Hàn TOPIK",
  description: "Luyện phản xạ nghĩa, ghép từ Hàn–Việt và ghi nhớ từ vựng TOPIK qua mini game miễn phí.",
  alternates: { canonical: "/study/games" },
};

export default function VocabularyGamesPage() {
  return (
    <GamesPageFrame title="Game từ vựng" subtitle="Chơi nhanh · Nhớ chắc · Phản xạ tốt">
      <header className="analysis-intro vocabulary-games-intro is-vocabulary-games" aria-labelledby="games-lobby-title">
        <div>
          <p className="exam-analysis-kicker">
            <Sparkles aria-hidden="true" /> PHÒNG LUYỆN PHẢN XẠ
          </p>
          <h2 id="games-lobby-title">Chọn một game và chinh phục từ vựng TOPIK</h2>
          <p>Mỗi game có đường dẫn riêng. Chuỗi phản xạ dài nhất của từng game sẽ lên bảng xếp hạng của game đó.</p>
          <ul>
            <li>
              <b>5</b>
              <span>game</span>
            </li>
            <li>
              <b>3</b>
              <span>bảng xếp hạng</span>
            </li>
            <li>
              <b>8s</b>
              <span>mỗi câu</span>
            </li>
          </ul>
        </div>
        <div className="analysis-seal" aria-hidden="true">
          <small>게임</small>
          <strong>놀이</strong>
          <i>ARCADE</i>
        </div>
      </header>
      <div className="vocabulary-game-hub is-lobby" data-tour="games">
        <GameModeNav />
      </div>
    </GamesPageFrame>
  );
}
