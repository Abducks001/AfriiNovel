import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { changeUserRole } from '@/lib/db';
import { writeAudit } from '@/lib/audit';
import { z } from 'zod';
import { apiErrorResponse, apiSuccess } from '@/lib/api-errors';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = z.object({ role: z.enum(['ADMIN', 'PUBLISHER', 'READER']) }).safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    const role = parsed.data.role;
    await changeUserRole(session, params.id, role);
    await writeAudit(session.userId, 'change_user_role', 'USER', params.id, { role });
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: 'admin.changeRole' });
  }
}
