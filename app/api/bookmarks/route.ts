import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { isBookmarked, addBookmark, removeBookmark } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { novelId } = await req.json();
    const existing = await isBookmarked(session.userId, novelId);
    if (existing) {
      await removeBookmark(session.userId, novelId);
      return NextResponse.json({ bookmarked: false });
    } else {
      await addBookmark(session.userId, novelId);
      return NextResponse.json({ bookmarked: true });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Invalid' }, { status: 400 });
  }
}
