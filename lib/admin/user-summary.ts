import "server-only";
import type { Auth } from "firebase-admin/auth";
import { adminAuth } from "./server";

export type UserSummary = { total: number; updatedAt: number };

export function createUserSummaryLoader(auth: Pick<Auth, "listUsers">) {
  let cached: UserSummary | undefined;
  let pending: Promise<UserSummary> | undefined;
  async function countAll() {
    let total = 0;
    let cursor: string | undefined;
    do {
      const page = await auth.listUsers(1000, cursor);
      total += page.users.length;
      cursor = page.pageToken;
    } while (cursor);
    cached = { total, updatedAt: Date.now() };
    return cached;
  }
  return async (): Promise<UserSummary> => {
    if (cached && Date.now() - cached.updatedAt < 60_000) return cached;
    if (!pending) pending = countAll().finally(() => { pending = undefined; });
    return pending;
  };
}

export const userSummary = createUserSummaryLoader({ listUsers: (limit, cursor) => adminAuth().listUsers(limit, cursor) });
