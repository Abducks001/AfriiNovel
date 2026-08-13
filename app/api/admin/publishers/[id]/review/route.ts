import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { reviewPublisherApplication } from '@/lib/db';
import { writeAudit } from '@/lib/audit';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const action = body.action as 'APPROVE' | 'REJECT';
    await reviewPublisherApplication(session, params.id, action === 'APPROVE' ? 'APPROVED' : 'REJECTED', body.reason);
    await writeAudit(session.userId, 'review_publisher_application', 'PUBLISHER_APPLICATION', params.id, { action });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
