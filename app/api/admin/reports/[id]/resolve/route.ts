import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { resolveReport } from '@/lib/db';
import { writeAudit } from '@/lib/audit';
import { ReportStatus } from '@prisma/client';
import { z } from 'zod';
import { apiErrorResponse, apiSuccess } from '@/lib/api-errors';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = z.object({ status: z.nativeEnum(ReportStatus) }).safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid report status' }, { status: 400 });
    const status = parsed.data.status;
    await resolveReport(session, params.id, status);
    await writeAudit(session.userId, 'resolve_report', 'REPORT', params.id, { status });
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: 'admin.resolveReport' });
  }
}
