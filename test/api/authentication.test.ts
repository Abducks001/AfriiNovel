import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ signIn: vi.fn(), signOut: vi.fn() }));
const limiter = vi.hoisted(() => ({ allow: vi.fn(() => true) }));
vi.mock("@/lib/auth", () => auth);
vi.mock("@/lib/rateLimiter", () => ({ rateLimiter: limiter }));

import { DELETE, POST } from "@/app/api/auth/route";

describe("authentication API", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects malformed credentials", async () => {
    const response = await POST(new Request("http://localhost/api/auth", { method: "POST", body: JSON.stringify({ email: "not-an-email", password: "short" }) }));
    expect(response.status).toBe(400);
    expect(auth.signIn).not.toHaveBeenCalled();
  });

  it("returns a generic authentication failure", async () => {
    auth.signIn.mockResolvedValue(null);
    const response = await POST(new Request("http://localhost/api/auth", { method: "POST", body: JSON.stringify({ email: "reader@example.com", password: "correct-password" }) }));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Invalid email or password." });
  });

  it("creates a session for valid credentials and supports sign out", async () => {
    auth.signIn.mockResolvedValue({ userId: "user-1", role: "READER" });
    const response = await POST(new Request("http://localhost/api/auth", { method: "POST", body: JSON.stringify({ email: "reader@example.com", password: "correct-password" }) }));
    expect(response.status).toBe(200);
    expect((await response.json()).role).toBe("READER");
    await DELETE();
    expect(auth.signOut).toHaveBeenCalled();
  });
});
