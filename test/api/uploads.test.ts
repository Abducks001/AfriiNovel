import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthorizationError } from "@/lib/errors";

const auth = vi.hoisted(() => ({ getCurrentSession: vi.fn() }));
const db = vi.hoisted(() => ({ verifyPublisherOwnership: vi.fn(), updateNovel: vi.fn(), getUserPublisherProfile: vi.fn(), updatePublisherProfile: vi.fn() }));
const storage = vi.hoisted(() => ({ supabaseAdmin: { storage: { from: vi.fn(() => ({ remove: vi.fn() })) } }, uploadToBucket: vi.fn(), getPublicUrl: vi.fn(() => "https://cdn.example/cover.webp") }));
vi.mock("@/lib/auth", () => auth);
vi.mock("@/lib/db", () => db);
vi.mock("@/lib/supabaseAdmin", () => storage);
vi.mock("sharp", () => ({ default: vi.fn(() => ({ metadata: vi.fn().mockResolvedValue({ width: 800, height: 1000, format: "webp" }) })) }));

import { POST as coverUpload } from "@/app/api/publisher/novels/[id]/cover/route";

describe("publisher upload API", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects unauthenticated cover uploads", async () => {
    auth.getCurrentSession.mockResolvedValue(null);
    const response = await coverUpload(new Request("http://localhost/api/publisher/novels/novel-1/cover", { method: "POST" }), { params: Promise.resolve({ id: "novel-1" }) });
    expect(response.status).toBe(401);
  });

  it("rejects uploads when publisher ownership fails", async () => {
    auth.getCurrentSession.mockResolvedValue({ userId: "publisher-2", role: "PUBLISHER" });
    db.verifyPublisherOwnership.mockRejectedValue(new AuthorizationError());
    const response = await coverUpload(new Request("http://localhost/api/publisher/novels/novel-1/cover", { method: "POST" }), { params: Promise.resolve({ id: "novel-1" }) });
    expect(response.status).toBe(403);
    expect(storage.uploadToBucket).not.toHaveBeenCalled();
  });
});
