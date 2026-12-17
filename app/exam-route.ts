import { DEFAULT_EXAM_ID } from "./exam-registry";

export type RouteSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function routeParts(level: string, section: string) {
  const isTopikI = level === "TOPIK I" || level === "1";
  const isReading = section === "읽기" || section === "reading";
  return {
    levelParam: isTopikI ? "1" : "2",
    sectionParam: isReading ? "reading" : "listening",
    examLevel: isTopikI ? "TOPIK I" : "TOPIK II",
    examSection: isReading ? "reading" : "listening",
  };
}

export function flowHref(
  path: "start" | "result" | "review",
  examId: string,
  level: string,
  section: string,
) {
  const { levelParam, sectionParam } = routeParts(level, section);
  return `/${path}?level=${levelParam}&section=${sectionParam}&exam=${examId}`;
}

export function studyHref() {
  return "/study";
}

export function studyHanjaHref() {
  return "/study/hanja";
}

export function studyHanjaLibraryHref() {
  return "/study/hanja/library";
}

export function studyAnalyzeHref(examId: string, level: string, section: string) {
  const { levelParam, sectionParam } = routeParts(level, section);
  return `/study/analyze?exam=${examId}&level=${levelParam}&section=${sectionParam}`;
}

export function studyTypesHref(level: string, section: string) {
  const { levelParam, sectionParam } = routeParts(level, section);
  return `/study/types?level=${levelParam}&section=${sectionParam}`;
}

export function studyTypeHref(level: string, section: string, typeIndex: number) {
  const { levelParam, sectionParam } = routeParts(level, section);
  return `/study/types/${typeIndex}?level=${levelParam}&section=${sectionParam}`;
}

export function studyPracticeHref() {
  return "/study/practice";
}

export function studyPracticePlayHref(level: string, section: string, typeIndex: number) {
  const { levelParam, sectionParam } = routeParts(level, section);
  return `/study/practice/play?level=${levelParam}&section=${sectionParam}&type=${typeIndex}`;
}

export function statisticsHref(
  kind: "vocabulary" | "grammar",
  examId: string,
  level: string,
  section: string,
) {
  const { examLevel, examSection } = routeParts(level, section);
  return `/statistics?${new URLSearchParams({
    kind,
    exam: examId,
    level: examLevel,
    section: examSection,
  }).toString()}`;
}

export async function examRouteParams(searchParams: RouteSearchParams) {
  const params = await searchParams;
  return {
    examId: first(params.exam) ?? DEFAULT_EXAM_ID,
    level: first(params.level) === "1" ? "TOPIK I" : "TOPIK II",
    section: first(params.section) === "listening" ? "듣기" : "읽기",
  };
}
