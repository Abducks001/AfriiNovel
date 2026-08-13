import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentSession } from '@/lib/auth';
import { submitReview, listReviewsForNovel, getNovelReviewStats } from '@/lib/db';
import { rateLimiter } from '@/lib/rateLimiter';

const BodySchema = z.object({ title: z.string().max(200).optional(), comment: z.string().min(10).max(5000), rating: z.number().int().min(1).max(5) });

export async function GET(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const page = Number(new URL(req.url).searchParams.get('page') ?? '1');
  const pageSize = Number(new URL(req.url).searchParams.get('pageSize') ?? '10');
  const { reviews, total } = await listReviewsForNovel(params.id, { page, pageSize });
  const stats = await getNovelReviewStats(params.id);
  return NextResponse.json({ reviews, total, page, pageSize, stats });
}

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // rate limit
  if (!rateLimiter.allow(session.userId)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = BodySchema.parse(body);
    const review = await submitReview(session, params.id, parsed);
    return NextResponse.json({ ok: true, review });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
