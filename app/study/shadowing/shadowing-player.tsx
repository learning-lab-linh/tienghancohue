"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, CircleHelp, Clapperboard, LayoutList, Maximize2, Minimize2, Pause, Play, Repeat2, Settings2 } from "lucide-react";
import { bindMediaRecovery, playHtmlMedia } from "@/lib/media-playback";
import { signedUrl, useSignedMedia } from "@/lib/signed-media";
import { createLessonCatalog, type Lesson } from "./lesson-catalog";
import {
  applyWatchLandscape,
  clearWatchLandscape,
  currentFullscreenElement,
  toggleCinemaFullscreen,
  unlockCinemaOrientation,
} from "./cinema-orientation";
import {
  shadowingWatchTourDone,
  shadowingWatchTourStorageKey,
  shouldStartShadowingWatchTour,
} from "./watch-tour";
import { startShadowingWatchTour, stopShadowingWatchTour } from "./run-watch-tour";
import { activeSentenceIndex, boundaryAction, shouldAdvanceFilmClip, wordHighlightTimes, timestamp, type PracticeMode } from "./timing";
import { createWordHighlighter } from "./word-highlight";
import { playbackClockTime, type VideoFrameClock } from "./media-clock";
import styles from "./shadowing.module.css";

type PlayerLayout = "practice" | "watch";

function readStoredLayout(): PlayerLayout {
  if (typeof window === "undefined") return "practice";
  return window.localStorage.getItem("shadowing-layout") === "watch" ? "watch" : "practice";
}

const SentenceLine = memo(function SentenceLine({
  index,
  sentence,
  isActive,
  isSelected,
  translation,
  romanization,
  onSelect,
}: {
  index: number;
  sentence: Lesson["sentences"][number];
  isActive: boolean;
  isSelected: boolean;
  translation: boolean;
  romanization: boolean;
  onSelect: (index: number) => void;
}) {
  const tokens = sentence.korean.split(" ");
  return (
    <button
      type="button"
      data-sentence={index}
      className={`${styles.sentence} ${isActive ? styles.active : ""} ${isSelected ? styles.selected : ""}`}
      aria-label={`Nghe câu ${index + 1}: ${sentence.korean}`}
      aria-current={isActive ? "true" : undefined}
      onClick={() => onSelect(index)}
    >
      <span className={styles.korean} lang="ko">
        {tokens.map((word, wordIndex) => {
          return (
            <span className={styles.word} key={wordIndex}>
              <span data-karaoke-word>{word}</span>
              {romanization ? (
                <span className={styles.romanization} lang="ko-Latn">
                  {sentence.romanization?.split(" ")[wordIndex]}
                </span>
              ) : null}
            </span>
          );
        })}
      </span>
      {translation ? <span className={styles.translation}>{sentence.vietnamese}</span> : null}
    </button>
  );
});

function lessonDisplayTitle(lesson: Pick<Lesson, "title" | "filmTitle">) {
  if (lesson.filmTitle && lesson.filmTitle !== lesson.title) {
    return `${lesson.filmTitle} · ${lesson.title}`;
  }
  return lesson.title;
}

function lessonAriaLabel(lesson: Pick<Lesson, "title" | "filmTitle">) {
  if (lesson.filmTitle && lesson.filmTitle !== lesson.title) {
    return `${lesson.filmTitle}, ${lesson.title}`;
  }
  return lesson.title;
}

export function ShadowingSession({ lesson, playlist }: { lesson: Lesson; playlist: Lesson[] }) {
  const { filmBrowseHref, filmClipPosition, nextFilmClip, previousFilmClip } = createLessonCatalog(playlist);
  const [current, setCurrent] = useState(lesson);
  const backHref = current.category === "film" && current.filmId
    ? filmBrowseHref(current)
    : current.category === "short"
      ? "/study/shadowing?cat=short"
      : "/study/shadowing";
  const place = filmClipPosition(current);
  const backLabel = !current.filmId ? "Về danh sách bài"
    : current.episode != null && place?.total === 1 ? "Về danh sách tập" : "Về danh sách đoạn";
  return <main className={styles.page}>
    <h1 className={styles.heading}>Shadowing · {current.title}</h1>
    <nav className={styles.lessonNav} aria-label="Bài Shadowing">
      <Link href={backHref} aria-label={backLabel}><ArrowLeft size={18} aria-hidden /></Link>
      <p className={styles.watchTitle}>{lessonDisplayTitle(current)}</p>
      {place && place.total > 1 ? <div className={styles.clipPager}>
        <button type="button" aria-label="Đoạn trước" disabled={!previousFilmClip(current)} onClick={() => {
          const previous = previousFilmClip(current);
          if (previous) setCurrent(previous);
        }}><ChevronLeft size={16} aria-hidden /></button>
        <p className={styles.clipPlace} aria-label={`Đoạn ${place.index + 1} trên ${place.total}`}>{place.index + 1}/{place.total}</p>
        <button type="button" aria-label="Đoạn tiếp theo" disabled={!nextFilmClip(current)} onClick={() => {
          const next = nextFilmClip(current);
          if (next) setCurrent(next);
        }}><ChevronRight size={16} aria-hidden /></button>
      </div> : null}
    </nav>
    <ShadowingPlayer lesson={current} playlist={playlist} onLessonChange={setCurrent} />
  </main>;
}

export function ShadowingPlayer({
  lesson,
  playlist = [],
  onLessonChange,
  previewMedia,
}: {
  lesson: Lesson;
  playlist?: Lesson[];
  onLessonChange?: (lesson: Lesson) => void;
  previewMedia?: string;
}) {
  const { sentences, wordTimes } = lesson;
  // Word timestamps follow the audio timeline. A later first video frame does
  // not shift HTMLMediaElement.currentTime or the audio timestamps.
  const karaoke = useMemo(
    () => sentences.map((sentence, index) => wordHighlightTimes(sentence.korean, sentence.start, sentence.end, wordTimes[index])),
    [sentences, wordTimes],
  );
  const video = useRef<HTMLVideoElement | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const cinemaCaption = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<PracticeMode>("listen");
  const [playing, setPlaying] = useState(false);
  const [displayTime, setDisplayTime] = useState(0);
  const [speed, setSpeed] = useState("1");
  const [translation, setTranslation] = useState(true);
  const [romanization, setRomanization] = useState(false);
  const [follow, setFollow] = useState(true);
  const [error, setError] = useState("");
  const [prompt, setPrompt] = useState("");
  const [autoAdvance, setAutoAdvance] = useState(playlist.length > 1);
  const [prefetchNext, setPrefetchNext] = useState(false);
  const [layout, setLayout] = useState<PlayerLayout>("practice");
  const [cinema, setCinema] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const pendingAutoplay = useRef(false);
  const chromeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modeRef = useRef(mode);
  const selectedRef = useRef(selected);
  const activeRef = useRef(active);
  const lastDisplayRefresh = useRef(0);
  const nextClip = createLessonCatalog(playlist).nextFilmClip(lesson);
  const trackCaptions = lesson.captions && /\.(vtt|srt)(?:\?|$)/i.test(lesson.captions) ? lesson.captions : undefined;
  const { urls: signed, error: mediaError } = useSignedMedia([previewMedia ? undefined : lesson.media, nextClip?.media, trackCaptions]);
  const videoSrc = previewMedia ?? signedUrl(signed, lesson.media);
  const nextSrc = signedUrl(signed, nextClip?.media);
  const captionSrc = signedUrl(signed, trackCaptions);
  const captionIndex = active >= 0 ? active : playing ? -1 : selected;
  const cinemaLine = sentences[captionIndex];

  modeRef.current = mode;
  selectedRef.current = selected;
  activeRef.current = active;

  useEffect(() => {
    setLayout(readStoredLayout());
  }, []);

  useEffect(() => {
    window.localStorage.setItem("shadowing-layout", layout);
  }, [layout]);

  useEffect(() => {
    function syncCinema() {
      const stage = video.current?.closest("[data-shadowing-workspace]");
      const active = Boolean(stage && currentFullscreenElement() === stage);
      setCinema(active);
      if (!active) unlockCinemaOrientation();
    }
    document.addEventListener("fullscreenchange", syncCinema);
    document.addEventListener("webkitfullscreenchange", syncCinema);
    return () => {
      document.removeEventListener("fullscreenchange", syncCinema);
      document.removeEventListener("webkitfullscreenchange", syncCinema);
    };
  }, []);

  useEffect(() => {
    if (!playing) {
      setChromeVisible(true);
      if (chromeTimer.current) clearTimeout(chromeTimer.current);
      return;
    }
    if (chromeTimer.current) clearTimeout(chromeTimer.current);
    chromeTimer.current = setTimeout(() => setChromeVisible(false), 2200);
    return () => {
      if (chromeTimer.current) clearTimeout(chromeTimer.current);
    };
  }, [playing]);

  function revealChrome() {
    setChromeVisible(true);
    if (chromeTimer.current) clearTimeout(chromeTimer.current);
    if (!playing) return;
    chromeTimer.current = setTimeout(() => setChromeVisible(false), 2200);
  }

  const syncDisplayTime = useCallback((clock: number) => {
    lastDisplayRefresh.current = performance.now();
    setDisplayTime(clock);
  }, []);

  useEffect(() => {
    if (layout !== "watch") {
      stopShadowingWatchTour({ persist: false });
      return;
    }
    const timer = window.setTimeout(() => {
      const stored = window.localStorage.getItem(shadowingWatchTourStorageKey);
      if (stored === shadowingWatchTourDone) return;
      const media = video.current;
      if (media && !media.paused) {
        media.pause();
        setPlaying(false);
        syncDisplayTime(media.currentTime);
      }
      startShadowingWatchTour({ root: document });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      stopShadowingWatchTour({ persist: false });
    };
  }, [layout, syncDisplayTime]);

  const play = useCallback(async () => {
    const media = video.current;
    if (!media) { setError("Trình phát đang tải. Hãy chờ một chút rồi thử lại."); return; }
    if (!videoSrc || (!media.currentSrc && !media.src)) {
      setPlaying(false);
      setError(mediaError || "Video đang tải. Hãy chờ một chút rồi thử lại.");
      return;
    }
    try {
      await playHtmlMedia(media);
      setPlaying(!media.paused);
      setError("");
    } catch {
      setPlaying(false);
      setError("Chưa phát được video. Bạn hãy nhấn Phát để thử lại.");
    }
  }, [mediaError, videoSrc]);

  const selectSentence = useCallback((index: number) => {
    if (!video.current) { void play(); return; }
    if (!sentences[index]) return;
    setSelected(index);
    setPrompt("");
    video.current.currentTime = sentences[index].start;
    syncDisplayTime(video.current.currentTime);
    void play();
  }, [play, sentences, syncDisplayTime]);

  function togglePlayback() {
    const media = video.current;
    if (!media) return;
    if (playing) {
      setPlaying(false);
      media.pause();
      syncDisplayTime(media.currentTime);
    } else if (mode !== "listen" || media.ended) selectSentence(selected);
    else void play();
  }

  const togglePlaybackRef = useRef(togglePlayback);
  togglePlaybackRef.current = togglePlayback;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" && event.key !== " ") return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
      }
      event.preventDefault();
      if (event.repeat) return;
      togglePlaybackRef.current();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let frame = 0;
    let videoFrame = 0;
    let presentedFrame: VideoFrameClock | null = null;
    const highlighter = createWordHighlighter(styles.spokenWord);
    const cinemaHighlighter = createWordHighlighter(styles.spokenWord);
    const rows = transcript.current?.querySelectorAll<HTMLElement>("[data-sentence]");
    const wordElements = Array.from(rows ?? [], (row) => row.querySelectorAll<HTMLElement>("[data-karaoke-word]"));
    const media = video.current;
    if (media?.requestVideoFrameCallback) {
      const observeFrame: VideoFrameRequestCallback = (_now, metadata) => {
        presentedFrame = { mediaTime: metadata.mediaTime, observedAt: performance.now() };
        videoFrame = media.requestVideoFrameCallback(observeFrame);
      };
      videoFrame = media.requestVideoFrameCallback(observeFrame);
    }
    function tick() {
      const media = video.current;
      if (media) {
        const now = playbackClockTime(
          media.currentTime, presentedFrame, performance.now(), media.playbackRate, media.paused, media.seeking,
        );
        const storyNow = now;
        const index = activeSentenceIndex(sentences, storyNow);
        if (index !== activeRef.current) {
          activeRef.current = index;
          setActive(index);
          if (modeRef.current === "listen" && index >= 0) setSelected(index);
        }
        const refreshClock = media.paused || performance.now() - lastDisplayRefresh.current > 200;
        if (refreshClock) syncDisplayTime(now);
        if (!media.paused && !media.seeking && index >= 0) {
          highlighter.update(wordElements[index] ?? [], karaoke[index], storyNow);
          const caption = cinemaCaption.current;
          if (caption?.dataset.captionIndex === String(index)) {
            cinemaHighlighter.update(caption.querySelectorAll<HTMLElement>("[data-karaoke-word]"), karaoke[index], storyNow);
          } else {
            cinemaHighlighter.clear();
          }
        } else {
          highlighter.clear();
          cinemaHighlighter.clear();
        }
        const sel = selectedRef.current;
        const sentence = sentences[sel];
        if (sentence) {
          const action = boundaryAction(storyNow, sentence.end, modeRef.current, media.paused);
          if (action === "repeat") {
            highlighter.clear();
            cinemaHighlighter.clear();
            media.currentTime = sentence.start;
          }
          if (action === "pause") {
            highlighter.clear();
            cinemaHighlighter.clear();
            media.pause();
            setPlaying(false);
            syncDisplayTime(media.currentTime);
            setPrompt("Đến lượt bạn! Nói lại câu vừa nghe, rồi chọn câu tiếp theo.");
          }
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      if (videoFrame && media?.cancelVideoFrameCallback) media.cancelVideoFrameCallback(videoFrame);
      highlighter.clear();
      cinemaHighlighter.clear();
    };
  }, [karaoke, sentences, syncDisplayTime]);

  useEffect(() => {
    if (!follow || active < 0) return;
    const container = transcript.current;
    const row = container?.querySelector<HTMLElement>(`[data-sentence="${active}"]`);
    if (container && row) container.scrollTo({ top: row.offsetTop - 120, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [active, follow]);

  useEffect(() => {
    setSelected(0);
    setActive(-1);
    setDisplayTime(0);
    setPrompt("");
    setPrefetchNext(false);
    setError("");
    transcript.current?.scrollTo({ top: 0 });
    if (!previewMedia) window.history.replaceState(null, "", `/study/shadowing?lesson=${encodeURIComponent(lesson.id)}`);
  }, [lesson.id, previewMedia]);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    return bindMediaRecovery(media, () => {
      setPlaying(false);
      setError("");
    });
  }, [lesson.media]);

  useEffect(() => {
    if (!nextClip || !autoAdvance || prefetchNext) return;
    if (lesson.duration - displayTime <= 45) setPrefetchNext(true);
  }, [autoAdvance, lesson.duration, nextClip, prefetchNext, displayTime]);

  function changeMode(next: PracticeMode) {
    setMode(next);
    setPrompt("");
    if (next !== "listen") selectSentence(selected);
  }

  function openClip(next: Lesson, playAfter: boolean) {
    pendingAutoplay.current = playAfter;
    onLessonChange?.(next);
  }

  function handleEnded() {
    if (!nextClip || !shouldAdvanceFilmClip(autoAdvance, mode, true)) return;
    openClip(nextClip, true);
  }

  async function changeLayout(next: PlayerLayout) {
    setLayout(next);
    const stage = video.current?.closest("[data-shadowing-workspace]");
    if (!(stage instanceof HTMLElement)) return;
    if (next === "watch") {
      const tourPending = shouldStartShadowingWatchTour(
        window.localStorage.getItem(shadowingWatchTourStorageKey),
      );
      if (!tourPending) await applyWatchLandscape(stage);
      return;
    }
    await clearWatchLandscape(stage);
  }

  async function enterCinema() {
    const stage = video.current?.closest("[data-shadowing-workspace]");
    if (!(stage instanceof HTMLElement)) return;
    try {
      await toggleCinemaFullscreen(stage);
    } catch {
      setError("Trình duyệt không cho phép xem toàn màn hình.");
    }
  }

  return <section
    className={styles.workspace}
    data-shadowing-workspace
    data-layout={layout}
    data-cinema={cinema ? "on" : undefined}
    data-chrome={chromeVisible || !playing ? "on" : "off"}
    aria-label="Bài luyện Shadowing"
    onPointerMove={revealChrome}
  >
    <div className={styles.watchColumn}>
      <div className={styles.videoBox} data-tour="shadowing-stage">
        <video ref={video} src={videoSrc || undefined} poster={lesson.poster} playsInline preload="metadata"
          aria-label={lessonAriaLabel(lesson)}
          onClick={togglePlayback}
          onPlay={() => setPlaying(true)}
          onPause={() => {
            setPlaying(false);
            if (video.current) syncDisplayTime(video.current.currentTime);
          }}
          onEnded={handleEnded}
          onCanPlay={() => {
            if (video.current) video.current.playbackRate = Number(speed);
            if (!pendingAutoplay.current) return;
            pendingAutoplay.current = false;
            void play();
          }}
          onError={() => setError(mediaError || "Không tải được video. Hãy tải lại trang rồi thử lại.")}
          onSeeking={() => {
            const index = activeSentenceIndex(sentences, video.current?.currentTime ?? 0);
            if (index >= 0) setSelected(index);
          }}
        >{captionSrc ? <track kind="captions" src={captionSrc} srcLang="ko" label="한국어" /> : null}</video>
        <div className={styles.cinemaAtmosphere} aria-hidden />
        <p className={styles.cinemaKo} lang="ko" aria-live="polite" ref={cinemaCaption} data-tour="shadowing-caption" data-caption-index={captionIndex}>
          {cinemaLine
            ? cinemaLine.korean.split(" ").map((word, wordIndex) => (
                <span className={styles.cinemaWord} data-karaoke-word key={wordIndex}>{word}</span>
              ))
            : null}
        </p>
        <div className={styles.cinemaHud} hidden={playing} onClick={(event) => event.stopPropagation()}>
          <p className={styles.cinemaTitle}>
            <span className={styles.cinemaEyebrow}>SHADOWING · XEM PHIM</span>
            {lessonDisplayTitle(lesson)}
          </p>
          <button type="button" className={styles.cinemaPlayPulse} aria-label="Phát" onClick={togglePlayback}>
            <Play size={28} fill="currentColor" aria-hidden />
          </button>
          <div
            className={styles.cinemaSeek}
            data-tour="shadowing-seek"
            onPointerDown={(event) => event.stopPropagation()}
          >
            <span>{timestamp(displayTime)}</span>
            <input
              name="cinema-seek"
              aria-label="Vị trí video"
              type="range"
              min="0"
              max={lesson.duration}
              step="0.01"
              value={Math.min(displayTime, lesson.duration)}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (video.current) video.current.currentTime = next;
                syncDisplayTime(next);
              }}
            />
            <span>{timestamp(lesson.duration)}</span>
          </div>
        </div>
        <div className={styles.cinemaTools} onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            className={styles.cinemaButton}
            data-tour="shadowing-help"
            aria-label="Hướng dẫn xem phim"
            onClick={() => {
              if (layout !== "watch") void changeLayout("watch");
              const media = video.current;
              if (media && !media.paused) {
                media.pause();
                setPlaying(false);
                syncDisplayTime(media.currentTime);
              }
              window.setTimeout(() => startShadowingWatchTour({ force: true, root: document }), layout === "watch" ? 50 : 400);
            }}
          >
            <CircleHelp size={16} aria-hidden />
          </button>
          <button
            type="button"
            className={styles.cinemaButton}
            data-tour="shadowing-layout"
            aria-label={layout === "watch" ? "Chuyển sang layout luyện tập" : "Chuyển sang layout xem phim"}
            aria-pressed={layout === "watch"}
            onClick={() => void changeLayout(layout === "watch" ? "practice" : "watch")}
          >
            {layout === "watch" ? <LayoutList size={16} aria-hidden /> : <Clapperboard size={16} aria-hidden />}
          </button>
          <button
            type="button"
            className={styles.cinemaButton}
            data-tour="shadowing-fullscreen"
            aria-label={cinema ? "Thoát toàn màn hình" : "Xem toàn màn hình"}
            onClick={() => void enterCinema()}
          >
            {cinema ? <Minimize2 size={16} aria-hidden /> : <Maximize2 size={16} aria-hidden />}
          </button>
        </div>
        {nextClip && autoAdvance && prefetchNext && nextSrc ? <video className={styles.prefetch} src={nextSrc} preload="metadata" muted playsInline aria-hidden tabIndex={-1} /> : null}
        {autoAdvance && nextClip && prefetchNext ? <p className={styles.nextUp} role="status">Tiếp theo · {nextClip.title}</p> : null}
      </div>
    </div>
    <div className={styles.readColumn}>
      <div className={styles.transcript} ref={transcript}>
        {sentences.map((sentence, index) => (
          <SentenceLine
            key={index}
            index={index}
            sentence={sentence}
            isActive={active === index}
            isSelected={selected === index}
            translation={translation}
            romanization={romanization}
            onSelect={selectSentence}
          />
        ))}
      </div>
    </div>
    <div className={styles.dock}>
      <div className={styles.seekbar}>
        <span>{timestamp(displayTime)}</span>
        <input name="shadowing-seek" aria-label="Vị trí video" type="range" min="0" max={lesson.duration} step="0.01" value={Math.min(displayTime, lesson.duration)} onChange={(event) => {
          const next = Number(event.target.value);
          if (video.current) video.current.currentTime = next;
          syncDisplayTime(next);
        }} />
        <span>{timestamp(lesson.duration)}</span>
      </div>
      <div className={styles.transport}>
        <button aria-label="Câu trước" disabled={selected === 0} onClick={() => selectSentence(selected - 1)}><ChevronLeft aria-hidden /></button>
        <button className={styles.playButton} aria-label={playing ? "Tạm dừng" : "Phát"} onClick={togglePlayback}>{playing ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}</button>
        <button aria-label="Câu tiếp theo" disabled={selected === sentences.length - 1} onClick={() => selectSentence(selected + 1)}><ChevronRight aria-hidden /></button>

        <label className={styles.speed}>Tốc độ<select name="shadowing-speed" aria-label="Tốc độ phát" value={speed} onChange={(event) => {
          setSpeed(event.target.value);
          if (video.current) video.current.playbackRate = Number(event.target.value);
        }}><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label>
      </div>
      {error || mediaError ? <p role="alert" className={styles.error}>{error || mediaError}</p> : null}
      {prompt ? <p className={styles.hint} role="status">{prompt}</p> : null}
      <details className={styles.settings}><summary><Settings2 size={16} aria-hidden /> Tùy chọn luyện</summary>
      <div className={styles.modes} aria-label="Chế độ luyện">
        <button aria-pressed={mode === "listen"} onClick={() => changeMode("listen")}>Nghe liền mạch</button>
        <button aria-pressed={mode === "repeat"} onClick={() => changeMode("repeat")}><Repeat2 size={16} aria-hidden /> Lặp câu</button>
        <button aria-pressed={mode === "practice"} onClick={() => changeMode("practice")}>Nghe → nhắc lại</button>
      </div>
      <div className={styles.modes} aria-label="Chế độ layout">
        <button aria-pressed={layout === "practice"} onClick={() => void changeLayout("practice")}><LayoutList size={16} aria-hidden /> Luyện tập</button>
        <button aria-pressed={layout === "watch"} onClick={() => void changeLayout("watch")}><Clapperboard size={16} aria-hidden /> Xem phim</button>
      </div>
      <p className={styles.hint}>{mode === "repeat" ? "Câu đã chọn sẽ lặp liên tục. Chọn một câu khác để chuyển đoạn." : mode === "practice" ? "Video dừng cuối câu để bạn nói lại. Nhấn câu tiếp theo khi sẵn sàng." : autoAdvance && nextClip ? "Hết đoạn sẽ tự mở đoạn tiếp theo. Chạm vào một câu để nghe riêng." : "Nghe nhịp điệu, rồi nhấn vào một câu để luyện riêng."}</p>
      <div className={styles.options}>
        <label><input type="checkbox" checked={translation} onChange={(e) => setTranslation(e.target.checked)} /> Bản dịch</label>
        {sentences.some((sentence) => sentence.romanization) && <label><input type="checkbox" checked={romanization} onChange={(e) => setRomanization(e.target.checked)} /> Phiên âm</label>}
        <label><input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} /> Tự cuộn</label>
        {playlist.length > 1 ? <label><input type="checkbox" checked={autoAdvance} onChange={(e) => setAutoAdvance(e.target.checked)} /> Tự chuyển</label> : null}
      </div>
      </details>
    </div>
  </section>;
}
