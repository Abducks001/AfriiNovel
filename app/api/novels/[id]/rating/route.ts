import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { rateNovelOnly, recalcNovelRating } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { rateLimiter } from "@/lib/rateLimiter";
import { ratingOnlyInputSchema } from "@/lib/schemas";

/**
 * PUT /api/novels/:id/rating — rate a novel (1-5 stars) without writing a review.
 * A user has at most one rating per novel (enforced by the DB unique constraint
 * and the upsert below).
 */
export async function PUT(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Anti-spam: limit rating changes to prevent spam/farming.
  if (!rateLimiter.allow(`rating:update:${session.userId}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many rating updates. Please slow down." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ratingOnlyInputSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message);
    return NextResponse.json({ error: messages[0] ?? "Invalid rating data" }, { status: 400 });
  }

  try {
    const rating = await rateNovelOnly(session, params.id, parsed.data.value);
    return NextResponse.json({ ok: true, rating });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}

/** DELETE /api/novels/:id/rating — remove a user's rating for a novel. */
export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!rateLimiter.allow(`rating:delete:${session.userId}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  try {
    // Only delete the rating if the user has no review for this novel. If they
    // have a review, the review still carries a rating and drives the average.
    const review = await prisma.review.findUnique({
      where: { userId_novelId: { userId: session.userId, novelId: params.id } },
      select: { id: true },
    });

    if (!review) {
      await prisma.rating.deleteMany({ where: { userId: session.userId, novelId: params.id } });
      await recalcNovelRating(params.id);
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}