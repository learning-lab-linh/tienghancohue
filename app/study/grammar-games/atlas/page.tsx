import Link from "next/link";
import { ArrowRight, Map } from "lucide-react";
import type { GrammarSynonymGroup } from "../../games/vocabulary-game-data";
import { readContent } from "@/lib/content/repository";
import { GrammarSynonymAtlas } from "../grammar-synonym-atlas";
import { GrammarGamesLobbyTabs } from "../grammar-games-lobby-tabs";
import { GrammarGamesPageFrame } from "../grammar-games-page-frame";
import { grammarGameHref } from "../grammar-game-routes";

export const metadata = {
  title: "Bản đồ đồng nghĩa · Game ngữ pháp TOPIK II",
  description: "49 nhóm mẫu ngữ pháp TOPIK II có thể thay nhau — tra cứu trước khi chơi game Mẫu đồng nghĩa.",
};

export default async function GrammarSynonymAtlasPage() {
  const grammarSynonymGroups = await readContent<GrammarSynonymGroup[]>("study/games/grammar-synonyms");
  return (
    <GrammarGamesPageFrame title="Game ngữ pháp" subtitle="115 mẫu · Phản xạ · Nhớ chắc">
      <header className="analysis-intro grammar-games-intro is-atlas-lobby" aria-labelledby="grammar-atlas-lobby-title">
        <div>
          <p className="exam-analysis-kicker">
            <Map aria-hidden="true" /> BẢN ĐỒ ĐỒNG NGHĨA
          </p>
          <h2 id="grammar-atlas-lobby-title">Tra 49 nhóm mẫu hay nhầm với nhau</h2>
          <p>
            Mỗi thẻ là một chủ đề ngữ pháp; các dòng ↕ là mẫu gần nghĩa. Ôn xong có thể chơi game{" "}
            <strong>Mẫu đồng nghĩa</strong> để luyện phản xạ.
          </p>
          <ul>
            <li>
              <b>{grammarSynonymGroups.length}</b>
              <span>nhóm</span>
            </li>
            <li>
              <b>TOPIK II</b>
              <span>cấp độ</span>
            </li>
          </ul>
          <p className="grammar-atlas-play-link">
            <Link href={grammarGameHref("synonym")}>
              Chơi Mẫu đồng nghĩa <ArrowRight aria-hidden="true" />
            </Link>
          </p>
        </div>
        <div className="analysis-seal" aria-hidden="true">
          <small>동의</small>
          <strong>지도</strong>
          <i>ATLAS</i>
        </div>
      </header>
      <GrammarGamesLobbyTabs />
      <GrammarSynonymAtlas showIntro={false} />
    </GrammarGamesPageFrame>
  );
}
