export type AuthGateStatus = "unknown" | "signedOut" | "signedIn";
export type AuthGateView = "loading" | "login" | "play";

export function authGateView(status: AuthGateStatus): AuthGateView {
  if (status === "unknown") return "loading";
  if (status === "signedIn") return "play";
  return "login";
}
