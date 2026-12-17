import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { createGameSeed } from "../grammar-game-data";
import { GrammarGameHubWithAuth } from "../grammar-game-hub";
import { GrammarGamesPageFrame } from "../grammar-games-page-frame";
import { grammarGameMeta, grammarGameModes, grammarGamesAtlasHref, isGrammarGameMode } from "../grammar-game-routes";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return grammarGameModes.map((game) => ({ game }));
}

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const meta = isGrammarGameMode(game) ? grammarGameMeta[game] : undefined;
  return {
    title: meta ? `${meta.title} · Game ngữ pháp` : "Game ngữ pháp TOPIK II",
    description: meta?.description ?? "Luyện ngữ pháp tiếng Hàn qua mini game.",
  };
}

export default async function GrammarGamePlayPage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isGrammarGameMode(game)) notFound();
  const meta = grammarGameMeta[game];

  return (
    <GrammarGamesPageFrame play title={meta.title} subtitle={meta.subtitle}>
      <nav className="grammar-games-playbar" aria-label="Quay lại danh sách game">
        <Link href="/study/grammar-games">
          <ArrowLeft aria-hidden="true" />
          Tất cả game
        </Link>
        <p>
          {meta.description}
          {game === "synonym" ? (
            <>
              {" "}
              <Link href={grammarGamesAtlasHref}>Xem bản đồ đồng nghĩa</Link>
            </>
          ) : null}
        </p>
      </nav>
      <GrammarGameHubWithAuth initialSeed={createGameSeed()} mode={game} />
    </GrammarGamesPageFrame>
  );
}
