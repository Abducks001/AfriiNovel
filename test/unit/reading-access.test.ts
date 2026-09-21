import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthorizationError } from "@/lib/errors";

const findFirst = vi.hoisted(() => vi.fn());
vi.mock("@/lib/prisma", () => ({ prisma: { chapter: { findFirst } } }));

import { getChapterByNumber } from "@/lib/db_helpers_reading";

describe("chapter access", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects unpublished chapters", async () => {
    findFirst.mockResolvedValue({ status: "DRAFT", novel: { status: "PUBLISHED", publicationStatus: "PUBLIC" } });
    await expect(getChapterByNumber("novel", 1)).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("rejects chapters from private novels", async () => {
    findFirst.mockResolvedValue({ status: "PUBLISHED", novel: { status: "PUBLISHED", publicationStatus: "PRIVATE" } });
    await expect(getChapterByNumber("novel", 1)).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("allows a published chapter in a public novel", async () => {
    const chapter = { id: "chapter-1", status: "PUBLISHED", novel: { status: "PUBLISHED", publicationStatus: "PUBLIC" } };
    findFirst.mockResolvedValue(chapter);
    await expect(getChapterByNumber("novel", 1)).resolves.toEqual(chapter);
  });
});
