import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { notificationService } from "@/lib/notifications";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> | { id: string } }) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = ctx.params instanceof Promise ? await ctx.params : ctx.params;

  try {
    const body = await req.json();
    if (body.markRead) {
      const result = await notificationService.markRead(params.id, session.userId);
      if (result.count === 0) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
      return apiSuccess({ ok: true });
    }
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    return apiErrorResponse(err, { operation: "notification.updateOne" });
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> | { id: string } }) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = ctx.params instanceof Promise ? await ctx.params : ctx.params;

  try {
    const result = await notificationService.delete(params.id, session.userId);
    if (result.count === 0) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: "notification.deleteOne" });
  }
}
