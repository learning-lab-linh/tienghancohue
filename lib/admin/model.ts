export const reportTimeZone = "Asia/Seoul";
const day = 86_400_000;

export class AdminError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function isAdminConfigError(error: unknown): error is AdminError {
  return error instanceof AdminError && error.status === 503;
}

export function koreanDate(at = Date.now()) {
  return new Date(at + 9 * 3_600_000).toISOString().slice(0, 10);
}

export function dateRange(start: string, end: string) {
  const valid = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s)
    && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
  if (!valid(start) || !valid(end)) throw new AdminError(400, "Ngày báo cáo không hợp lệ.");
  const from = Date.parse(`${start}T00:00:00+09:00`);
  const to = Date.parse(`${end}T00:00:00+09:00`) + day;
  const days = (to - from) / day;
  if (days < 1 || days > 366) throw new AdminError(400, "Chọn khoảng thời gian từ 1 đến 366 ngày.");
  return { start, end, from, to, days };
}
export type DateRange = ReturnType<typeof dateRange>;

export function previousRange(range: DateRange) {
  return { start: koreanDate(range.from - range.days * day), end: koreanDate(range.from - day) };
}

export function csv(rows: unknown[][]) {
  return "\ufeff" + rows.map((row) => row.map((value) => {
    let text = String(value ?? "");
    if (/^[\s]*[=+@-]/.test(text) || /^[\t\r]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  }).join(",")).join("\r\n");
}

export type AttemptRow = { id?: string; uid: string; examId: string; level: string; section: string; score: number; at: number };
export function summarizeAttempts(values: Record<string, unknown>[]) {
  const attempts = values.filter((a): a is AttemptRow => typeof a.uid === "string" && typeof a.examId === "string"
    && typeof a.level === "string" && typeof a.section === "string" && typeof a.score === "number"
    && Number.isFinite(a.score) && a.score >= 0 && a.score <= 100 && typeof a.at === "number" && Number.isFinite(a.at));
  const groups = new Map<string, { name: string; count: number; total: number; users: Set<string> }>();
  const daily = new Map<string, number>();
  const distribution = ["0–19", "20–39", "40–59", "60–79", "80–100"].map((name) => ({ name, count: 0 }));
  for (const a of attempts) {
    const name = `Đề ${a.examId} · ${a.level} · ${a.section === "읽기" ? "Đọc" : "Nghe"}`;
    const group = groups.get(name) ?? { name, count: 0, total: 0, users: new Set<string>() };
    group.count++; group.total += a.score; group.users.add(a.uid); groups.set(name, group);
    distribution[Math.min(4, Math.floor(a.score / 20))].count++;
    const date = koreanDate(a.at); daily.set(date, (daily.get(date) ?? 0) + 1);
  }
  return {
    count: attempts.length, learners: new Set(attempts.map((a) => a.uid)).size,
    average: attempts.length ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length * 10) / 10 : null,
    invalid: values.length - attempts.length, distribution,
    daily: [...daily].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count })),
    groups: [...groups.values()].map((g) => ({ name: g.name, count: g.count, learners: g.users.size, average: Math.round(g.total / g.count * 10) / 10 })).sort((a, b) => b.count - a.count),
  };
}

export const contentKinds = { exam: "Đề thi", question: "Câu hỏi", document: "Tài liệu", vocabulary: "Từ vựng", grammar: "Ngữ pháp" } as const;
export type ContentInput = { title: string; kind: keyof typeof contentKinds; body: string; url: string; status: "draft" | "published" | "hidden" };
export type ContentItem = ContentInput & { id: string; version: number; updatedAt: number; publishedVersion?: number | null };

export function validateContent(value: unknown): ContentInput {
  if (!value || typeof value !== "object") throw new AdminError(400, "Nội dung không hợp lệ.");
  const v = value as Record<string, unknown>;
  if (typeof v.title !== "string" || !v.title.trim() || v.title.length > 180
    || typeof v.kind !== "string" || !Object.hasOwn(contentKinds, v.kind)
    || typeof v.body !== "string" || v.body.length > 300_000
    || typeof v.url !== "string" || v.url.length > 2000
    || !["draft", "published", "hidden"].includes(String(v.status))) throw new AdminError(400, "Kiểm tra tiêu đề, loại và độ dài nội dung.");
  const url = v.url.trim();
  if (url && !(/^\/(?!\/)[^\\\s]*$/.test(url) || /^https:\/\//.test(url))) throw new AdminError(400, "Liên kết phải bắt đầu bằng / hoặc https://.");
  if (url.startsWith("https://")) {
    try { const parsed = new URL(url); if (parsed.username || parsed.password) throw new Error(); }
    catch { throw new AdminError(400, "Liên kết không hợp lệ."); }
  }
  return { title: v.title.trim(), kind: v.kind as ContentInput["kind"], body: v.body, url, status: v.status as ContentInput["status"] };
}

export type AdminUser = { uid: string; email: string; displayName: string; disabled: boolean; emailVerified: boolean; createdAt: string; lastSignIn: string; providers: string[] };
export type AnalyticsRow = { name: string; views: number; users: number; sessions: number };
export type AnalyticsAudience = { newUsers: number; returningUsers: number };

export function analyticsAudience(rows: AnalyticsRow[]): AnalyticsAudience {
  return rows.reduce((audience, row) => {
    if (row.name === "new") audience.newUsers += row.users;
    if (row.name === "returning") audience.returningUsers += row.users;
    return audience;
  }, { newUsers: 0, returningUsers: 0 });
}

export function pageEngagement(row: AnalyticsRow) {
  return {
    repeatViews: Math.max(0, row.views - row.users),
    viewsPerUser: row.users > 0 ? Math.round(row.views / row.users * 10) / 10 : 0,
  };
}

export type AnalyticsReport = {
  source: string; updatedAt: number; timeZone: string; thresholded: boolean;
  totals: { views: number; users: number; sessions: number; engagementRate: number; averageSessionDuration: number };
  previous: AnalyticsReport["totals"]; daily: AnalyticsRow[];
  audience: AnalyticsAudience;
  pages: AnalyticsRow[]; sources: AnalyticsRow[]; devices: AnalyticsRow[]; countries: AnalyticsRow[]; browsers: AnalyticsRow[]; landing: AnalyticsRow[];
  realtime: number | null;
};
