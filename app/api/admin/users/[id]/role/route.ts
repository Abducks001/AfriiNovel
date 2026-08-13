import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { changeUserRole } from '@/lib/db';
import { writeAudit } from '@/lib/audit';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const role = body.role;
    await changeUserRole(session, params.id, role);
    await writeAudit(session.userId, 'change_user_role', 'USER', params.id, { role });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
