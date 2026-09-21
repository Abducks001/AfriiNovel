import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { submitReview, getNovelBySlug, notifyReviewActivity } from "@/lib/db";
import { rateLimiter } from "@/lib/rateLimiter";
import { reviewInputSchema } from "@/lib/schemas";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!rateLimiter.allow(`review:create:${session.userId}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many reviews submitted. Please slow down." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = reviewInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid review data" }, { status: 400 });
  }

  try {
    const novel = await getNovelBySlug(params.slug);
    const review = await submitReview(session, novel.id, parsed.data);

    if (novel.authorId !== session.userId) {
      await notifyReviewActivity(novel.authorId, novel.id, session.userId, novel.title, review.title ?? undefined);
    }

    return apiSuccess({ ok: true, review });
  } catch (err) {
    return apiErrorResponse(err, { operation: "review.create" });
  }
}
