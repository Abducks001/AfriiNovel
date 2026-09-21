import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyPublisherOwnership, createChapter, notifyNewChapter } from "@/lib/db";
import { ChapterSchema } from "@/lib/schemas";
import { ChapterStatus } from "@prisma/client";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const body = await req.json();
    const parsedBody = ChapterSchema.safeParse(body);
    if (!parsedBody.success) return NextResponse.json({ error: "Invalid chapter payload" }, { status: 400 });
    const parsed = { ...parsedBody.data, status: parsedBody.data.status === "PUBLISHED" ? ChapterStatus.PUBLISHED : ChapterStatus.DRAFT, wordCount: parsedBody.data.content.split(/\s+/).filter(Boolean).length };

    const chapter = await createChapter(session, params.id, parsed);

    if (parsed.status === 'PUBLISHED') {
      const novel = await verifyPublisherOwnership(session, params.id);
      const followers = await (await import('@/lib/prisma')).prisma.follow.findMany({
        where: { followingId: session.userId },
        select: { followerId: true },
      });
      for (const follower of followers) {
        await notifyNewChapter(follower.followerId, params.id, chapter.title, novel.title);
      }
    }

    return apiSuccess({ id: chapter.id });
  } catch (err) {
    return apiErrorResponse(err, { operation: "publisher.createChapter" });
  }
}
