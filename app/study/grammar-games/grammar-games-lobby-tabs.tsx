"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, Map } from "lucide-react";
import { grammarGamesAtlasHref } from "./grammar-game-routes";

const gamesLobbyHref = "/study/grammar-games";

export function GrammarGamesLobbyTabs() {
  const pathname = usePathname();
  const onAtlas = pathname === grammarGamesAtlasHref;

  return (
    <nav aria-label="Khu vực game ngữ pháp" className="grammar-games-lobby-tabs" role="tablist">
      <Link
        aria-selected={!onAtlas}
        className={onAtlas ? undefined : "is-active"}
        href={gamesLobbyHref}
        role="tab"
      >
        <Gamepad2 aria-hidden="true" />
        <span>Mini game</span>
      </Link>
      <Link
        aria-selected={onAtlas}
        className={onAtlas ? "is-active" : undefined}
        href={grammarGamesAtlasHref}
        role="tab"
      >
        <Map aria-hidden="true" />
        <span>Bản đồ đồng nghĩa</span>
      </Link>
    </nav>
  );
}
