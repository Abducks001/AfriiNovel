import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient, ChapterStatus, NovelStatus, PublicationStatus, UserRole } from "@prisma/client";

const enabled = Boolean(process.env.TEST_DATABASE_URL);
const suite = describe.skipIf(!enabled);
const prisma = enabled ? new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } }) : null;
const suffix = `test-${Date.now()}`;
let publisherId = "";
let otherPublisherId = "";
let novelId = "";
let chapterId = "";

suite("database integration operations", () => {
  beforeAll(async () => {
    if (!prisma) return;
    const publisher = await prisma.user.create({ data: { email: `${suffix}-publisher@example.com`, role: UserRole.PUBLISHER, passwordHash: "test" , name: "Test Publisher", publisherProfile: { create: { displayName: "Test Publisher" } } }, include: { publisherProfile: true } });
    const otherPublisher = await prisma.user.create({ data: { email: `${suffix}-other@example.com`, role: UserRole.PUBLISHER, passwordHash: "test", name: "Other Publisher", publisherProfile: { create: { displayName: "Other Publisher" } } }, include: { publisherProfile: true } });
    publisherId = publisher.id;
    otherPublisherId = otherPublisher.id;
    const novel = await prisma.novel.create({ data: { title: "Integration Novel", slug: suffix, description: "An integration test novel", authorId: publisher.id, publisherId: publisher.publisherProfile!.id, status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC } });
    novelId = novel.id;
    const chapter = await prisma.chapter.create({ data: { novelId, title: "Chapter One", chapterNumber: 1, content: "Content", wordCount: 1, status: ChapterStatus.PUBLISHED } });
    chapterId = chapter.id;
  });

  afterAll(async () => {
    if (!prisma) return;
    await prisma.chapter.deleteMany({ where: { id: chapterId } });
    await prisma.novel.deleteMany({ where: { id: novelId } });
    await prisma.publisherProfile.deleteMany({ where: { userId: { in: [publisherId, otherPublisherId] } } });
    await prisma.user.deleteMany({ where: { id: { in: [publisherId, otherPublisherId] } } });
    await prisma.$disconnect();
  });

  it("creates and reads a novel and chapter", async () => {
    const novel = await prisma!.novel.findUnique({ where: { id: novelId }, include: { chapters: true } });
    expect(novel?.authorId).toBe(publisherId);
    expect(novel?.chapters[0]?.id).toBe(chapterId);
  });

  it("keeps ownership data distinguishable between publishers", async () => {
    const owned = await prisma!.novel.findFirst({ where: { id: novelId, authorId: publisherId } });
    const notOwned = await prisma!.novel.findFirst({ where: { id: novelId, authorId: otherPublisherId } });
    expect(owned).not.toBeNull();
    expect(notOwned).toBeNull();
  });

  it("supports bookmarks, ratings, reviews, and reading history", async () => {
    const reader = await prisma!.user.create({ data: { email: `${suffix}-reader@example.com`, role: UserRole.READER } });
    await prisma!.bookmark.create({ data: { userId: reader.id, novelId } });
    await prisma!.rating.create({ data: { userId: reader.id, novelId, value: 5 } });
    await prisma!.review.create({ data: { userId: reader.id, novelId, comment: "A valid integration review", rating: 5 } });
    await prisma!.readingHistory.create({ data: { userId: reader.id, novelId, chapterId, progress: 50 } });
    expect(await prisma!.bookmark.count({ where: { userId: reader.id, novelId } })).toBe(1);
    expect(await prisma!.rating.count({ where: { userId: reader.id, novelId } })).toBe(1);
    expect(await prisma!.review.count({ where: { userId: reader.id, novelId } })).toBe(1);
    expect(await prisma!.readingHistory.count({ where: { userId: reader.id, novelId } })).toBe(1);
    await prisma!.readingHistory.deleteMany({ where: { userId: reader.id } });
    await prisma!.review.deleteMany({ where: { userId: reader.id } });
    await prisma!.rating.deleteMany({ where: { userId: reader.id } });
    await prisma!.bookmark.deleteMany({ where: { userId: reader.id } });
    await prisma!.user.delete({ where: { id: reader.id } });
  });
});
