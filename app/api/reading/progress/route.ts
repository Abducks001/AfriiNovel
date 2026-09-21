import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { upsertReadingHistory } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = z.object({ novelId: z.string().min(1), chapterId: z.string().min(1).nullable(), progress: z.number().int().min(0).max(100) }).safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid reading progress" }, { status: 400 });
    const { novelId, chapterId, progress } = parsed.data;
    const novel = await prisma.novel.findFirst({ where: { id: novelId, status: "PUBLISHED", publicationStatus: "PUBLIC" }, select: { id: true } });
    if (!novel) return NextResponse.json({ error: "Novel not found" }, { status: 404 });
    if (chapterId) {
      const chapter = await prisma.chapter.findFirst({ where: { id: chapterId, novelId, status: "PUBLISHED" }, select: { id: true } });
      if (!chapter) return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    await upsertReadingHistory(session.userId, novelId, chapterId, progress);
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: "reading.saveProgress" });
  }
}
