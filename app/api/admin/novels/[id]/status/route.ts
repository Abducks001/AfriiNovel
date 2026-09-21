import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { updateNovelStatus, notifyNovelStatus } from '@/lib/db';
import { writeAudit } from '@/lib/audit';
import { NovelStatus } from '@prisma/client';
import { z } from 'zod';
import { apiErrorResponse, apiSuccess } from '@/lib/api-errors';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = z.object({ status: z.nativeEnum(NovelStatus), reason: z.string().max(500).optional() }).safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    const status = parsed.data.status;
    const novel = await updateNovelStatus(session, params.id, status);
    await writeAudit(session.userId, 'update_novel_status', 'NOVEL', params.id, { status });

    if (status === NovelStatus.PUBLISHED || status === NovelStatus.REJECTED) {
      const statusKey = status === NovelStatus.PUBLISHED ? 'NOVEL_APPROVED' : 'NOVEL_REJECTED';
      await notifyNovelStatus(novel.authorId, novel.id, novel.title, statusKey, parsed.data.reason);
    }

    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: 'admin.novelStatus' });
  }
}
