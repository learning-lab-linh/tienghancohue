export type LessonCategory = "short" | "film";

export type Lesson = {
  id: string;
  title: string;
  category: LessonCategory;
  /** Groups clips under one movie on the film browse page. */
  filmId?: string;
  filmTitle?: string;
  /** Cover used on the film library card, not the clip thumbnail. */
  filmPoster?: string;
  /** 1-based episode number. Present on series clips, omitted on movies. */
  episode?: number;
  source: string;
  sourceLabel: string;
  duration: number;
  sentenceCount?: number;
  media: string;
  poster: string;
  captions?: string;
  timingNote: string;
  /** First video frame offset in the MP4 (metadata only); word times follow the audio clock. */
  mediaTimingOffset?: number;
  sentences: readonly { start: number; end: number; korean: string; vietnamese: string; romanization?: string }[];
  wordTimes: readonly (readonly { start: number; end: number }[])[];
};

export type FilmKind = "movie" | "series";

export type FilmEpisode = {
  number: number;
  title: string;
  duration: number;
  lessons: Lesson[];
};

export type FilmEntry = {
  id: string;
  title: string;
  poster: string;
  kind: FilmKind;
  clipCount: number;
  duration: number;
  lessons: Lesson[];
  episodes: FilmEpisode[];
};

export const categories = [
  { id: "short" as const, title: "Đoạn ngắn", description: "Radio và clip luyện nói ngắn.", href: "/study/shadowing?cat=short" },
  { id: "film" as const, title: "Phim", description: "Chọn phim, rồi luyện từng đoạn thoại.", href: "/study/shadowing?cat=film" },
] as const;


export function createLessonCatalog(lessons: Lesson[]) {
function findLesson(id?: string) {
  if (!id) return undefined;
  return lessons.find((lesson) => lesson.id === id);
}

function lessonsByCategory(category: LessonCategory) {
  return lessons.filter((lesson) => lesson.category === category);
}

function listFilms(): FilmEntry[] {
  const byId = new Map<string, FilmEntry>();
  for (const lesson of lessonsByCategory("film")) {
    const id = lesson.filmId ?? lesson.id;
    const film = byId.get(id) ?? {
      id,
      title: lesson.filmTitle ?? lesson.title,
      poster: lesson.filmPoster ?? lesson.poster,
      kind: lesson.episode != null ? "series" : "movie",
      clipCount: 0,
      duration: 0,
      lessons: [],
      episodes: [],
    };
    film.lessons.push(lesson);
    film.clipCount += 1;
    film.duration += lesson.duration;
    if (lesson.episode != null) {
      film.kind = "series";
      let episode = film.episodes.find((item) => item.number === lesson.episode);
      if (!episode) {
        episode = { number: lesson.episode, title: `Tập ${lesson.episode}`, duration: 0, lessons: [] };
        film.episodes.push(episode);
        film.episodes.sort((left, right) => left.number - right.number);
      }
      episode.lessons.push(lesson);
      episode.duration += lesson.duration;
    }
    byId.set(id, film);
  }
  return [...byId.values()];
}

function findFilm(id?: string) {
  if (!id) return undefined;
  return listFilms().find((film) => film.id === id);
}

function findFilmEpisode(filmId?: string, episode?: string | number) {
  const film = findFilm(filmId);
  const number = typeof episode === "number" ? episode : Number(episode);
  if (!film || !Number.isInteger(number)) return undefined;
  return film.episodes.find((item) => item.number === number);
}

function filmBrowseHref(lesson: Lesson) {
  if (!lesson.filmId) return "/study/shadowing";
  if (lesson.episode != null && findFilmEpisode(lesson.filmId, lesson.episode)?.lessons.length !== 1)
    return `/study/shadowing?film=${lesson.filmId}&ep=${lesson.episode}`;
  return `/study/shadowing?film=${lesson.filmId}`;
}

/** Clips the player can step through: one episode for a series, the whole movie otherwise. */
function filmClipPlaylist(lesson: Lesson) {
  if (!lesson.filmId) return [];
  const film = findFilm(lesson.filmId);
  if (!film) return [];
  if (lesson.episode != null) {
    return film.episodes.find((episode) => episode.number === lesson.episode)?.lessons ?? [];
  }
  return film.lessons;
}

function nextFilmClip(lesson: Lesson) {
  const clips = filmClipPlaylist(lesson);
  const index = clips.findIndex((clip) => clip.id === lesson.id);
  return index >= 0 ? clips[index + 1] : undefined;
}

function previousFilmClip(lesson: Lesson) {
  const clips = filmClipPlaylist(lesson);
  const index = clips.findIndex((clip) => clip.id === lesson.id);
  return index > 0 ? clips[index - 1] : undefined;
}

function filmClipPosition(lesson: Lesson) {
  const clips = filmClipPlaylist(lesson);
  const index = clips.findIndex((clip) => clip.id === lesson.id);
  return index >= 0 ? { index, total: clips.length } : undefined;
}

return { findLesson, lessonsByCategory, listFilms, findFilm, findFilmEpisode, filmBrowseHref, filmClipPlaylist, nextFilmClip, previousFilmClip, filmClipPosition };
}
