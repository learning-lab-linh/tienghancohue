import type { UserRecord } from "firebase-admin/auth";
import type { AdminUser } from "./model";
export function publicUser(u: UserRecord): AdminUser {
  return { uid: u.uid, email: u.email ?? "", displayName: u.displayName ?? "", disabled: u.disabled, emailVerified: u.emailVerified,
    createdAt: u.metadata.creationTime, lastSignIn: u.metadata.lastSignInTime, providers: u.providerData.map((p) => p.providerId) };
}
