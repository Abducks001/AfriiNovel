import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { deleteUserReview, updateUserReview, getReviewById } from "@/lib/db";
import { rateLimiter } from "@/lib/rateLimiter";
import { updateReviewInputSchema } from "@/lib/schemas";

/**
 * GET /api/reviews/:id — fetch a single review.
 */
export async function GET(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  try {
    const review = await getReviewById(params.id);
    if (!review) return NextResponse.json({ error: "Review not found" }, { status: 404 });
    return NextResponse.json({ review });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}

/**
 * PATCH /api/reviews/:id — edit your own review.
 * Ownership is enforced server-side so a user can never modify someone else's review.
 */
export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Anti-spam: limit how frequently a review can be edited.
  if (!rateLimiter.allow(`review:update:${session.userId}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many review edits. Please slow down." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateReviewInputSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message);
    return NextResponse.json({ error: messages[0] ?? "Invalid review data" }, { status: 400 });
  }

  try {
    const review = await updateUserReview(session, params.id, parsed.data);
    return NextResponse.json({ ok: true, review });
  } catch (err: any) {
    // Map known errors to proper status codes.
    if ((err as any)?.name === "AuthorizationError") {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    if ((err as any)?.name === "NotFoundError") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}

// Alias PUT to PATCH for clients that only support PUT.
export async function PUT(req: Request, ctx: any) {
  return PATCH(req, ctx);
}

/**
 * DELETE /api/reviews/:id — a user may delete their own review; admins may delete any review.
 */
export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await deleteUserReview(session, params.id);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if ((err as any)?.name === "AuthorizationError") {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    if ((err as any)?.name === "NotFoundError") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}