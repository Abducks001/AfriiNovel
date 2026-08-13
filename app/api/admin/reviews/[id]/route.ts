import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { deleteReview } from '@/lib/db';
import { writeAudit } from '@/lib/audit';

export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await deleteReview(session, params.id);
    await writeAudit(session.userId, 'delete_review', 'REVIEW', params.id);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
