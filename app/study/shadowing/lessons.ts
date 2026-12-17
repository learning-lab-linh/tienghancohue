import handsomeGuysData from "./handsome-guys-data.json";
import teachYouALessonE01 from "./teach-you-a-lesson-e01-data.json";
import teachYouALessonE02 from "./teach-you-a-lesson-e02-data.json";
import teachYouALessonE03 from "./teach-you-a-lesson-e03-data.json";
import teachYouALessonE04 from "./teach-you-a-lesson-e04-data.json";
import teachYouALessonE05 from "./teach-you-a-lesson-e05-data.json";
import teachYouALessonE06 from "./teach-you-a-lesson-e06-data.json";
import teachYouALessonE07 from "./teach-you-a-lesson-e07-data.json";
import teachYouALessonE08 from "./teach-you-a-lesson-e08-data.json";
import teachYouALessonE09 from "./teach-you-a-lesson-e09-data.json";
import teachYouALessonE10 from "./teach-you-a-lesson-e10-data.json";
import agentKimReactivatedE01 from "./agent-kim-reactivated-e01-data.json";
import hijack1971Data from "./hijack-1971-data.json";
import miracleInCellNo7Data from "./miracle-in-cell-no-7-data.json";
import exhumaData from "./exhuma-data.json";
import ngayKhongConMeData from "./ngay-khong-con-me-data.json";
import ourStickyLoveE01 from "./our-sticky-love-e01-data.json";
import loveResetData from "./love-reset-data.json";
import trainToBusanData from "./train-to-busan-data.json";
import peninsulaData from "./peninsula-data.json";
import fluData from "./flu-data.json";
import pandoraData from "./pandora-data.json";
import aTaxiDriverData from "./a-taxi-driver-data.json";
import fabricatedCityData from "./fabricated-city-data.json";
import gangsterCopDevilData from "./gangster-cop-devil-data.json";
import swindlersData from "./swindlers-data.json";
import mercyForNoneE01 from "./mercy-for-none-e01-data.json";
import mercyForNoneE02 from "./mercy-for-none-e02-data.json";
import mercyForNoneE03 from "./mercy-for-none-e03-data.json";
import mercyForNoneE04 from "./mercy-for-none-e04-data.json";
import mercyForNoneE05 from "./mercy-for-none-e05-data.json";
import mercyForNoneE06 from "./mercy-for-none-e06-data.json";
import mercyForNoneE07 from "./mercy-for-none-e07-data.json";
import morning from "./morning-data.json";
import thanks from "./thanks-data.json";
import best from "./best-data.json";
import crisis from "./crisis-data.json";
import radioShorts from "./radio-shorts.json";

import { createLessonCatalog, type Lesson } from "./lesson-catalog";
export * from "./lesson-catalog";
export const preparedYoutubeIds = [
  "WCx18lyfKUU",
  "gfx26T6AI-Y",
  "_IEFrYV0CZA",
  "KdHmzX63sbc",
  ...radioShorts.map((clip) => clip.youtube),
] as const;
const local = {
  category: "short" as const,
  sourceLabel: "TeukiTeuki 한국어 · video local",
  timingNote: "Video local; lời Hàn và nghĩa Việt lấy từ Soniox trên audio, không dùng phụ đề cũ.",
};

function onePhim1FullFilm(
  filmId: string,
  filmTitle: string,
  poster: string,
  mediaSlug: string,
  sourceLabel: string,
  data: {
    duration: number;
    sentences: Lesson["sentences"];
    wordTimes: Lesson["wordTimes"];
    mediaTimingOffset?: number;
  },
): Lesson {
  const media = `/shadowing/${mediaSlug}.mp4`;
  return {
    id: mediaSlug,
    category: "film",
    filmId,
    filmTitle,
    title: filmTitle,
    source: media,
    sourceLabel,
    duration: data.duration,
    media,
    poster,
    filmPoster: poster,
    timingNote:
      "Toàn phim liền mạch, đã bỏ credit cuối. Video/audio stream copy từ file nguồn. Lời Hàn, nghĩa Việt và thời gian từng từ từ Soniox.",
    mediaTimingOffset: data.mediaTimingOffset,
    sentences: data.sentences,
    wordTimes: data.wordTimes,
  };
}

const handsomeGuysLessons: Lesson[] = [
  onePhim1FullFilm(
    "handsome-guys",
    "Đẹp Trai Thấy Sai Sai",
    "/shadowing/handsome-guys-poster.jpg",
    "handsome-guys-full",
    "Handsome Guys (2024) · video 1Phim1 do người dùng cung cấp + Soniox",
    handsomeGuysData,
  ),
];

function onePhim1SeriesEpisode(
  filmId: string,
  filmTitle: string,
  poster: string,
  slugPrefix: string,
  sourceLabelPrefix: string,
  episode: number,
  data: {
    duration: number;
    sentences: Lesson["sentences"];
    wordTimes: Lesson["wordTimes"];
    mediaTimingOffset?: number;
  },
  mediaVersion?: string,
): Lesson {
  const slug = `${slugPrefix}-e${String(episode).padStart(2, "0")}`;
  // Episode 1's transcript was aligned against the normalized e01 export.
  // The e01-full object has different stream boundaries and drifts from it.
  const mediaSlug = filmId === "teach-you-a-lesson" && episode === 1 ? slug : `${slug}-full`;
  const version = mediaVersion ? `?v=${encodeURIComponent(mediaVersion)}` : "";
  const media = `/shadowing/${mediaSlug}.mp4${version}`;
  return {
    id: slug,
    category: "film",
    filmId,
    filmTitle,
    episode,
    title: `Tập ${episode}`,
    source: media,
    sourceLabel: `${sourceLabelPrefix} · Tập ${episode} · video 1Phim1 do người dùng cung cấp + Soniox`,
    duration: data.duration,
    media,
    poster,
    filmPoster: poster,
    timingNote: `Tập ${episode} liền mạch, đã bỏ credit cuối. Video/audio stream copy từ 1Phim1. Lời Hàn, nghĩa Việt và thời gian từng từ từ Soniox.`,
    mediaTimingOffset: data.mediaTimingOffset,
    sentences: data.sentences,
    wordTimes: data.wordTimes,
  };
}

const teachYouALessonLessons: Lesson[] = [
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    1,
    teachYouALessonE01,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    2,
    teachYouALessonE02,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    3,
    teachYouALessonE03,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    4,
    teachYouALessonE04,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    5,
    teachYouALessonE05,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    6,
    teachYouALessonE06,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    7,
    teachYouALessonE07,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    8,
    teachYouALessonE08,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    9,
    teachYouALessonE09,
  ),
  onePhim1SeriesEpisode(
    "teach-you-a-lesson",
    "Bài Học Đáng Đời",
    "/shadowing/teach-you-a-lesson-poster.jpg",
    "teach-you-a-lesson",
    "Teach You A Lesson",
    10,
    teachYouALessonE10,
  ),
];

// R2 serves these objects as immutable for one year. Version their URLs with
// the current ETag prefix so browsers cannot reuse an older overwritten file.
const agentKimReactivatedLessons: Lesson[] = [
  onePhim1SeriesEpisode(
    "agent-kim-reactivated",
    "Đặc Vụ Kim Tái Khởi Động",
    "/shadowing/agent-kim-reactivated-poster.jpg",
    "agent-kim-reactivated",
    "Agent Kim Reactivated",
    1,
    agentKimReactivatedE01,
    "76c62744",
  ),
];

const hijack1971Lessons: Lesson[] = [
  onePhim1FullFilm(
    "hijack-1971",
    "Vây Hãm Trên Không",
    "/shadowing/hijack-1971-poster.jpg",
    "hijack-1971-full",
    "Vây Hãm Trên Không · video do người dùng cung cấp + Soniox",
    hijack1971Data,
  ),
];

const miracleInCellNo7Lessons: Lesson[] = [
  onePhim1FullFilm(
    "miracle-in-cell-no-7",
    "Điều Kỳ Diệu Ở Phòng Giam Số 7",
    "/shadowing/miracle-in-cell-no-7-poster.jpg",
    "miracle-in-cell-no-7-full",
    "Điều Kỳ Diệu Ở Phòng Giam Số 7 (Miracle in Cell No. 7) · video 1Phim1 do người dùng cung cấp + Soniox",
    miracleInCellNo7Data,
  ),
];

const exhumaLessons: Lesson[] = [
  onePhim1FullFilm(
    "exhuma",
    "Quật Mộ Trùng Ma",
    "/shadowing/exhuma-poster.jpg",
    "exhuma-full",
    "Quật Mộ Trùng Ma (Exhuma) · video 1Phim1 do người dùng cung cấp + Soniox",
    exhumaData,
  ),
];

const ngayKhongConMeLessons: Lesson[] = [
  onePhim1FullFilm(
    "ngay-khong-con-me",
    "Ngày không còn mẹ",
    "/shadowing/ngay-khong-con-me-poster.jpg",
    "ngay-khong-con-me-full",
    "Ngày không còn mẹ (The Preparation) · video do người dùng cung cấp + Soniox",
    ngayKhongConMeData,
  ),
];

const ourStickyLoveLessons: Lesson[] = [
  onePhim1SeriesEpisode(
    "our-sticky-love",
    "Kẹo Ngọt Tình Yêu",
    "/shadowing/our-sticky-love-poster.jpg",
    "our-sticky-love",
    "Our Sticky Love",
    1,
    ourStickyLoveE01,
  ),
];

const mercyForNoneLessons: Lesson[] = [
  onePhim1SeriesEpisode(
    "mercy-for-none",
    "Không Dung Thứ",
    "/shadowing/mercy-for-none-poster.jpg",
    "mercy-for-none",
    "Mercy For None",
    1,
    mercyForNoneE01,
  ),
  onePhim1SeriesEpisode(
    "mercy-for-none",
    "Không Dung Thứ",
    "/shadowing/mercy-for-none-poster.jpg",
    "mercy-for-none",
    "Mercy For None",
    2,
    mercyForNoneE02,
  ),
  onePhim1SeriesEpisode(
    "mercy-for-none",
    "Không Dung Thứ",
    "/shadowing/mercy-for-none-poster.jpg",
    "mercy-for-none",
    "Mercy For None",
    3,
    mercyForNoneE03,
  ),
  onePhim1SeriesEpisode(
    "mercy-for-none",
    "Không Dung Thứ",
    "/shadowing/mercy-for-none-poster.jpg",
    "mercy-for-none",
    "Mercy For None",
    4,
    mercyForNoneE04,
  ),
  onePhim1SeriesEpisode(
    "mercy-for-none",
    "Không Dung Thứ",
    "/shadowing/mercy-for-none-poster.jpg",
    "mercy-for-none",
    "Mercy For None",
    5,
    mercyForNoneE05,
  ),
  onePhim1SeriesEpisode(
    "mercy-for-none",
    "Không Dung Thứ",
    "/shadowing/mercy-for-none-poster.jpg",
    "mercy-for-none",
    "Mercy For None",
    6,
    mercyForNoneE06,
  ),
  onePhim1SeriesEpisode(
    "mercy-for-none",
    "Không Dung Thứ",
    "/shadowing/mercy-for-none-poster.jpg",
    "mercy-for-none",
    "Mercy For None",
    7,
    mercyForNoneE07,
  ),
];

const loveResetLessons: Lesson[] = [
  onePhim1FullFilm(
    "love-reset",
    "Yêu Lại Vợ Ngầu",
    "/shadowing/love-reset-poster.jpg",
    "love-reset-full",
    "Yêu Lại Vợ Ngầu (Love Reset) · video 1Phim1 do người dùng cung cấp + Soniox",
    loveResetData,
  ),
];

const trainToBusanLessons: Lesson[] = [
  onePhim1FullFilm(
    "train-to-busan",
    "Chuyến Tàu Sinh Tử",
    "/shadowing/train-to-busan-poster.jpg",
    "train-to-busan-full",
    "Train to Busan · video do người dùng cung cấp + Soniox",
    trainToBusanData,
  ),
];

const peninsulaLessons: Lesson[] = [
  onePhim1FullFilm(
    "peninsula",
    "Bán Đảo",
    "/shadowing/peninsula-poster.jpg",
    "peninsula-full",
    "Peninsula · video do người dùng cung cấp + Soniox",
    peninsulaData,
  ),
];

const fluLessons: Lesson[] = [
  onePhim1FullFilm(
    "flu",
    "Đại Dịch Cúm",
    "/shadowing/flu-poster.jpg",
    "flu-full",
    "Flu · video do người dùng cung cấp + Soniox",
    fluData,
  ),
];

const pandoraLessons: Lesson[] = [
  onePhim1FullFilm(
    "pandora",
    "Thảm Họa Hạt Nhân",
    "/shadowing/pandora-poster.jpg",
    "pandora-full",
    "Pandora · video do người dùng cung cấp + Soniox",
    pandoraData,
  ),
];

const aTaxiDriverLessons: Lesson[] = [
  onePhim1FullFilm(
    "a-taxi-driver",
    "Tài Xế Taxi",
    "/shadowing/a-taxi-driver-poster.jpg",
    "a-taxi-driver-full",
    "A Taxi Driver · video do người dùng cung cấp + Soniox",
    aTaxiDriverData,
  ),
];

const newMovieLessons: Lesson[] = [
  onePhim1FullFilm(
    "fabricated-city",
    "Giả Tưởng Đô Thị",
    "/shadowing/fabricated-city-poster.jpg",
    "fabricated-city-full",
    "Fabricated City · video do người dùng cung cấp + Soniox",
    fabricatedCityData,
  ),
  onePhim1FullFilm(
    "gangster-cop-devil",
    "Trùm, Cớm và Ác Quỷ",
    "/shadowing/gangster-cop-devil-poster.jpg",
    "gangster-cop-devil-full",
    "The Gangster, the Cop, the Devil · video do người dùng cung cấp + Soniox",
    gangsterCopDevilData,
  ),
  onePhim1FullFilm(
    "swindlers",
    "Vòng Xoáy Lừa Đảo",
    "/shadowing/swindlers-poster.jpg",
    "swindlers-full",
    "The Swindlers · video do người dùng cung cấp + Soniox",
    swindlersData,
  ),
];

function shortLesson(
  id: string,
  title: string,
  duration: number,
  data: { sentences: Lesson["sentences"]; wordTimes: Lesson["wordTimes"] },
): Lesson {
  const media = `/shadowing/${id}.mp4`;
  return {
    id,
    title,
    source: media,
    duration,
    media,
    poster: `/shadowing/${id}-poster.jpg`,
    ...local,
    ...data,
  };
}

const extraRadioLessons: Lesson[] = radioShorts.map((clip) =>
  shortLesson(clip.id, clip.title, clip.duration, {
    sentences: clip.sentences,
    wordTimes: clip.wordTimes,
  }),
);

export const lessons: Lesson[] = [
  shortLesson("morning", "Biết ơn mỗi buổi sáng", 147, morning),
  shortLesson("thanks", "Gửi mình hôm nay một lời cảm ơn", 178, thanks),
  shortLesson("best", "Hôm nay như ngày cuối", 257, best),
  shortLesson("crisis", "Đứng trước nguy cơ, bạn chọn gì?", 128, crisis),
  ...extraRadioLessons,
  ...handsomeGuysLessons,
  ...teachYouALessonLessons,
  ...agentKimReactivatedLessons,
  ...hijack1971Lessons,
  ...miracleInCellNo7Lessons,
  ...exhumaLessons,
  ...ngayKhongConMeLessons,
  ...ourStickyLoveLessons,
  ...loveResetLessons,
  ...trainToBusanLessons,
  ...peninsulaLessons,
  ...fluLessons,
  ...pandoraLessons,
  ...aTaxiDriverLessons,
  ...newMovieLessons,
  ...mercyForNoneLessons,
];

export const { findLesson, lessonsByCategory, listFilms, findFilm, findFilmEpisode, filmBrowseHref, filmClipPlaylist, nextFilmClip, previousFilmClip, filmClipPosition } = createLessonCatalog(lessons);
