import { z } from "zod";

export const NovelSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(200),
  description: z.string().trim().min(10).max(5000).optional(),
  publisherId: z.string().min(1).optional(),
  language: z.string().trim().max(50).optional(),
  ageRating: z.string().trim().max(30).optional(),
});

export type NovelInput = z.infer<typeof NovelSchema>;

export const ChapterSchema = z.object({
  title: z.string().trim().min(1).max(200),
  chapterNumber: z.number().int().positive(),
  content: z.string().min(1).max(1_000_000),
  status: z.enum(["DRAFT","PUBLISHED"]).optional(),
});

export type ChapterInput = z.infer<typeof ChapterSchema>;

// ---------------------------------------------------------------------------
// Review & Rating schemas
// ---------------------------------------------------------------------------

// Anti-spam: block URLs and spammy punctuation in review text.
const spamUrlPattern = /(https?:\/\/|www\.)\S+/i;
const repeatedPunctuationPattern = /([!?.,])\1{3,}/;
const excessiveUppercasePattern = /[A-Z]{6,}/;

function antiSpamCheck(value: string, ctx: z.RefinementCtx, field: "title" | "comment") {
  const trimmed = value.trim();
  if (trimmed.length === 0) return;

  if (spamUrlPattern.test(trimmed)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [field],
      message: "Links are not allowed in reviews.",
    });
    return;
  }

  if (repeatedPunctuationPattern.test(trimmed)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [field],
      message: "Excessive punctuation is not allowed.",
    });
    return;
  }

  // Flag excessive uppercase but allow common acronyms in a title context.
  if (field === "comment" && excessiveUppercasePattern.test(trimmed)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [field],
      message: "Please avoid excessive CAPS in reviews.",
    });
  }
}

export const reviewTitleSchema = z
  .string()
  .trim()
  .max(120, "Title must be 120 characters or fewer.")
  .optional()
  .or(z.literal(""))
  .superRefine((val, ctx) => {
    if (val && val.trim().length > 0) antiSpamCheck(val, ctx, "title");
  });

export const reviewCommentSchema = z
  .string()
  .trim()
  .min(10, "Review must be at least 10 characters.")
  .max(5000, "Review must be 5000 characters or fewer.")
  .superRefine((val, ctx) => antiSpamCheck(val, ctx, "comment"));

export const reviewRatingSchema = z
  .number()
  .int("Rating must be a whole number.")
  .min(1, "Rating must be at least 1 star.")
  .max(5, "Rating must be at most 5 stars.");

export const reviewInputSchema = z
  .object({
    title: reviewTitleSchema,
    comment: reviewCommentSchema,
    rating: reviewRatingSchema,
  })
  .strict();

export const ratingOnlyInputSchema = z
  .object({
    value: reviewRatingSchema,
  })
  .strict();

export const updateReviewInputSchema = reviewInputSchema.partial().superRefine((val, ctx) => {
  // At least one field must be present when updating.
  if (val.title === undefined && val.comment === undefined && val.rating === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [],
      message: "At least one field (title, comment, or rating) must be provided.",
    });
  }
});

export const moderationActionSchema = z
  .object({
    action: z.enum(["HIDE", "REMOVE", "RESTORE"], "Action must be HIDE, REMOVE, or RESTORE."),
    reason: z.string().trim().min(3, "A moderation reason is required.").max(500, "Reason must be 500 characters or fewer."),
  })
  .strict();

export type ReviewInput = z.infer<typeof reviewInputSchema>;
export type RatingOnlyInput = z.infer<typeof ratingOnlyInputSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewInputSchema>;
export type ModerationAction = z.infer<typeof moderationActionSchema>;