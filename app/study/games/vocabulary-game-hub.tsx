"use client";
import { useGameContent } from "@/lib/content/game-context";

import { ArrowLeftRight, ArrowRight, Gamepad2, Languages, Link2, RotateCcw, Timer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { mascotAssets } from "@/app/mascot-assets";
import { buildAntonymRound, buildHanjaRound, buildMatchRound, buildMemoryDeck, buildQuizRound, buildSynonymRound, continueQuizRun, createGameSeed, grammarPatternMeaning, quizAdvanceLockMs, quizRoundSeconds, remainingQuizSeconds, scoreQuizPick, startQuizRun, type GameWord } from "./vocabulary-game-data";
import { playGameCelebration } from "./game-celebration";
import { GameLeaderboard } from "./game-leaderboard-panel";
import { isLeaderboardGame, type LeaderboardGame } from "./game-leaderboard";
import { gameHref, gameMeta, type GameMode } from "./game-routes";
import { clearRememberedScope, readRememberedScope, remainingItems, writeRememberedTerm, type RememberedScope } from "../remembered-terms";

type VocabularyLeaderboardGame = Extract<LeaderboardGame, "quiz" | "antonym" | "hanja">;

const leaderboardLabels: Record<VocabularyLeaderboardGame, string> = {
  quiz: "Phản xạ nghĩa · chuỗi dài nhất",
  antonym: "Từ trái nghĩa · chuỗi dài nhất",
  hanja: "Từ Hán–Hàn · chuỗi dài nhất",
};

function seededRandom(seed: number) {
  let value = seed + 1;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function QuizGame({
  initialSeed,
  words,
  onFinished,
  variant = "meaning",
  stageClassName = "vocabulary-game-stage",
  finishClassName = "game-finish",
}: {
  initialSeed: number;
  words: GameWord[];
  onFinished: (score: number) => void;
  variant?: "meaning" | "antonym" | "synonym" | "hanja";
  stageClassName?: string;
  finishClassName?: string;
}) {
  const { antonymPairs, grammarSynonymGroups, hanjaGameWords } = useGameContent();
  const [seed, setSeed] = useState<number>();
  const [remembered, setRemembered] = useState<string[]>();
  const [run, setRun] = useState(startQuizRun);
  const [choice, setChoice] = useState<string>();
  const [secondsLeft, setSecondsLeft] = useState(quizRoundSeconds);
  const [timedOut, setTimedOut] = useState(false);
  const [inputLocked, setInputLocked] = useState(false);
  const [dialogHost, setDialogHost] = useState<HTMLElement | null>(null);
  const missDialog = useRef<HTMLDialogElement>(null);
  const submittedMiss = useRef(false);
  const submittedBank = useRef(false);
  const isAntonym = variant === "antonym";
  const isSynonym = variant === "synonym";
  const isHanja = variant === "hanja";
  const rememberedScope: RememberedScope = isSynonym ? "games-synonym" : isAntonym ? "games-antonym" : isHanja ? "games-hanja" : "games-quiz";
  const bankSize = isSynonym ? grammarSynonymGroups.length : isAntonym ? antonymPairs.length : isHanja ? hanjaGameWords.length : words.length;
  const leftover = remembered
    ? isSynonym
      ? remainingItems(grammarSynonymGroups, remembered, (group) => group.term).length
      : isAntonym
        ? remainingItems(antonymPairs, remembered, (pair) => pair.term).length
        : isHanja
          ? remainingItems(hanjaGameWords, remembered, (word) => word.term).length
          : remainingItems(words, remembered, (word) => word.term).length
    : undefined;
  const round = useMemo(() => {
    if (seed == null || remembered == null || leftover === 0) return;
    const roundSeed = seed * 97 + run.index;
    if (isAntonym) return { ...buildAntonymRound(seed + run.index, seededRandom(roundSeed), remembered, antonymPairs), explanation: undefined };
    if (isSynonym) return buildSynonymRound(seed + run.index, seededRandom(roundSeed), remembered, grammarSynonymGroups);
    if (isHanja) return { ...buildHanjaRound(seed + run.index, seededRandom(roundSeed), remembered, hanjaGameWords), promptMeaning: undefined, answerMeaning: undefined, explanation: undefined };
    return { ...buildQuizRound(words, roundSeed % words.length, seededRandom(roundSeed), remembered), promptMeaning: undefined, answerMeaning: undefined, explanation: undefined };
  }, [antonymPairs, grammarSynonymGroups, hanjaGameWords, isAntonym, isHanja, isSynonym, leftover, remembered, run.index, seed, words]);
  const missed = Boolean(round && (timedOut || (choice && choice !== round.answer)));
  const choiceMeaning = isSynonym && choice ? grammarPatternMeaning(choice, grammarSynonymGroups) : undefined;

  const restartRun = () => {
    submittedMiss.current = false;
    submittedBank.current = false;
    setInputLocked(false);
    setSeed(createGameSeed());
    setRun(startQuizRun());
    setChoice(undefined);
    setTimedOut(false);
  };

  useEffect(() => {
    setRemembered(readRememberedScope(rememberedScope, window.localStorage));
    setSeed(createGameSeed());
  }, [initialSeed, rememberedScope]);

  useEffect(() => {
    if (seed == null || leftover === 0 || run.ended || choice || timedOut) return;
    setSecondsLeft(quizRoundSeconds);
    const started = Date.now();
    const tick = window.setInterval(() => {
      const left = remainingQuizSeconds(Date.now() - started);
      setSecondsLeft(left);
      if (left > 0) return;
      window.clearInterval(tick);
      setTimedOut(true);
    }, 250);
    return () => window.clearInterval(tick);
  }, [choice, leftover, run.ended, run.index, seed, timedOut]);

  useEffect(() => {
    setDialogHost(document.body);
  }, []);

  useEffect(() => {
    if (!inputLocked) return;
    const unlock = window.setTimeout(() => setInputLocked(false), quizAdvanceLockMs);
    return () => window.clearTimeout(unlock);
  }, [inputLocked, run.index]);

  useEffect(() => {
    const node = missDialog.current;
    if (!missed || !node || node.open) return;
    node.showModal();
  }, [missed]);

  useEffect(() => {
    if (leftover !== 0 || remembered == null || submittedBank.current) return;
    submittedBank.current = true;
    if (run.score <= 0) return;
    playGameCelebration();
    onFinished(run.score);
  }, [leftover, onFinished, remembered, run.score]);

  if (run.ended) {
    return (
      <div className={finishClassName} role="status">
        <Image
          alt={run.score >= 10 ? mascotAssets.gamePersonalBest.alt : mascotAssets.gameEncouragement.alt}
          className="game-feedback-mascot"
          height={run.score >= 10 ? mascotAssets.gamePersonalBest.height : mascotAssets.gameEncouragement.height}
          src={run.score >= 10 ? mascotAssets.gamePersonalBest.src : mascotAssets.gameEncouragement.src}
          width={run.score >= 10 ? mascotAssets.gamePersonalBest.width : mascotAssets.gameEncouragement.width}
        />
        <h3>Hết chuỗi!</h3>
        <strong>{run.score}</strong>
        <p>
          {run.score === 0
            ? "Câu đầu đã sai. Cần ít nhất 1 câu đúng để lên bảng xếp hạng."
            : `${run.score} câu đúng liên tiếp. Chuỗi tốt nhất đang được lưu lên bảng.`}
        </p>
        <button onClick={restartRun} type="button">
          <RotateCcw aria-hidden="true" /> Chơi lại
        </button>
      </div>
    );
  }

  if (leftover === 0) {
    return (
      <div className={finishClassName} role="status">
        <Image
          alt={mascotAssets.gameCelebration.alt}
          className="game-feedback-mascot"
          height={mascotAssets.gameCelebration.height}
          src={mascotAssets.gameCelebration.src}
          width={mascotAssets.gameCelebration.width}
        />
        <h3>Đã nhớ hết!</h3>
        <strong>{bankSize}</strong>
        <p>
          {isSynonym
            ? "Tất cả nhóm mẫu đồng nghĩa đã được lưu trên máy này."
            : isAntonym
              ? "Tất cả cặp trái nghĩa đã được lưu trên máy này."
              : isHanja
                ? "Tất cả từ Hán–Hàn đã được lưu trên máy này."
                : "Tất cả từ đã nhớ đã được lưu trên máy này."}
        </p>
        <button
          onClick={() => {
            setRemembered(clearRememberedScope(rememberedScope, window.localStorage)[rememberedScope]);
            restartRun();
          }}
          type="button"
        >
          <RotateCcw aria-hidden="true" /> Học lại từ đầu
        </button>
      </div>
    );
  }

  if (!round) {
    return (
      <section aria-busy="true" className={stageClassName} aria-label="Đang xáo câu hỏi">
        <p>Đang xáo câu hỏi…</p>
      </section>
    );
  }

  const pick = (answer: string) => {
    if (missed || inputLocked) return;
    if (answer === round.answer) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      setInputLocked(true);
      setSecondsLeft(quizRoundSeconds);
      setRemembered(writeRememberedTerm(rememberedScope, round.prompt, window.localStorage));
      setRun((current) => continueQuizRun(scoreQuizPick(current, answer, round.answer), true));
      return;
    }
    setChoice(answer);
  };

  const endMissedRun = () => {
    if (submittedMiss.current) return;
    submittedMiss.current = true;
    if (run.score > 0) playGameCelebration();
    onFinished(run.score);
    setTimedOut(false);
    setChoice(undefined);
    setRun((current) => continueQuizRun(current, false));
  };

  return <section className={stageClassName} aria-labelledby="quiz-title">
    <header>
      <span>CÂU {run.index + 1} · Đã nhớ {remembered?.length ?? 0}/{bankSize}</span>
      <b>Chuỗi {run.score}</b>
      <time aria-label={`${secondsLeft} giây còn lại`} className={secondsLeft <= 3 && !missed ? "is-urgent" : undefined} dateTime={`PT${secondsLeft}S`}>{secondsLeft}s</time>
    </header>
    <div
      aria-hidden="true"
      className={`quiz-timer${secondsLeft <= 3 && !missed ? " is-urgent" : ""}`}
      key={run.index}
      style={{ "--quiz-timer-left": `${(secondsLeft / quizRoundSeconds) * 100}%` } as CSSProperties}
    />
    <p id="quiz-title">{isSynonym ? "Mẫu đồng nghĩa với mẫu này là gì?" : isAntonym ? "Từ trái nghĩa của từ này là gì?" : isHanja ? "Âm Hán–Việt của từ này là gì?" : "Từ này có nghĩa là gì?"}</p>
    <h3 className={isSynonym ? "is-grammar" : undefined} lang="ko">{round.prompt}</h3>
    {(isAntonym || isSynonym) && <small className="antonym-prompt-meaning">{round.promptMeaning}</small>}
    <div className={`game-choice-grid${isSynonym ? " is-grammar" : ""}${inputLocked ? " is-locked" : ""}`} key={`choices-${run.index}`}>{round.choices.map((answer, choiceIndex) => <button className={missed ? answer === round.answer ? "is-correct" : answer === choice ? "is-wrong" : "" : ""} disabled={missed} key={`${choiceIndex}:${answer}`} lang={isAntonym || isSynonym ? "ko" : undefined} onClick={() => pick(answer)} type="button">{answer}</button>)}</div>
    {dialogHost ? createPortal(
      <dialog
        aria-describedby={isSynonym ? "quiz-miss-explain quiz-miss-answer" : "quiz-miss-answer"}
        aria-labelledby="quiz-miss-title"
        className="quiz-miss-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={endMissedRun}
        ref={missDialog}
      >
        <Image
          alt=""
          className="quiz-miss-mascot"
          height={timedOut ? mascotAssets.gameTimeout.height : mascotAssets.gameEncouragement.height}
          src={timedOut ? mascotAssets.gameTimeout.src : mascotAssets.gameEncouragement.src}
          width={timedOut ? mascotAssets.gameTimeout.width : mascotAssets.gameEncouragement.width}
        />
        <p id="quiz-miss-title">{timedOut ? "Hết giờ" : "Sai rồi"}</p>
        <h3 className={isSynonym ? "is-grammar" : undefined} lang="ko">{round.prompt}</h3>
        {isSynonym && round.promptMeaning ? <p className="quiz-miss-meaning">{round.promptMeaning}</p> : null}
        {isSynonym && round.explanation ? <p id="quiz-miss-explain" className="quiz-miss-explain">{round.explanation}</p> : null}
        <p id="quiz-miss-answer" className="quiz-miss-answer">{isSynonym ? <>Mẫu đồng nghĩa: <span lang="ko">{round.answer}</span>{round.answerMeaning ? <small>{round.answerMeaning}</small> : null}</> : isAntonym ? `Từ trái nghĩa: ${round.answer} (${round.answerMeaning})` : isHanja ? `Âm Hán–Việt: ${round.answer}` : `Nghĩa đúng: ${round.answer}`}</p>
        {choice ? <p className="quiz-miss-choice">Bạn chọn: {isSynonym ? <span lang="ko">{choice}</span> : choice}{choiceMeaning ? <small>{choiceMeaning}</small> : null}</p> : null}
        <form method="dialog"><button type="submit">Xem kết quả</button></form>
      </dialog>,
      dialogHost,
    ) : null}
  </section>;
}

function MatchGame({ initialSeed, words }: { initialSeed: number; words: GameWord[] }) {
  const [seed, setSeed] = useState(initialSeed + 1);
  const round = useMemo(() => buildMatchRound(words, 6, seededRandom(seed)), [seed, words]);
  const [selected, setSelected] = useState<string>();
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const restart = () => { setSeed((n) => n + 1); setSelected(undefined); setMatched(new Set()); };
  return <section className="vocabulary-game-stage match-game" aria-labelledby="match-title">
    <header><span id="match-title">GHÉP TỪ VỚI NGHĨA</span><b>{matched.size}/6 cặp</b></header>
    <div className="match-columns"><div>{round.words.map((item) => <button aria-pressed={selected === item.id} className={matched.has(item.id) ? "is-matched" : selected === item.id ? "is-selected" : ""} disabled={matched.has(item.id)} key={item.id} lang="ko" onClick={() => setSelected(item.id)} type="button">{item.label}</button>)}</div><div>{round.meanings.map((item) => <button className={matched.has(item.id) ? "is-matched" : ""} disabled={matched.has(item.id) || !selected} key={item.id} onClick={() => { if (selected === item.id) { if (matched.size === 5) playGameCelebration(); setMatched((current) => new Set(current).add(item.id)); setSelected(undefined); } }} type="button">{item.label}</button>)}</div></div>
    {matched.size === 6 && <footer role="status"><Image alt={mascotAssets.gameCelebration.alt} className="game-complete-mascot" height={mascotAssets.gameCelebration.height} src={mascotAssets.gameCelebration.src} width={mascotAssets.gameCelebration.width} /><strong>Đã ghép đúng tất cả!</strong><button onClick={restart} type="button"><RotateCcw aria-hidden="true" /> Bộ mới</button></footer>}
  </section>;
}

function MemoryGame({ initialSeed, words }: { initialSeed: number; words: GameWord[] }) {
  const [seed, setSeed] = useState(initialSeed + 2);
  const deck = useMemo(() => buildMemoryDeck(words, 6, seededRandom(seed)), [seed, words]);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const flip = (id: string, pairId: string) => {
    const active = open.length === 2 ? [] : open;
    const next = [...active, id];
    setOpen(next);
    if (next.length === 2) {
      const first = deck.find((card) => card.id === next[0]);
      if (first?.pairId === pairId && first.id !== id) {
        if (matched.size === 5) playGameCelebration();
        setMatched((current) => new Set(current).add(pairId));
      }
    }
  };
  const restart = () => { setSeed((n) => n + 1); setOpen([]); setMatched(new Set()); };
  return <section className="vocabulary-game-stage memory-game" aria-labelledby="memory-title">
    <header><span id="memory-title">LẬT Ô TRÍ NHỚ</span><b>{matched.size}/6 cặp</b></header>
    <div className="memory-board">{deck.map((card) => { const visible = open.includes(card.id) || matched.has(card.pairId); return <button aria-label={visible ? card.label : "Ô chưa mở"} className={matched.has(card.pairId) ? "is-matched" : ""} disabled={matched.has(card.pairId)} key={card.id} lang={card.language} onClick={() => flip(card.id, card.pairId)} type="button">{visible ? card.label : "?"}</button>; })}</div>
    {matched.size === 6 && <footer role="status"><Image alt={mascotAssets.gameCelebration.alt} className="game-complete-mascot" height={mascotAssets.gameCelebration.height} src={mascotAssets.gameCelebration.src} width={mascotAssets.gameCelebration.width} /><strong>Trí nhớ tuyệt vời!</strong><button onClick={restart} type="button"><RotateCcw aria-hidden="true" /> Chơi lại</button></footer>}
  </section>;
}

export function GameModeNav() {
  const { antonymPairs, hanjaGameWords } = useGameContent();
  const modes = [
    { id: "quiz" as const, icon: Timer, note: "Mỗi câu 8 giây" },
    { id: "antonym" as const, icon: ArrowLeftRight, note: `${antonymPairs.length} cặp Hàn – Hàn` },
    { id: "hanja" as const, icon: Languages, note: `${hanjaGameWords.length} từ Hán–Việt` },
    { id: "match" as const, icon: Link2, note: "Nối Hàn – Việt" },
    { id: "memory" as const, icon: Gamepad2, note: "Tìm hai mặt cùng từ" },
  ];
  return (
    <nav aria-label="Chọn game từ vựng" className="game-lobby-nav vocabulary-game-lobby-nav">
      {modes.map(({ id, icon: Icon, note }) => {
        const meta = gameMeta[id];
        return (
          <Link className="game-lobby-card is-vocabulary-game" href={gameHref(id)} key={id}>
            <span className="game-lobby-card-icon" aria-hidden="true"><Icon /></span>
            <span className="game-lobby-card-copy">
              <b>{meta.title}</b>
              <small>{note}</small>
              <em>{meta.description}</em>
            </span>
            <span className="game-lobby-card-go">Chơi <ArrowRight aria-hidden="true" /></span>
          </Link>
        );
      })}
    </nav>
  );
}

export function GrammarSynonymQuizGame({
  initialSeed,
  onFinished,
}: {
  initialSeed: number;
  onFinished: (score: number) => void;
}) {
  return (
    <QuizGame
      finishClassName="game-finish grammar-game-finish"
      initialSeed={initialSeed}
      onFinished={onFinished}
      stageClassName="grammar-game-stage"
      variant="synonym"
      words={[]}
    />
  );
}

export function VocabularyGameHub({ initialSeed, mode, words }: { initialSeed: number; mode: GameMode; words: GameWord[] }) {
  const [latestScore, setLatestScore] = useState<{ score: number; at: number }>();
  const needsWords = mode === "quiz" || mode === "match" || mode === "memory";
  if (needsWords && words.length < 6) return <p role="status">Chưa đủ từ vựng có nghĩa để tạo game.</p>;
  const leaderboardGame = isLeaderboardGame(mode) ? mode as VocabularyLeaderboardGame : undefined;
  return (
    <div className="vocabulary-game-hub" data-tour="games">
      {mode === "quiz" ? (
        <QuizGame initialSeed={initialSeed} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} words={words} />
      ) : mode === "antonym" ? (
        <QuizGame initialSeed={initialSeed + 3} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} variant="antonym" words={words} />
      ) : mode === "hanja" ? (
        <QuizGame initialSeed={initialSeed + 5} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} variant="hanja" words={words} />
      ) : mode === "match" ? (
        <MatchGame initialSeed={initialSeed} key={`play-${mode}`} words={words} />
      ) : (
        <MemoryGame initialSeed={initialSeed} key={`play-${mode}`} words={words} />
      )}
      {leaderboardGame ? (
        <GameLeaderboard game={leaderboardGame} key={`leaderboard-${leaderboardGame}`} label={leaderboardLabels[leaderboardGame]} latestScore={latestScore} />
      ) : null}
    </div>
  );
}
