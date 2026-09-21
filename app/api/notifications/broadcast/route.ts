import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { notificationService } from "@/lib/notifications";
import { z } from "zod";
import { NotificationType } from "@prisma/client";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

const broadcastSchema = z.object({
  type: z.nativeEnum(NotificationType),
  title: z.string().min(1),
  body: z.string().min(1),
  targetRoles: z.array(z.enum(["ADMIN", "PUBLISHER", "READER"])).optional(),
  targetUserIds: z.array(z.string()).optional(),
  channels: z.array(z.string()).optional(),
}).refine((value) => (value.targetUserIds?.length ?? 0) <= 500, "Too many target users");

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = broadcastSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
    }

    const result = await notificationService.broadcast({
      type: parsed.data.type,
      title: parsed.data.title,
      body: parsed.data.body,
      targetRoles: parsed.data.targetRoles,
      targetUserIds: parsed.data.targetUserIds,
      channels: parsed.data.channels,
    });

    return apiSuccess({ ok: true, count: result.count });
  } catch (err) {
    return apiErrorResponse(err, { operation: "notification.broadcast" });
  }
}
