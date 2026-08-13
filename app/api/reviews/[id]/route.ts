import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { deleteUserReview } from '@/lib/db';

export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    await deleteUserReview(session, params.id);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
