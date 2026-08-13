import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyPublisherOwnership, createChapter } from "@/lib/db";

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const body = await req.json();
    const parsed = {
      title: body.title ?? "Untitled",
      chapterNumber: typeof body.chapterNumber === "number" ? body.chapterNumber : 1,
      content: body.content ?? "",
      wordCount: body.wordCount ?? (body.content ? body.content.split(/\s+/).length : 0),
      status: body.status ?? 'DRAFT',
    };

    const chapter = await createChapter(session, params.id, parsed);
    return NextResponse.json({ id: chapter.id });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}
