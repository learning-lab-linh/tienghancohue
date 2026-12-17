"use client";

/* eslint-disable @next/next/no-img-element */

import { Trophy } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useMemo, useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase";
import { accountAvatar, type AuthProfile } from "@/lib/auth-user";
import { submitQuizScore, watchQuizLeaderboard } from "@/lib/game-scores";
import { boardWithOwnScore, rankMedal, type GameScore, type LeaderboardGame, type RankedGameScore } from "./game-leaderboard";

export function GameLeaderboard({
  game,
  label,
  latestScore,
}: {
  game: LeaderboardGame;
  label: string;
  latestScore?: { score: number; at: number };
}) {
  const [uid, setUid] = useState<string>();
  const [profile, setProfile] = useState<AuthProfile>();
  const [board, setBoard] = useState<GameScore[]>();
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    let stopWatch: (() => void) | undefined;
    const stopAuth = onAuthStateChanged(auth, (user) => {
      setUid(user?.uid);
      setProfile(user ? { displayName: user.displayName, email: user.email, photoURL: user.photoURL } : undefined);
      stopWatch?.();
      stopWatch = undefined;
      if (!user) return;
      stopWatch = watchQuizLeaderboard(
        game,
        (entries) => {
          setBoard(entries);
          setLoadError(false);
        },
        () => setLoadError(true),
      );
    });
    return () => {
      stopAuth();
      stopWatch?.();
    };
  }, [game]);

  useEffect(() => {
    if (!latestScore || latestScore.score <= 0 || !uid) return;
    const user = getFirebaseAuth()?.currentUser;
    if (!user) return;
    void submitQuizScore(user.uid, user, latestScore.score, latestScore.at, game)
      .then(() => setSaveError(false))
      .catch(() => setSaveError(true));
  }, [game, latestScore, uid]);

  const own = useMemo(() => {
    if (!uid || !latestScore || latestScore.score <= 0) return;
    const avatar = accountAvatar(profile ?? { displayName: null, email: null, photoURL: null });
    return {
      uid,
      name: avatar.name,
      photoURL: avatar.photoURL ?? "",
      score: latestScore.score,
      at: latestScore.at,
    } satisfies GameScore;
  }, [latestScore, profile, uid]);

  const rows = board && uid ? boardWithOwnScore(board, own, uid) : undefined;
  const mine = rows?.find((row) => row.uid === uid);
  const skippedZero = latestScore?.score === 0;

  return (
    <aside className="game-leaderboard" aria-labelledby="game-leaderboard-title">
      <header>
        <Trophy aria-hidden="true" />
        <div>
          <h2 id="game-leaderboard-title">Bảng xếp hạng</h2>
          <p>{label}</p>
        </div>
      </header>
      {loadError ? (
        <p role="alert">Không tải được bảng xếp hạng. Thử tải lại trang.</p>
      ) : saveError ? (
        <p role="alert">Không lưu được chuỗi lên bảng. Thử tải lại trang.</p>
      ) : !rows ? (
        <p role="status">Đang tải bảng xếp hạng…</p>
      ) : rows.length === 0 ? (
        <p role="status">
          {skippedZero
            ? "Chuỗi 0 chưa lên bảng. Trả lời đúng ít nhất một câu rồi chơi lại."
            : "Chưa có ai trên bảng. Chuỗi từ 1 câu đúng trở lên sẽ lên đây."}
        </p>
      ) : (
        <ol>
          {rows.map((row) => (
            <LeaderboardRow key={row.uid} row={row} you={row.uid === uid} />
          ))}
        </ol>
      )}
      {mine && (
        <footer>
          Bạn đang hạng <strong>#{mine.rank}</strong> · chuỗi {mine.score}
        </footer>
      )}
    </aside>
  );
}

function LeaderboardRow({ row, you }: { row: RankedGameScore; you: boolean }) {
  const account = accountAvatar({
    displayName: row.name,
    email: null,
    photoURL: row.photoURL || null,
  });
  const medal = rankMedal(row.rank);

  return (
    <li aria-current={you ? "true" : undefined} className={you ? "is-you" : undefined}>
      <span
        aria-label={medal ? `Hạng ${row.rank}, ${medal.label}` : `Hạng ${row.rank}`}
        className={medal ? `game-leaderboard-medal is-${row.rank}` : "game-leaderboard-rank"}
        title={medal?.label}
      >
        {medal ? medal.glyph : row.rank}
      </span>
      {account.photoURL ? (
        <img alt="" height={32} referrerPolicy="no-referrer" src={account.photoURL} width={32} />
      ) : (
        <span aria-hidden="true">{account.initials}</span>
      )}
      <b>{account.name}{you ? " (bạn)" : ""}</b>
      <strong>{row.score}</strong>
    </li>
  );
}
