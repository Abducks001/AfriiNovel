import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyPublisherOwnership, updateChapter, createChapter } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const body = await req.json();

    if (body.chapterId) {
      const existing = await prisma.chapter.findUnique({ where: { id: String(body.chapterId) }, select: { novelId: true } });
      if (!existing || existing.novelId !== params.id) return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
      const chapter = await updateChapter(session, body.chapterId, {
        title: body.title,
        content: body.content,
        wordCount: body.content ? body.content.split(/\s+/).length : undefined,
        status: body.status,
      });
      return apiSuccess({ id: chapter.id, savedAt: chapter.updatedAt });
    }

    // Create a draft chapter if no chapterId provided. Use next chapter number.
    const max = await prisma.chapter.findFirst({ where: { novelId: params.id }, orderBy: { chapterNumber: "desc" }, select: { chapterNumber: true } });
    const nextNumber = (max?.chapterNumber ?? 0) + 1;
    const chapter = await createChapter(session, params.id, {
      title: body.title ?? "Untitled",
      chapterNumber: body.chapterNumber ?? nextNumber,
      content: body.content ?? "",
      wordCount: body.content ? body.content.split(/\s+/).length : 0,
      status: body.status ?? 'DRAFT',
    });

    return apiSuccess({ id: chapter.id, createdAt: chapter.createdAt });
  } catch (err) {
    return apiErrorResponse(err, { operation: "publisher.autosaveChapter" });
  }
}
