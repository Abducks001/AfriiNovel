import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { resolveReport } from '@/lib/db';
import { writeAudit } from '@/lib/audit';
import { ReportStatus } from '@prisma/client';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const status = body.status as ReportStatus;
    await resolveReport(session, params.id, status);
    await writeAudit(session.userId, 'resolve_report', 'REPORT', params.id, { status });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
