import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ getCurrentSession: vi.fn() }));
const db = vi.hoisted(() => ({ isBookmarked: vi.fn(), addBookmark: vi.fn(), removeBookmark: vi.fn(), submitReview: vi.fn(), getNovelBySlug: vi.fn(), notifyReviewActivity: vi.fn(), rateNovelOnly: vi.fn(), recalcNovelRating: vi.fn() }));
vi.mock("@/lib/auth", () => auth);
vi.mock("@/lib/db", () => db);
vi.mock("@/lib/rateLimiter", () => ({ rateLimiter: { allow: vi.fn(() => true) } }));
vi.mock("@/lib/prisma", () => ({ prisma: { novel: { findUnique: vi.fn().mockResolvedValue({ authorId: "publisher-1", title: "Novel" }) }, review: { findUnique: vi.fn() } } }));

import { POST as bookmark } from "@/app/api/bookmarks/route";
import { POST as review } from "@/app/api/novels/[id]/reviews/route";
import { PUT as rating, DELETE as deleteRating } from "@/app/api/novels/[id]/rating/route";

describe("reader API actions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requires authentication for bookmarks", async () => {
    auth.getCurrentSession.mockResolvedValue(null);
    const response = await bookmark(new Request("http://localhost/api/bookmarks", { method: "POST", body: JSON.stringify({ novelId: "novel-1" }) }));
    expect(response.status).toBe(401);
  });

  it("toggles a bookmark for the authenticated user", async () => {
    auth.getCurrentSession.mockResolvedValue({ userId: "reader-1", role: "READER" });
    db.isBookmarked.mockResolvedValue(null);
    const response = await bookmark(new Request("http://localhost/api/bookmarks", { method: "POST", body: JSON.stringify({ novelId: "novel-1" }) }));
    expect(response.status).toBe(200);
    expect(db.addBookmark).toHaveBeenCalledWith("reader-1", "novel-1");
  });

  it("validates and submits a review for a published novel", async () => {
    auth.getCurrentSession.mockResolvedValue({ userId: "reader-1", role: "READER" });
    db.getNovelBySlug.mockResolvedValue({ id: "novel-1", authorId: "publisher-1", title: "Novel" });
    db.submitReview.mockResolvedValue({ id: "review-1", title: "Great" });
    const valid = await review(new Request("http://localhost/api/novels/novel-1/reviews", { method: "POST", body: JSON.stringify({ title: "Great", comment: "A thoughtful and engaging review.", rating: 5 }) }), { params: Promise.resolve({ slug: "novel-1" }) });
    expect(valid.status).toBe(200);

    const invalid = await review(new Request("http://localhost/api/novels/novel-1/reviews", { method: "POST", body: JSON.stringify({ comment: "short", rating: 8 }) }), { params: Promise.resolve({ slug: "novel-1" }) });
    expect(invalid.status).toBe(400);
  });

  it("updates ratings only through the authenticated session", async () => {
    auth.getCurrentSession.mockResolvedValue(null);
    const denied = await rating(new Request("http://localhost/api/novels/novel-1/rating", { method: "PUT", body: JSON.stringify({ value: 5 }) }), { params: Promise.resolve({ id: "novel-1" }) });
    expect(denied.status).toBe(401);

    auth.getCurrentSession.mockResolvedValue({ userId: "reader-1", role: "READER" });
    db.rateNovelOnly.mockResolvedValue({ id: "rating-1", value: 5 });
    const accepted = await rating(new Request("http://localhost/api/novels/novel-1/rating", { method: "PUT", body: JSON.stringify({ value: 5 }) }), { params: Promise.resolve({ id: "novel-1" }) });
    expect(accepted.status).toBe(200);
  });

  it("does not allow an unauthenticated rating delete", async () => {
    auth.getCurrentSession.mockResolvedValue(null);
    const response = await deleteRating(new Request("http://localhost/api/novels/novel-1/rating", { method: "DELETE" }), { params: Promise.resolve({ id: "novel-1" }) });
    expect(response.status).toBe(401);
  });
});
