import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { supabaseAdmin, uploadToBucket, getPublicUrl } from "@/lib/supabaseAdmin";
import sharp from "sharp";
import { getUserPublisherProfile, updatePublisherProfile } from "@/lib/db";
import { rateLimiter } from "@/lib/rateLimiter";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";

export const runtime = "nodejs";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 1 * 1024 * 1024; // 1 MB for avatars
const MIN_DIM = 128;

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimiter.allow(`avatar:upload:${session.userId}`, 10, 60 * 60_000)) return NextResponse.json({ error: "Too many uploads" }, { status: 429 });

  try {
    const profile = await getUserPublisherProfile(session.userId);
    if (!profile) return NextResponse.json({ error: 'Not a publisher' }, { status: 403 });

    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    if (buffer.length > MAX_BYTES) return NextResponse.json({ error: "File too large" }, { status: 400 });

    const meta = await sharp(buffer).metadata();
    if ((meta.width ?? 0) < MIN_DIM || (meta.height ?? 0) < MIN_DIM) {
      return NextResponse.json({ error: `Image too small, min ${MIN_DIM}px` }, { status: 400 });
    }

    const filename = `${session.userId}/avatar-${Date.now()}.${meta.format ?? 'png'}`;
    await uploadToBucket('publisher-avatars', filename, buffer, file.type);
    const publicUrl = getPublicUrl('publisher-avatars', filename);
    const optimizedUrl = `${publicUrl}?auto=format&format=webp&w=600&h=600&fit=crop`;

    // Persist to DB
    await updatePublisherProfile(session, { avatarUrl: publicUrl });

    return apiSuccess({ url: publicUrl, optimizedUrl });
  } catch (err) {
    return apiErrorResponse(err, { operation: "publisher.uploadAvatar" });
  }
}

export async function DELETE(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const path = body.path;
    if (!path) return NextResponse.json({ error: 'Missing path' }, { status: 400 });
    if (typeof path !== "string" || !path.startsWith(`${session.userId}/`)) return NextResponse.json({ error: "Invalid file path" }, { status: 403 });
    await supabaseAdmin.storage.from('publisher-avatars').remove([path]);
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiErrorResponse(err, { operation: "publisher.deleteAvatar" });
  }
}
