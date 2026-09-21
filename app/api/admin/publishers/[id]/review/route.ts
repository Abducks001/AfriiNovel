import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { reviewPublisherApplication } from '@/lib/db';
import { writeAudit } from '@/lib/audit';
import { z } from 'zod';
import { apiErrorResponse, apiSuccess } from '@/lib/api-errors';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = z.object({ action: z.enum(['APPROVE', 'REJECT']), reason: z.string().max(500).optional() }).safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid application action' }, { status: 400 });
    const action = parsed.data.action;
    await reviewPublisherApplication(session, params.id, action === 'APPROVE' ? 'APPROVED' : 'REJECTED', parsed.data.reason);
    await writeAudit(session.userId, 'review_publisher_application', 'PUBLISHER_APPLICATION', params.id, { action });
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: 'admin.publisherApplication' });
  }
}
