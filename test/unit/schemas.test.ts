import { describe, expect, it } from "vitest";
import { ChapterSchema, NovelSchema, ratingOnlyInputSchema, reviewInputSchema } from "@/lib/schemas";

describe("input schemas", () => {
  it("accepts valid novel input and rejects unsafe slugs", () => {
    expect(NovelSchema.safeParse({ title: "The Last Kingdom", slug: "the-last-kingdom", description: "A long enough description." }).success).toBe(true);
    expect(NovelSchema.safeParse({ title: "Valid Novel", slug: "../../admin", description: "A long enough description." }).success).toBe(false);
  });

  it("bounds chapter content and status", () => {
    expect(ChapterSchema.safeParse({ title: "Chapter 1", chapterNumber: 1, content: "Opening", status: "DRAFT" }).success).toBe(true);
    expect(ChapterSchema.safeParse({ title: "Chapter 1", chapterNumber: 0, content: "Opening" }).success).toBe(false);
    expect(ChapterSchema.safeParse({ title: "Chapter 1", chapterNumber: 1, content: "x".repeat(1_000_001) }).success).toBe(false);
  });

  it("accepts only ratings from one to five", () => {
    expect(ratingOnlyInputSchema.safeParse({ value: 5 }).success).toBe(true);
    expect(ratingOnlyInputSchema.safeParse({ value: 6 }).success).toBe(false);
    expect(ratingOnlyInputSchema.safeParse({ value: 2.5 }).success).toBe(false);
  });

  it("rejects review URLs and short comments", () => {
    expect(reviewInputSchema.safeParse({ comment: "This review has https://example.com", rating: 4 }).success).toBe(false);
    expect(reviewInputSchema.safeParse({ comment: "Great", rating: 4 }).success).toBe(false);
    expect(reviewInputSchema.safeParse({ comment: "A thoughtful and engaging review.", rating: 4 }).success).toBe(true);
  });
});
