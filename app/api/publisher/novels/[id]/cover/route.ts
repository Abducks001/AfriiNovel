import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { verifyPublisherOwnership, updateNovel } from "@/lib/db";
import { supabaseAdmin, uploadToBucket, getPublicUrl } from "@/lib/supabaseAdmin";
import sharp from "sharp";

export const runtime = "nodejs";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB for covers
const MIN_WIDTH = 600;
const MIN_HEIGHT = 800;

export async function POST(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await verifyPublisherOwnership(session, params.id);
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    if (buffer.length > MAX_BYTES) return NextResponse.json({ error: "File too large" }, { status: 400 });

    // Validate dimensions using sharp
    const meta = await sharp(buffer).metadata();
    if ((meta.width ?? 0) < MIN_WIDTH || (meta.height ?? 0) < MIN_HEIGHT) {
      return NextResponse.json({ error: `Image too small, min ${MIN_WIDTH}x${MIN_HEIGHT}` }, { status: 400 });
    }

    const filename = `${params.id}/cover-${Date.now()}.${meta.format ?? 'jpg'}`;
    await uploadToBucket('novel-covers', filename, buffer, file.type);
    const publicUrl = getPublicUrl('novel-covers', filename);

    // Persist to DB
    await updateNovel(session, params.id, { coverImageUrl: publicUrl });

    // Generate an optimized webp version URL via Supabase edge (query params may be supported)
    const optimizedUrl = `${publicUrl}?auto=format&format=webp&w=1200`;

    return NextResponse.json({ url: publicUrl, optimizedUrl });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}

export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await verifyPublisherOwnership(session, params.id);
    const body = await req.json();
    const path = body.path;
    if (!path) return NextResponse.json({ error: 'Missing path' }, { status: 400 });
    await supabaseAdmin.storage.from('novel-covers').remove([path]);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}
