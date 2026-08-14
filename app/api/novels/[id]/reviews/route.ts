import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { submitReview, listReviewsForNovel, getNovelReviewStats } from "@/lib/db";
import { rateLimiter } from "@/lib/rateLimiter";
import { reviewInputSchema } from "@/lib/schemas";

export async function GET(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const page = Math.max(1, Number(new URL(req.url).searchParams.get("page") ?? "1"));
  const pageSize = Math.min(50, Math.max(1, Number(new URL(req.url).searchParams.get("pageSize") ?? "10")));

  try {
    const [{ reviews, total }, stats] = await Promise.all([
      listReviewsForNovel(params.id, { page, pageSize }),
      getNovelReviewStats(params.id),
    ]);
    return NextResponse.json({ reviews, total, page, pageSize, stats });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid request" }, { status: 400 });
  }
}

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Anti-spam: strict per-user rate limit for posting/updating reviews.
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
    const messages = parsed.error.issues.map((i) => i.message);
    return NextResponse.json({ error: messages[0] ?? "Invalid review data" }, { status: 400 });
  }

  try {
    const review = await submitReview(session, params.id, parsed.data);
    return NextResponse.json({ ok: true, review });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}