import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { notificationService } from "@/lib/notifications";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function GET(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? undefined;
  const type = url.searchParams.get("type") ?? undefined;
  const page = Number(url.searchParams.get("page") ?? "1");
  const pageSize = Math.min(50, Number(url.searchParams.get("pageSize") ?? "20"));

  try {
    const result = await notificationService.list(session.userId, { status, type, page, pageSize });
    return apiSuccess(result);
  } catch (err) {
    return apiErrorResponse(err, { operation: "notification.list" });
  }
}

export async function PATCH(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (body.markAllRead) {
      await notificationService.markAllRead(session.userId);
      return apiSuccess({ ok: true });
    }
    if (typeof body.id === "string") {
      const result = await notificationService.markRead(body.id, session.userId);
      if (result.count === 0) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
      return apiSuccess({ ok: true });
    }
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    return apiErrorResponse(err, { operation: "notification.update" });
  }
}

export async function DELETE(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Notification id is required" }, { status: 400 });

  try {
    const result = await notificationService.delete(id, session.userId);
    if (result.count === 0) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: "notification.delete" });
  }
}
