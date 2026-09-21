import { beforeEach, describe, expect, it, vi } from "vitest";

const prisma = vi.hoisted(() => ({ novel: { count: vi.fn(), findMany: vi.fn() } }));
vi.mock("@/lib/prisma", () => ({ prisma }));

import { searchNovels } from "@/lib/db";

describe("novel search", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.novel.count.mockResolvedValue(0);
    prisma.novel.findMany.mockResolvedValue([]);
  });

  it("uses bounded pagination and safe structured filters", async () => {
    await searchNovels({ q: "kingdom", categoryId: "fantasy", minRating: 4, language: "English", sort: "most_viewed", page: 2, pageSize: 12 });
    expect(prisma.novel.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 12, take: 12, orderBy: { views: "desc" } }));
    expect(prisma.novel.findMany.mock.calls[0][0].where).toEqual(expect.objectContaining({
      status: "PUBLISHED",
      publicationStatus: "PUBLIC",
      categories: { some: { categoryId: "fantasy" } },
      averageRating: { gte: 4 },
    }));
  });

  it("defaults invalid sort behavior to newest without raw SQL", async () => {
    await searchNovels({ sort: "not-a-sort" as never, page: 0, pageSize: 1000 });
    expect(prisma.novel.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 0, take: 100, orderBy: { publishedAt: "desc" } }));
  });
});
