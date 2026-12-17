import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { GameAuthGate } from "../game-auth-gate";
import { GamesPageFrame } from "../games-page-frame";
import { gameMeta, gameModes, isGameMode } from "../game-routes";
import { loadGameWords } from "../game-words";
import { createGameSeed } from "../vocabulary-game-data";
import { VocabularyGameHub } from "../vocabulary-game-hub";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return gameModes.map((game) => ({ game }));
}

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const meta = isGameMode(game) ? gameMeta[game] : undefined;
  return {
    title: meta ? `${meta.title} · Game TOPIK` : "Game từ vựng TOPIK",
    description: meta?.description ?? "Luyện từ vựng tiếng Hàn qua mini game.",
  };
}

export default async function GamePlayPage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isGameMode(game)) notFound();
  const words = await loadGameWords();
  const meta = gameMeta[game];

  return (
    <GamesPageFrame play title={meta.title} subtitle={meta.subtitle}>
      <nav className="vocabulary-games-playbar" aria-label="Quay lại danh sách game">
        <Link href="/study/games">
          <ArrowLeft aria-hidden="true" />
          Tất cả game
        </Link>
        <p>{meta.description}</p>
      </nav>
      <GameAuthGate>
        <VocabularyGameHub initialSeed={createGameSeed()} mode={game} words={words} />
      </GameAuthGate>
    </GamesPageFrame>
  );
}
