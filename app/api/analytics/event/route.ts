import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { recordAnalyticsEvent } from "@/lib/analytics";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ ok: true });
  const body = await request.json();
  if (body.type !== "NOVEL_VIEW" && body.type !== "CHAPTER_VIEW") return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  try {
    await recordAnalyticsEvent({ type: body.type, novelId: String(body.novelId), chapterId: body.chapterId ? String(body.chapterId) : undefined, userId: session.userId });
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: "analytics.recordEvent" });
  }
}