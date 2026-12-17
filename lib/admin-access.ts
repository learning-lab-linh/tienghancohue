export const defaultAdminEmails = ["vokhanhlinhdeveloper@gmail.com"] as const;

export function isAdminAccount(user: { email?: string | null; emailVerified?: boolean } | null | undefined) {
  if (!user?.email || user.emailVerified !== true) return false;
  const email = user.email.trim().toLowerCase();
  return defaultAdminEmails.some((admin) => admin === email);
}
