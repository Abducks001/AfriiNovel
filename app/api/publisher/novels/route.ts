import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { createNovel } from "@/lib/db";
import { NovelSchema } from "@/lib/schemas";
import { PublicationStatus } from "@prisma/client";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'PUBLISHER' && session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const body = await req.json();
    const parsed = NovelSchema.parse(body);
    const novel = await createNovel(session, {
      title: parsed.title,
      slug: parsed.slug,
      description: parsed.description ?? "",
      publisherId: parsed.publisherId ?? session.userId,
      publicationStatus: PublicationStatus.PRIVATE,
      language: parsed.language ?? "en",
      ageRating: parsed.ageRating ?? "ALL",
      coverImageUrl: null,
    });
    return apiSuccess({ id: novel.id });
  } catch (err) {
    return apiErrorResponse(err, { operation: "publisher.createNovel" });
  }
}
