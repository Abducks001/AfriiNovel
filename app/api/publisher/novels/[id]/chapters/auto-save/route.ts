import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyPublisherOwnership, updateChapter, createChapter } from "@/lib/db";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const body = await req.json();

    if (body.chapterId) {
      const chapter = await updateChapter(session, body.chapterId, {
        title: body.title,
        content: body.content,
        wordCount: body.content ? body.content.split(/\s+/).length : undefined,
        status: body.status,
      });
      return NextResponse.json({ id: chapter.id, savedAt: chapter.updatedAt });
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

    return NextResponse.json({ id: chapter.id, createdAt: chapter.createdAt });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}
