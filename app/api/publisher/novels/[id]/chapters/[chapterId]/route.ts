import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyPublisherOwnership, updateChapter } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const existing = await prisma.chapter.findUnique({ where: { id: params.chapterId }, select: { novelId: true } });
    if (!existing || existing.novelId !== params.id) return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    const body = await req.json();
    const chapter = await updateChapter(session, params.chapterId, {
      title: body.title,
      content: body.content,
      wordCount: body.content ? body.content.split(/\s+/).length : undefined,
      status: body.status,
      publishedAt: body.status === 'PUBLISHED' ? new Date() : undefined,
    });

    return apiSuccess({ id: chapter.id });
  } catch (err) {
    return apiErrorResponse(err, { operation: "publisher.updateChapter" });
  }
}

export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const existing = await prisma.chapter.findUnique({ where: { id: params.chapterId }, select: { novelId: true } });
    if (!existing || existing.novelId !== params.id) return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    await prisma.chapter.delete({ where: { id: params.chapterId } });
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: "publisher.deleteChapter" });
  }
}
