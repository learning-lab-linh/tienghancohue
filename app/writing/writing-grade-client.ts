import type { WritingGradeRequest, WritingGradeResult } from "./writing-grade";
import { parseWritingGrade } from "./writing-grade";

type TokenUser = {
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
};

type Fetcher = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export class WritingGradeClientError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export async function requestWritingGrade(
  user: TokenUser,
  input: WritingGradeRequest,
  fetcher: Fetcher = fetch,
): Promise<WritingGradeResult> {
  const token = await user.getIdToken();
  const response = await fetcher("/api/writing/grades", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(input),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new WritingGradeClientError("Chưa đọc được kết quả chấm. Vui lòng thử lại.");
  }

  if (!response.ok) {
    const message = isRecord(payload) && typeof payload.error === "string" && payload.error.length <= 300
      ? payload.error
      : "Chưa thể chấm bài lúc này. Vui lòng thử lại.";
    throw new WritingGradeClientError(message);
  }
  if (!isRecord(payload)) throw new WritingGradeClientError("Kết quả chấm không hợp lệ.");

  try {
    return parseWritingGrade(payload.grade);
  } catch {
    throw new WritingGradeClientError("Kết quả chấm không hợp lệ.");
  }
}
