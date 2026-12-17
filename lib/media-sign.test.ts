import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const getSignedUrl = vi.hoisted(() => vi.fn());
vi.mock("@aws-sdk/s3-request-presigner", () => ({ getSignedUrl }));
vi.mock("./r2-server", () => ({
  r2Bucket: () => "topik",
  r2Client: () => ({}),
}));

import { signMediaKeys } from "./media-sign";

describe("signMediaKeys", () => {
  beforeEach(() => {
    getSignedUrl.mockReset();
    getSignedUrl.mockResolvedValue("https://signed.example/object");
  });
  it("signs allowlisted keys and rejects the rest", async () => {
    const signed = await signMediaKeys(["/shadowing/wake-up.mp4", "shadowing/wake-up.mp4"]);
    expect(Object.keys(signed.urls)).toEqual(["shadowing/wake-up.mp4"]);
    expect(signed.urls["shadowing/wake-up.mp4"]).toContain("https://signed.example");
    await expect(signMediaKeys(["/mascots/login.png"])).rejects.toMatchObject({ status: 400 });
    await expect(signMediaKeys([])).rejects.toMatchObject({ status: 400 });
  });
});
