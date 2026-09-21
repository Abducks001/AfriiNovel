import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getCurrentSession: vi.fn(),
  upsertReadingHistory: vi.fn(),
  findFirst: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ getCurrentSession: mocks.getCurrentSession }));
vi.mock("@/lib/db", () => ({ upsertReadingHistory: mocks.upsertReadingHistory }));
vi.mock("@/lib/prisma", () => ({ prisma: { novel: { findFirst: mocks.findFirst }, chapter: { findFirst: mocks.findFirst } } }));

import { POST } from "@/app/api/reading/progress/route";

describe("POST /api/reading/progress", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects unauthenticated users", async () => {
    mocks.getCurrentSession.mockResolvedValue(null);
    const response = await POST(new Request("http://localhost/api/reading/progress", { method: "POST", body: "{}" }));
    expect(response.status).toBe(401);
    expect(mocks.upsertReadingHistory).not.toHaveBeenCalled();
  });

  it("rejects invalid progress and cross-novel chapters", async () => {
    mocks.getCurrentSession.mockResolvedValue({ userId: "reader-1", role: "READER" });
    const invalid = await POST(new Request("http://localhost/api/reading/progress", { method: "POST", body: JSON.stringify({ novelId: "novel-1", chapterId: null, progress: 101 }) }));
    expect(invalid.status).toBe(400);

    mocks.findFirst.mockResolvedValueOnce({ id: "novel-1" }).mockResolvedValueOnce(null);
    const crossNovel = await POST(new Request("http://localhost/api/reading/progress", { method: "POST", body: JSON.stringify({ novelId: "novel-1", chapterId: "chapter-from-other-novel", progress: 20 }) }));
    expect(crossNovel.status).toBe(404);
    expect(mocks.upsertReadingHistory).not.toHaveBeenCalled();
  });

  it("records valid progress only for a published novel chapter", async () => {
    mocks.getCurrentSession.mockResolvedValue({ userId: "reader-1", role: "READER" });
    mocks.findFirst.mockResolvedValueOnce({ id: "novel-1" }).mockResolvedValueOnce({ id: "chapter-1" });
    mocks.upsertReadingHistory.mockResolvedValue({ id: "history-1" });
    const response = await POST(new Request("http://localhost/api/reading/progress", { method: "POST", body: JSON.stringify({ novelId: "novel-1", chapterId: "chapter-1", progress: 75 }) }));
    expect(response.status).toBe(200);
    expect(mocks.upsertReadingHistory).toHaveBeenCalledWith("reader-1", "novel-1", "chapter-1", 75);
  });
});
