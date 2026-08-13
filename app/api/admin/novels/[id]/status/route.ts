import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { updateNovelStatus } from '@/lib/db';
import { writeAudit } from '@/lib/audit';
import { NovelStatus } from '@prisma/client';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const status = body.status as NovelStatus;
    await updateNovelStatus(session, params.id, status);
    await writeAudit(session.userId, 'update_novel_status', 'NOVEL', params.id, { status });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
