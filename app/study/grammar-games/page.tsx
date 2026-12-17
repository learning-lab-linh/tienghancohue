import { Sparkles } from "lucide-react";
import { GrammarGameModeNav } from "./grammar-game-hub";
import { GrammarGamesLobbyTabs } from "./grammar-games-lobby-tabs";
import { GrammarGamesPageFrame } from "./grammar-games-page-frame";
import type { GrammarPattern } from "./grammar-game-data";
import { readContent } from "@/lib/content/repository";

export const metadata = {
  title: "Game ngữ pháp TOPIK II",
  description: "Luyện 115 mẫu ngữ pháp TOPIK II qua mini game phản xạ, ghép cặp và trí nhớ — miễn phí, giải thích tiếng Việt.",
  alternates: { canonical: "/study/grammar-games" },
};

export default async function GrammarGamesPage() {
  const grammarPatterns = await readContent<GrammarPattern[]>("study/grammar-games/grammar-patterns");
  return (
    <GrammarGamesPageFrame title="Game ngữ pháp" subtitle="115 mẫu · Phản xạ · Nhớ chắc">
      <header className="analysis-intro grammar-games-intro" aria-labelledby="grammar-games-lobby-title">
        <div>
          <p className="exam-analysis-kicker">
            <Sparkles aria-hidden="true" /> PHÒNG LUYỆN NGỮ PHÁP
          </p>
          <h2 id="grammar-games-lobby-title">Chọn game và chinh phục 115 mẫu ngữ pháp TOPIK II</h2>
          <p>Mỗi game có đường dẫn riêng. Chuỗi phản xạ dài nhất sẽ lên bảng xếp hạng của game đó.</p>
          <ul>
            <li>
              <b>7</b>
              <span>chế độ chơi</span>
            </li>
            <li>
              <b>5</b>
              <span>bảng điểm riêng</span>
            </li>
            <li>
              <b>{grammarPatterns.length}</b>
              <span>mẫu ngữ pháp</span>
            </li>
          </ul>
        </div>
        <div className="analysis-seal" aria-hidden="true">
          <small>문법</small>
          <strong>놀이</strong>
          <i>GRAMMAR</i>
        </div>
      </header>
      <GrammarGamesLobbyTabs />
      <div className="grammar-game-hub is-lobby" data-tour="grammar-games">
        <GrammarGameModeNav />
      </div>
    </GrammarGamesPageFrame>
  );
}
