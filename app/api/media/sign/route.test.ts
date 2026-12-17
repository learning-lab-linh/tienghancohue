import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), signMediaKeys: vi.fn() }));
vi.mock("@/lib/require-user", () => ({ requireUser: mocks.requireUser }));
vi.mock("@/lib/media-sign", () => ({ signMediaKeys: mocks.signMediaKeys }));
vi.mock("@/lib/admin/server", async () => {
  const { AdminError } = await import("@/lib/admin/model");
  return {
    body: async (request: Request) => request.json(),
    json: (value: unknown, status = 200) => Response.json(value, { status }),
    failure: (error: unknown) => {
      if (error instanceof AdminError) return Response.json({ error: error.message }, { status: error.status });
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    },
  };
});

import { POST } from "./route";

beforeEach(() => vi.resetAllMocks());

function post(body: unknown, headers?: HeadersInit) {
  return POST(new Request("https://example.test/api/media/sign", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  }));
}

it("rejects anonymous requests before signing", async () => {
  mocks.requireUser.mockRejectedValue(Object.assign(new Error("login"), { status: 401 }));
  expect((await post({ keys: ["shadowing/wake-up.mp4"] })).status).toBe(401);
  expect(mocks.signMediaKeys).not.toHaveBeenCalled();
});

it("signs allowlisted keys for a signed-in user", async () => {
  mocks.requireUser.mockResolvedValue({ uid: "u1" });
  mocks.signMediaKeys.mockResolvedValue({ urls: { "shadowing/wake-up.mp4": "https://signed.test/v" }, expiresAt: 1 });
  const response = await post({ keys: ["shadowing/wake-up.mp4"] });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ urls: { "shadowing/wake-up.mp4": "https://signed.test/v" }, expiresAt: 1 });
});
