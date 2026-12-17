import { onValue, ref, runTransaction } from "firebase/database";
import { getFirebaseDatabase } from "./firebase";
import { accountAvatar, type AuthProfile } from "./auth-user";
import {
  isLeaderboardGame,
  quizLeaderboardGame,
  scoresFromBoard,
  type GameScore,
  type LeaderboardGame,
} from "../app/study/games/game-leaderboard";

export function watchQuizLeaderboard(
  game: LeaderboardGame,
  onBoard: (entries: GameScore[]) => void,
  onError: () => void,
) {
  const database = getFirebaseDatabase();
  if (!database || !isLeaderboardGame(game)) {
    onError();
    return () => {};
  }
  return onValue(
    ref(database, `leaderboards/${game}`),
    (snapshot) => onBoard(scoresFromBoard(snapshot.val())),
    onError,
  );
}

export async function submitQuizScore(
  uid: string,
  profile: AuthProfile,
  score: number,
  at = Date.now(),
  game: LeaderboardGame = quizLeaderboardGame,
) {
  if (score <= 0 || !isLeaderboardGame(game)) return;
  const database = getFirebaseDatabase();
  if (!database) return;
  const avatar = accountAvatar(profile);
  const incoming: GameScore = {
    uid,
    name: avatar.name.slice(0, 80),
    photoURL: (avatar.photoURL ?? "").slice(0, 2048),
    score,
    at,
  };
  await runTransaction(ref(database, `leaderboards/${game}/${uid}`), (value) => {
    const stored = scoresFromBoard({ [uid]: value })[0];
    if (stored && stored.score >= incoming.score) return value;
    return incoming;
  });
}
