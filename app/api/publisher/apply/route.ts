import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { writeAudit } from '@/lib/audit';
import { z } from 'zod';
import sharp from 'sharp';
import { rateLimiter } from '@/lib/rateLimiter';

export const runtime = 'nodejs';

const applicationSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  fullName: z.string().trim().max(120).optional(),
  penName: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  website: z.string().url().max(500).optional().or(z.literal('')),
  applicationReason: z.string().trim().max(2000).optional(),
});

const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'READER') return NextResponse.json({ error: 'Only readers can apply' }, { status: 400 });
  if (!rateLimiter.allow(`publisher:apply:${session.userId}`, 3, 60 * 60_000)) return NextResponse.json({ error: 'Too many applications' }, { status: 429 });

  const form = await req.formData();
  const parsed = applicationSchema.safeParse(Object.fromEntries(['displayName', 'fullName', 'penName', 'bio', 'website', 'applicationReason'].map((key) => [key, form.get(key) || undefined])));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid application fields' }, { status: 400 });
  const { displayName, fullName, penName, bio, website, applicationReason } = parsed.data;
  const socialLinksRaw = (form.get('socialLinks') as string) ?? undefined;
  if (socialLinksRaw && socialLinksRaw.length > 2000) return NextResponse.json({ error: 'Social links are too long' }, { status: 400 });

  // Prevent duplicate pending application
  const existing = await prisma.publisherApplication.findFirst({ where: { userId: session.userId, status: { equals: 'PENDING' } } });
  if (existing) return NextResponse.json({ error: 'You already have a pending application' }, { status: 400 });

  let socialLinks = undefined;
  if (socialLinksRaw) {
    try {
      socialLinks = JSON.parse(socialLinksRaw);
    } catch (e) {
      // allow comma-separated
      socialLinks = socialLinksRaw.split(',').map(s => s.trim()).filter(Boolean);
    }
  }

  // handle optional profile image upload via multipart file (store URL as placeholder)
  let profileImageUrl: string | undefined = undefined;
  const file = form.get('profileImage') as File | null;
  if (file && file.size && file.name) {
    if (file.size > MAX_PROFILE_IMAGE_BYTES || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return NextResponse.json({ error: 'Invalid profile image' }, { status: 400 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const metadata = await sharp(buffer).metadata();
    if (!metadata.width || !metadata.height) return NextResponse.json({ error: 'Invalid profile image' }, { status: 400 });
    profileImageUrl = `data:image/${metadata.format ?? 'png'};base64,${buffer.toString('base64')}`;
  }

  const app = await prisma.publisherApplication.create({
    data: {
      userId: session.userId,
      displayName,
      fullName: fullName || undefined,
      penName: penName || undefined,
      bio: bio || undefined,
      website: website || undefined,
      profileImageUrl: profileImageUrl || undefined,
      socialLinks: socialLinks ? socialLinks as any : undefined,
      applicationReason: applicationReason || undefined,
    },
  });

  await writeAudit(session.userId, 'create_publisher_application', 'PUBLISHER_APPLICATION', app.id);

  return NextResponse.json({ ok: true });
}
