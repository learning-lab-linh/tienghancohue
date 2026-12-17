export type AuthProfile = {
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
};

export function accountAvatar(profile: AuthProfile) {
  const name = profile.displayName?.trim() || profile.email?.split("@")[0] || "Tài khoản";
  const parts = name.split(/\s+/).filter(Boolean);
  const initials =
    parts.length === 1
      ? parts[0].slice(0, 1).toUpperCase()
      : `${parts[0].slice(0, 1)}${parts.at(-1)?.slice(0, 1) ?? ""}`.toUpperCase();

  return {
    name,
    photoURL: profile.photoURL,
    initials,
    label: `Tài khoản ${name}`,
  };
}
