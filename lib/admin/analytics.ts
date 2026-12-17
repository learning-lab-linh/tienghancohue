import "server-only";
import { GoogleAuth } from "google-auth-library";
import { AdminError, analyticsAudience, previousRange, type AnalyticsReport, type AnalyticsRow, type DateRange } from "./model";
import { serviceAccount } from "./server";

type Report = { rows?: { dimensionValues?: { value?: string }[]; metricValues?: { value?: string }[] }[]; metadata?: { timeZone?: string; subjectToThresholding?: boolean } };
const metricNames = ["screenPageViews", "totalUsers", "sessions"];
const totalNames = [...metricNames, "engagementRate", "averageSessionDuration"];
const numberAt = (report: Report, index: number) => Number(report.rows?.[0]?.metricValues?.[index]?.value ?? 0);
function totals(report: Report): AnalyticsReport["totals"] {
  return { views: numberAt(report, 0), users: numberAt(report, 1), sessions: numberAt(report, 2), engagementRate: numberAt(report, 3), averageSessionDuration: numberAt(report, 4) };
}
function rows(report: Report): AnalyticsRow[] {
  return (report.rows ?? []).map((row) => ({ name: row.dimensionValues?.[0]?.value ?? "(không xác định)", views: Number(row.metricValues?.[0]?.value ?? 0), users: Number(row.metricValues?.[1]?.value ?? 0), sessions: Number(row.metricValues?.[2]?.value ?? 0) }));
}

// A small server-side cache prevents refresh clicks from exhausting GA quotas.
const cache = new Map<string, { expires: number; value: AnalyticsReport }>();
export async function analyticsReport(range: DateRange): Promise<AnalyticsReport> {
  const property = process.env.GA4_PROPERTY_ID;
  if (!property || !/^\d+$/.test(property)) throw new AdminError(503, "Chưa kết nối Analytics. Thiết lập GA4_PROPERTY_ID và cấp quyền Viewer cho tài khoản dịch vụ.");
  const key = `${property}:${range.start}:${range.end}`;
  const cached = cache.get(key); if (cached && cached.expires > Date.now()) return cached.value;
  const credentials = serviceAccount();
  const auth = new GoogleAuth({ credentials, scopes: ["https://www.googleapis.com/auth/analytics.readonly"] });
  const client = await auth.getClient();
  const base = `https://analyticsdata.googleapis.com/v1beta/properties/${property}`;
  const previous = previousRange(range);
  const dateRanges = [{ startDate: range.start, endDate: range.end }];
  const requests = [
    { dateRanges, metrics: totalNames.map((name) => ({ name })) },
    { dateRanges: [{ startDate: previous.start, endDate: previous.end }], metrics: totalNames.map((name) => ({ name })) },
    ...["date", "pagePath", "sessionSourceMedium", "deviceCategory", "country", "browser", "landingPage"].map((name) => ({
      dateRanges, dimensions: [{ name }], metrics: metricNames.map((name) => ({ name })), limit: name === "date" ? 366 : 20,
      orderBys: name === "date" ? [{ dimension: { dimensionName: "date" } }] : [{ metric: { metricName: "screenPageViews" }, desc: true }],
    })),
    {
      dateRanges,
      dimensions: [{ name: "newVsReturning" }],
      metrics: metricNames.map((name) => ({ name })),
      limit: 3,
    },
  ];
  try {
    const batches = await Promise.all([requests.slice(0, 5), requests.slice(5)].map(async (batch) => {
      const result = await client.request<{ reports: Report[] }>({ url: `${base}:batchRunReports`, method: "POST", data: { requests: batch }, timeout: 15000, retry: false });
      return result.data.reports;
    }));
    const reports = batches.flat();
    if (reports.length !== requests.length) throw new Error("Incomplete analytics response");
    let realtime: number | null = null;
    try {
      const live = await client.request<Report>({ url: `${base}:runRealtimeReport`, method: "POST", data: { metrics: [{ name: "activeUsers" }], minuteRanges: [{ startMinutesAgo: 29, endMinutesAgo: 0 }] }, timeout: 8000, retry: false });
      realtime = numberAt(live.data, 0);
    } catch { /* Historical reports remain useful when realtime quota is unavailable. */ }
    const value: AnalyticsReport = {
      source: "Google Analytics 4", updatedAt: Date.now(), timeZone: reports[0].metadata?.timeZone ?? "Múi giờ GA4",
      thresholded: reports.some((r) => r.metadata?.subjectToThresholding),
      totals: totals(reports[0]), previous: totals(reports[1]), daily: rows(reports[2]), pages: rows(reports[3]), sources: rows(reports[4]),
      devices: rows(reports[5]), countries: rows(reports[6]), browsers: rows(reports[7]), landing: rows(reports[8]), realtime,
      audience: analyticsAudience(rows(reports[9])),
    };
    if (cache.size >= 20) cache.delete(cache.keys().next().value!);
    cache.set(key, { expires: Date.now() + 60_000, value });
    return value;
  } catch {
    throw new AdminError(503, "Chưa đọc được GA4. Kiểm tra Property ID, quyền Viewer và Google Analytics Data API; có thể dịch vụ đang giới hạn truy vấn.");
  }
}
