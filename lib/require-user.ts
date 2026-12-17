import "server-only";
import { AdminError } from "./admin/model";
import { adminAuth } from "./admin/server";

export async function requireUser(request: Request) {
  const bearer = request.headers.get("authorization");
  if (!bearer?.startsWith("Bearer ") || bearer.length > 8192) throw new AdminError(401, "Vui lòng đăng nhập.");
  try {
    return await adminAuth().verifyIdToken(bearer.slice(7), true);
  } catch {
    throw new AdminError(401, "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.");
  }
}
