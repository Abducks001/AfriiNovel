import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { upsertReadingHistory } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const novelId = body.novelId as string;
    const chapterId = body.chapterId as string | null;
    const progress = Number(body.progress) || 0;

    await upsertReadingHistory(session.userId, novelId, chapterId, progress);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
