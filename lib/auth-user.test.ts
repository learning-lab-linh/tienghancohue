import { describe, expect, it } from "vitest";
import { accountAvatar } from "./auth-user";

describe("account avatar", () => {
  it("uses the Google photo and name when they exist", () => {
    expect(
      accountAvatar({
        displayName: "Khánh Linh",
        email: "linh@example.com",
        photoURL: "https://example.com/photo.jpg",
      }),
    ).toEqual({
      name: "Khánh Linh",
      photoURL: "https://example.com/photo.jpg",
      initials: "KL",
      label: "Tài khoản Khánh Linh",
    });
  });

  it("falls back to initials from the email when the photo and name are missing", () => {
    expect(
      accountAvatar({
        displayName: null,
        email: "linh@example.com",
        photoURL: null,
      }),
    ).toMatchObject({
      name: "linh",
      photoURL: null,
      initials: "L",
    });
  });
});
