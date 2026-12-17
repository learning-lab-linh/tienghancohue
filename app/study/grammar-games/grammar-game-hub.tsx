"use client";
import { useGameContent } from "@/lib/content/game-context";

import { ArrowRight, BookOpen, Gamepad2, Languages, Lightbulb, Link2, Replace, RotateCcw, Timer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { mascotAssets } from "@/app/mascot-assets";
import { playGameCelebration } from "../games/game-celebration";
import { GameLeaderboard } from "../games/game-leaderboard-panel";
import type { LeaderboardGame } from "../games/game-leaderboard";
import { GameAuthGate } from "../games/game-auth-gate";
import { GrammarSynonymQuizGame } from "../games/vocabulary-game-hub";
import { clearRememberedScope, readRememberedScope, remainingItems, writeRememberedTerm, type RememberedScope } from "../remembered-terms";
import {
  buildGrammarExampleRound,
  buildGrammarMatchRound,
  buildGrammarMeaningRound,
  buildGrammarMemoryDeck,
  buildGrammarReverseRound,
  buildGrammarTipRound,
  continueQuizRun,
  createGameSeed,
  quizAdvanceLockMs,
  quizRoundSeconds,
  remainingQuizSeconds,
  scoreQuizPick,
  startQuizRun,
} from "./grammar-game-data";
import { grammarGameHref, grammarGameMeta, type GrammarGameMode } from "./grammar-game-routes";

type QuizVariant = "meaning" | "reverse" | "example" | "tip";

type GrammarLeaderboardGame = Extract<LeaderboardGame, "grammar-meaning" | "grammar-reverse" | "grammar-example" | "grammar-tip" | "synonym">;

const leaderboardLabels: Record<GrammarLeaderboardGame, string> = {
  "grammar-meaning": "Phản xạ nghĩa · chuỗi dài nhất",
  "grammar-reverse": "Phản xạ mẫu · chuỗi dài nhất",
  "grammar-example": "Nhận mẫu qua ví dụ · chuỗi dài nhất",
  "grammar-tip": "Mẹo nhớ · chuỗi dài nhất",
  synonym: "Mẫu đồng nghĩa · chuỗi dài nhất",
};

function grammarLeaderboardFor(mode: GrammarGameMode): GrammarLeaderboardGame | undefined {
  if (mode === "match" || mode === "memory") return undefined;
  if (mode === "synonym") return "synonym";
  return `grammar-${mode}` as GrammarLeaderboardGame;
}

const variantScope: Record<QuizVariant, RememberedScope> = {
  meaning: "games-grammar-meaning",
  reverse: "games-grammar-reverse",
  example: "games-grammar-example",
  tip: "games-grammar-tip",
};

function seededRandom(seed: number) {
  let value = seed + 1;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function GrammarQuizGame({
  initialSeed,
  onFinished,
  variant,
}: {
  initialSeed: number;
  onFinished: (score: number) => void;
  variant: QuizVariant;
}) {
  const { grammarPatterns } = useGameContent();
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
  const rememberedScope = variantScope[variant];
  const bankSize = grammarPatterns.length;
  const leftover = remembered
    ? remainingItems(grammarPatterns, remembered, (pattern) => pattern.term).length
    : undefined;

  const round = useMemo(() => {
    if (seed == null || remembered == null || leftover === 0) return;
    const roundSeed = seed * 97 + run.index;
    const random = seededRandom(roundSeed);
    const index = seed + run.index;
    if (variant === "reverse") return buildGrammarReverseRound(index, random, remembered, grammarPatterns);
    if (variant === "example") return buildGrammarExampleRound(index, random, remembered, grammarPatterns);
    if (variant === "tip") return buildGrammarTipRound(index, random, remembered, grammarPatterns);
    return buildGrammarMeaningRound(index, random, remembered, grammarPatterns);
  }, [grammarPatterns, leftover, remembered, run.index, seed, variant]);

  const missed = Boolean(round && (timedOut || (choice && choice !== round.answer)));
  const isTip = variant === "tip";
  const isExample = variant === "example";
  const isReverse = variant === "reverse";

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

  const promptKey = variant === "meaning" || variant === "tip"
    ? round && "prompt" in round ? round.prompt : ""
    : variant === "reverse"
      ? round && "prompt" in round ? round.prompt : ""
      : "";

  if (run.ended) {
    return (
      <div className="game-finish grammar-game-finish" role="status">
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
      <div className="game-finish grammar-game-finish" role="status">
        <Image
          alt={mascotAssets.gameCelebration.alt}
          className="game-feedback-mascot"
          height={mascotAssets.gameCelebration.height}
          src={mascotAssets.gameCelebration.src}
          width={mascotAssets.gameCelebration.width}
        />
        <h3>Đã nhớ hết!</h3>
        <strong>{bankSize}</strong>
        <p>Tất cả {bankSize} mẫu ngữ pháp đã được lưu trên máy này.</p>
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
      <section aria-busy="true" className="grammar-game-stage" aria-label="Đang xáo câu hỏi">
        <p>Đang xáo câu hỏi…</p>
      </section>
    );
  }

  const rememberedTerm = variant === "meaning" || variant === "tip"
    ? round.prompt
    : variant === "reverse"
      ? (round as ReturnType<typeof buildGrammarReverseRound>).answer
      : (round as ReturnType<typeof buildGrammarExampleRound>).answer;

  const pick = (answer: string) => {
    if (missed || inputLocked) return;
    if (answer === round.answer) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      setInputLocked(true);
      setSecondsLeft(quizRoundSeconds);
      setRemembered(writeRememberedTerm(rememberedScope, rememberedTerm, window.localStorage));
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

  const questionText = variant === "meaning"
    ? "Mẫu này có nghĩa là gì?"
    : variant === "reverse"
      ? "Nghĩa này tương ứng mẫu ngữ pháp nào?"
      : variant === "example"
        ? "Câu ví dụ này dùng mẫu ngữ pháp nào?"
        : "Mẹo nhớ của mẫu này là gì?";

  const promptClass = isExample ? "is-example" : isReverse ? "is-reverse" : "is-grammar";
  const gridClass = `game-choice-grid is-grammar${isTip ? " is-tip" : ""}${inputLocked ? " is-locked" : ""}`;

  return (
    <section className="grammar-game-stage" aria-labelledby="grammar-quiz-title">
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
      <p id="grammar-quiz-title">{questionText}</p>
      <h3 className={promptClass} lang={isReverse ? undefined : "ko"}>{round.prompt}</h3>
      {round.promptHint && !isReverse ? <small className="antonym-prompt-meaning">{round.promptHint}</small> : null}
      {isReverse && round.promptHint ? <small className="antonym-prompt-meaning">{round.promptHint}</small> : null}
      <div className={gridClass} key={`choices-${run.index}`}>
        {round.choices.map((answer, choiceIndex) => (
          <button
            className={missed ? answer === round.answer ? "is-correct" : answer === choice ? "is-wrong" : "" : ""}
            disabled={missed}
            key={`${choiceIndex}:${answer}`}
            lang={isTip || isReverse ? undefined : "ko"}
            onClick={() => pick(answer)}
            type="button"
          >
            {answer}
          </button>
        ))}
      </div>
      {dialogHost ? createPortal(
        <dialog
          aria-describedby="grammar-miss-answer"
          aria-labelledby="grammar-miss-title"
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
          <p id="grammar-miss-title">{timedOut ? "Hết giờ" : "Sai rồi"}</p>
          {!isExample && !isReverse ? <h3 className="is-grammar" lang="ko">{promptKey}</h3> : null}
          {isReverse ? <h3>{round.prompt}</h3> : null}
          {isExample ? <h3 className="is-example" lang="ko">{round.prompt}</h3> : null}
          {"answerMeaning" in round && round.answerMeaning ? <p className="quiz-miss-meaning">{round.answerMeaning}</p> : null}
          {"example" in round && round.example ? <p className="quiz-miss-explain" lang="ko">{round.example}</p> : null}
          {"tip" in round && round.tip ? <p className="quiz-miss-explain">{round.tip}</p> : null}
          <p id="grammar-miss-answer" className="quiz-miss-answer">
            {variant === "meaning"
              ? <>Nghĩa đúng: {round.answer}</>
              : variant === "reverse" || variant === "example"
                ? <>Mẫu đúng: <span lang="ko">{round.answer}</span></>
                : <>Mẹo đúng: {round.answer}</>}
          </p>
          {choice ? <p className="quiz-miss-choice">Bạn chọn: {isReverse || variant === "example" ? <span lang="ko">{choice}</span> : choice}</p> : null}
          <form method="dialog"><button type="submit">Xem kết quả</button></form>
        </dialog>,
        dialogHost,
      ) : null}
    </section>
  );
}

function GrammarMatchGame({ initialSeed }: { initialSeed: number }) {
  const { grammarPatterns } = useGameContent();
  const [seed, setSeed] = useState(initialSeed + 1);
  const round = useMemo(() => buildGrammarMatchRound(6, seededRandom(seed), grammarPatterns), [seed, grammarPatterns]);
  const [selected, setSelected] = useState<string>();
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const restart = () => { setSeed((n) => n + 1); setSelected(undefined); setMatched(new Set()); };
  return (
    <section className="grammar-game-stage match-game" aria-labelledby="grammar-match-title">
      <header><span id="grammar-match-title">GHÉP MẪU VỚI NGHĨA</span><b>{matched.size}/6 cặp</b></header>
      <div className="match-columns">
        <div>{round.terms.map((item) => (
          <button aria-pressed={selected === item.id} className={matched.has(item.id) ? "is-matched" : selected === item.id ? "is-selected" : ""} disabled={matched.has(item.id)} key={item.id} lang="ko" onClick={() => setSelected(item.id)} type="button">{item.label}</button>
        ))}</div>
        <div>{round.meanings.map((item) => (
          <button className={matched.has(item.id) ? "is-matched" : ""} disabled={matched.has(item.id) || !selected} key={item.id} onClick={() => { if (selected === item.id) { if (matched.size === 5) playGameCelebration(); setMatched((current) => new Set(current).add(item.id)); setSelected(undefined); } }} type="button">{item.label}</button>
        ))}</div>
      </div>
      {matched.size === 6 && (
        <footer role="status">
          <Image alt={mascotAssets.gameCelebration.alt} className="game-complete-mascot" height={mascotAssets.gameCelebration.height} src={mascotAssets.gameCelebration.src} width={mascotAssets.gameCelebration.width} />
          <strong>Đã ghép đúng tất cả!</strong>
          <button onClick={restart} type="button"><RotateCcw aria-hidden="true" /> Bộ mới</button>
        </footer>
      )}
    </section>
  );
}

function GrammarMemoryGame({ initialSeed }: { initialSeed: number }) {
  const { grammarPatterns } = useGameContent();
  const [seed, setSeed] = useState(initialSeed + 2);
  const deck = useMemo(() => buildGrammarMemoryDeck(6, seededRandom(seed), grammarPatterns), [seed, grammarPatterns]);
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
  return (
    <section className="grammar-game-stage memory-game" aria-labelledby="grammar-memory-title">
      <header><span id="grammar-memory-title">LẬT Ô TRÍ NHỚ</span><b>{matched.size}/6 cặp</b></header>
      <div className="memory-board">
        {deck.map((card) => {
          const visible = open.includes(card.id) || matched.has(card.pairId);
          return (
            <button aria-label={visible ? card.label : "Ô chưa mở"} className={matched.has(card.pairId) ? "is-matched" : ""} disabled={matched.has(card.pairId)} key={card.id} lang={card.language} onClick={() => flip(card.id, card.pairId)} type="button">
              {visible ? card.label : "?"}
            </button>
          );
        })}
      </div>
      {matched.size === 6 && (
        <footer role="status">
          <Image alt={mascotAssets.gameCelebration.alt} className="game-complete-mascot" height={mascotAssets.gameCelebration.height} src={mascotAssets.gameCelebration.src} width={mascotAssets.gameCelebration.width} />
          <strong>Trí nhớ tuyệt vời!</strong>
          <button onClick={restart} type="button"><RotateCcw aria-hidden="true" /> Chơi lại</button>
        </footer>
      )}
    </section>
  );
}

export function GrammarGameModeNav() {
  const { grammarSynonymGroups } = useGameContent();
  const modes = [
    { id: "meaning" as const, icon: Timer, note: "Mỗi câu 8 giây" },
    { id: "reverse" as const, icon: Languages, note: "Nghĩa → mẫu Hàn" },
    { id: "example" as const, icon: BookOpen, note: "Câu ví dụ → mẫu" },
    { id: "tip" as const, icon: Lightbulb, note: "115 mẹo nhớ" },
    { id: "synonym" as const, icon: Replace, note: `${grammarSynonymGroups.length} nhóm TOPIK II` },
    { id: "match" as const, icon: Link2, note: "Nối mẫu – nghĩa" },
    { id: "memory" as const, icon: Gamepad2, note: "Tìm hai mặt cùng mẫu" },
  ];
  return (
    <nav aria-label="Chọn game ngữ pháp" className="game-lobby-nav grammar-game-lobby-nav">
      {modes.map(({ id, icon: Icon, note }) => {
        const meta = grammarGameMeta[id];
        return (
          <Link className="game-lobby-card is-grammar-game" href={grammarGameHref(id)} key={id}>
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

export function GrammarGameHub({ initialSeed, mode }: { initialSeed: number; mode: GrammarGameMode }) {
  const [latestScore, setLatestScore] = useState<{ score: number; at: number }>();
  const leaderboardGame = grammarLeaderboardFor(mode);

  return (
    <div className="grammar-game-hub" data-tour="grammar-games">
      {mode === "meaning" ? (
        <GrammarQuizGame initialSeed={initialSeed} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} variant="meaning" />
      ) : mode === "reverse" ? (
        <GrammarQuizGame initialSeed={initialSeed + 1} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} variant="reverse" />
      ) : mode === "example" ? (
        <GrammarQuizGame initialSeed={initialSeed + 2} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} variant="example" />
      ) : mode === "tip" ? (
        <GrammarQuizGame initialSeed={initialSeed + 3} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} variant="tip" />
      ) : mode === "synonym" ? (
        <GrammarSynonymQuizGame initialSeed={initialSeed + 4} key={`play-${mode}`} onFinished={(score) => setLatestScore({ score, at: Date.now() })} />
      ) : mode === "match" ? (
        <GrammarMatchGame initialSeed={initialSeed} key={`play-${mode}`} />
      ) : (
        <GrammarMemoryGame initialSeed={initialSeed} key={`play-${mode}`} />
      )}
      {leaderboardGame ? (
        <GameLeaderboard game={leaderboardGame} key={`leaderboard-${leaderboardGame}`} label={leaderboardLabels[leaderboardGame]} latestScore={latestScore} />
      ) : null}
    </div>
  );
}

export function GrammarGameHubWithAuth({ initialSeed, mode }: { initialSeed: number; mode: GrammarGameMode }) {
  return (
    <GameAuthGate>
      <GrammarGameHub initialSeed={initialSeed} mode={mode} />
    </GameAuthGate>
  );
}
