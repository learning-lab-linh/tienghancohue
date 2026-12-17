import "server-only";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";
import { initializeFirestore } from "firebase-admin/firestore";
import { isAdminAccount } from "../admin-access";
import { AdminError } from "./model";

export type ServiceAccountCredentials = { project_id: string; client_email: string; private_key: string };

function parseServiceAccountJson(raw: string): ServiceAccountCredentials {
  const value = JSON.parse(raw) as Partial<ServiceAccountCredentials>;
  if (!value.project_id || !value.client_email || !value.private_key) throw new Error();
  return value as ServiceAccountCredentials;
}

function readServiceAccountRaw(): string | undefined {
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (inline) return inline;
  const path = process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim();
  if (!path) return undefined;
  try {
    return readFileSync(resolve(path), "utf8");
  } catch {
    throw new AdminError(503, `Không đọc được tài khoản dịch vụ tại ${path}.`);
  }
}

export function serviceAccount() {
  const raw = readServiceAccountRaw();
  if (!raw) return undefined;
  try {
    return parseServiceAccountJson(raw);
  } catch { throw new AdminError(503, "Cấu hình tài khoản dịch vụ Firebase không hợp lệ."); }
}

export function adminApp() {
  const existing = getApps().find((a) => a.name === "topik-admin");
  if (existing) return existing;
  const account = serviceAccount();
  if (!account && !process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.K_SERVICE) {
    throw new AdminError(503, "Chưa kết nối Firebase Admin. Thiết lập FIREBASE_SERVICE_ACCOUNT_JSON hoặc FIREBASE_SERVICE_ACCOUNT_PATH trên máy chủ.");
  }
  return initializeApp({ credential: account ? cert({ projectId: account.project_id, clientEmail: account.client_email, privateKey: account.private_key }) : applicationDefault(), projectId: account?.project_id ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID }, "topik-admin");
}
export const adminAuth = () => getAuth(adminApp());
export const adminDb = () => initializeFirestore(adminApp(), { preferRest: true });

export async function requireAdmin(request: Request): Promise<DecodedIdToken> {
  const bearer = request.headers.get("authorization");
  if (!bearer?.startsWith("Bearer ") || bearer.length > 8192) throw new AdminError(401, "Vui lòng đăng nhập quản trị.");
  const auth = adminAuth();
  let user: DecodedIdToken;
  try { user = await auth.verifyIdToken(bearer.slice(7), true); }
  catch { throw new AdminError(401, "Phiên đăng nhập không hợp lệ hoặc đã hết hạn."); }
  if (!isAdminAccount({ email: user.email, emailVerified: user.email_verified })) throw new AdminError(403, "Tài khoản không có quyền quản trị.");
  return user;
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
export function failure(error: unknown) {
  if (error instanceof AdminError) return json({ error: error.message }, error.status);
  // Never log tokens, payloads, email addresses or credential-bearing errors.
  const code = error && typeof error === "object" && "code" in error ? String(error.code).slice(0, 80) : "unknown";
  console.error("admin_request_failed", { code });
  if (code === "5" || code === "auth/user-not-found") return json({ error: "Không tìm thấy dữ liệu." }, 404);
  if (code === "9") {
    const message = error && typeof error === "object" && "message" in error ? String(error.message) : "";
    const building = message.includes("not ready yet");
    return json({
      error: building
        ? "Firestore index đang được tạo. Đợi vài phút rồi bấm Thử lại. Theo dõi tại Firebase Console → Firestore → Indexes."
        : "Thiếu Firestore index cho báo cáo học tập. Chạy pnpm deploy:indexes hoặc tạo index tại Firebase Console → Firestore → Indexes.",
    }, 503);
  }
  return json({ error: "Chưa xử lý được yêu cầu. Kiểm tra kết nối và quyền dịch vụ rồi thử lại." }, 503);
}
export async function body(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) throw new AdminError(415, "Yêu cầu dữ liệu JSON.");
  const reader = request.body?.getReader();
  if (!reader) throw new AdminError(400, "Thiếu dữ liệu.");
  const chunks: Uint8Array[] = []; let size = 0;
  while (true) {
    const part = await reader.read(); if (part.done) break;
    size += part.value.length;
    if (size > 900_000) { await reader.cancel(); throw new AdminError(413, "Nội dung quá lớn (tối đa 900 KB)."); }
    chunks.push(part.value);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>; }
  catch { throw new AdminError(400, "Dữ liệu JSON không hợp lệ."); }
}
export function validId(value: string) {
  if (!value || value.length > 128 || /[\/\x00-\x1f]/.test(value)) throw new AdminError(400, "Mã dữ liệu không hợp lệ.");
  return value;
}
export function queryParam(params: URLSearchParams, name: string) {
  const value = params.get(name)?.trim();
  return value || undefined;
}
