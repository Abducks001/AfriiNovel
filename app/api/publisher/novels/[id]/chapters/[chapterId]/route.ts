import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyPublisherOwnership, updateChapter } from "@/lib/db";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const body = await req.json();
    const chapter = await updateChapter(session, params.chapterId, {
      title: body.title,
      content: body.content,
      wordCount: body.content ? body.content.split(/\s+/).length : undefined,
      status: body.status,
      publishedAt: body.status === 'PUBLISHED' ? new Date() : undefined,
    });

    return NextResponse.json({ id: chapter.id });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}

export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    await prisma.chapter.delete({ where: { id: params.chapterId } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}
