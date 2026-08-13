import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { suspendUser, activateUser } from '@/lib/suspension';
import { writeAudit } from '@/lib/audit';

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    if (body.action === 'suspend') {
      await suspendUser(params.id);
      await writeAudit(session.userId, 'suspend_user', 'USER', params.id);
    } else {
      await activateUser(params.id);
      await writeAudit(session.userId, 'activate_user', 'USER', params.id);
    }
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
