import { z } from "zod";

export const NovelSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  description: z.string().min(10).max(5000).optional(),
  publisherId: z.string().optional(),
  language: z.string().optional(),
  ageRating: z.string().optional(),
});

export type NovelInput = z.infer<typeof NovelSchema>;

export const ChapterSchema = z.object({
  title: z.string().min(1),
  chapterNumber: z.number().int().positive(),
  content: z.string().min(1),
  status: z.enum(["DRAFT","PUBLISHED"]).optional(),
});

export type ChapterInput = z.infer<typeof ChapterSchema>;
