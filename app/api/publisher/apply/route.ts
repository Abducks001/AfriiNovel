import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { writeAudit } from '@/lib/audit';

export const runtime = 'edge';

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'READER') return NextResponse.json({ error: 'Only readers can apply' }, { status: 400 });

  const form = await req.formData();
  const displayName = (form.get('displayName') as string) ?? '';
  const fullName = (form.get('fullName') as string) ?? undefined;
  const penName = (form.get('penName') as string) ?? undefined;
  const bio = (form.get('bio') as string) ?? undefined;
  const website = (form.get('website') as string) ?? undefined;
  const socialLinksRaw = (form.get('socialLinks') as string) ?? undefined;
  const applicationReason = (form.get('applicationReason') as string) ?? undefined;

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
    const buffer = Buffer.from(await file.arrayBuffer());
    // persist to Supabase or storage - placeholder: store as base64 data URL (not ideal for prod)
    profileImageUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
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
