import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const DATE_RANGES = ["7", "30", "90", "365", "all"] as const;
export type DateRange = (typeof DATE_RANGES)[number];

export type PublisherAnalytics = {
  totalViews: number;
  novels: Array<{ id: string; title: string; views: number }>;
  chapters: Array<{ title: string; views: number }>;
  bookmarks: number;
  ratings: number;
  reviews: number;
  completion: number;
  followers: Array<{ day: string; followers: number }>;
};

export type AdminAnalytics = {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  publishers: number;
  novels: number;
  chapters: number;
  totalViews: number;
  popularNovels: Array<{ title: string; views: number }>;
  popularCategories: Array<{ name: string; _count: { novels: number } }>;
  userGrowth: Array<{ day: string; users: number }>;
};

export function normalizeDateRange(value?: string): DateRange {
  return DATE_RANGES.includes(value as DateRange) ? (value as DateRange) : "30";
}

function getSince(range: DateRange) {
  if (range === "all") return undefined;
  const since = new Date();
  since.setDate(since.getDate() - Number(range));
  return since;
}

export async function recordAnalyticsEvent(input: {
  type: "NOVEL_VIEW" | "CHAPTER_VIEW";
  novelId: string;
  chapterId?: string;
  userId?: string;
}) {
  const event = await prisma.analyticsEvent.create({ data: input });
  if (input.type === "NOVEL_VIEW") {
    await prisma.novel.update({ where: { id: input.novelId }, data: { views: { increment: 1 } } });
  }
  return event;
}

export async function getPublisherAnalytics(userId: string, range: DateRange): Promise<PublisherAnalytics> {
  const since = getSince(range);
  const dateFilter = since ? Prisma.sql`AND e."createdAt" >= ${since}` : Prisma.empty;
  const novelFilter = Prisma.sql`n."authorId" = ${userId}`;

  const [summary, novels, chapters, engagement, growth] = await Promise.all([
    range === "all"
      ? prisma.$queryRaw<Array<{ views: bigint }>>(Prisma.sql`SELECT COALESCE(SUM(n.views), 0)::bigint AS views FROM "Novel" n WHERE ${novelFilter}`)
      : prisma.$queryRaw<Array<{ views: bigint }>>(Prisma.sql`SELECT COUNT(*)::bigint AS views FROM "AnalyticsEvent" e JOIN "Novel" n ON n.id = e."novelId" WHERE e.type = 'NOVEL_VIEW' AND ${novelFilter} ${dateFilter}`),
    prisma.$queryRaw<Array<{ id: string; title: string; views: bigint }>>(Prisma.sql`SELECT n.id, n.title, COUNT(e.id)::bigint AS views FROM "Novel" n LEFT JOIN "AnalyticsEvent" e ON e."novelId" = n.id AND e.type = 'NOVEL_VIEW' ${dateFilter} WHERE ${novelFilter} GROUP BY n.id, n.title ORDER BY views DESC LIMIT 8`),
    prisma.$queryRaw<Array<{ title: string; views: bigint }>>(Prisma.sql`SELECT c.title, COUNT(e.id)::bigint AS views FROM "Chapter" c JOIN "Novel" n ON n.id = c."novelId" LEFT JOIN "AnalyticsEvent" e ON e."chapterId" = c.id AND e.type = 'CHAPTER_VIEW' ${dateFilter} WHERE ${novelFilter} GROUP BY c.id, c.title ORDER BY views DESC LIMIT 8`),
    prisma.$queryRaw<Array<{ bookmarks: bigint; ratings: bigint; reviews: bigint; completed: bigint; readers: bigint }>>(Prisma.sql`SELECT (SELECT COUNT(*) FROM "Bookmark" b JOIN "Novel" bn ON bn.id = b."novelId" WHERE bn."authorId" = ${userId} ${since ? Prisma.sql`AND b."createdAt" >= ${since}` : Prisma.empty})::bigint AS bookmarks, (SELECT COUNT(*) FROM "Rating" r JOIN "Novel" rn ON rn.id = r."novelId" WHERE rn."authorId" = ${userId} ${since ? Prisma.sql`AND r."createdAt" >= ${since}` : Prisma.empty})::bigint AS ratings, (SELECT COUNT(*) FROM "Review" r JOIN "Novel" rn ON rn.id = r."novelId" WHERE rn."authorId" = ${userId} ${since ? Prisma.sql`AND r."createdAt" >= ${since}` : Prisma.empty})::bigint AS reviews, (SELECT COUNT(*) FROM "ReadingHistory" h JOIN "Novel" hn ON hn.id = h."novelId" WHERE hn."authorId" = ${userId} AND h.progress >= 100 ${since ? Prisma.sql`AND h."lastReadAt" >= ${since}` : Prisma.empty})::bigint AS completed, (SELECT COUNT(DISTINCT h."userId") FROM "ReadingHistory" h JOIN "Novel" hn ON hn.id = h."novelId" WHERE hn."authorId" = ${userId} ${since ? Prisma.sql`AND h."lastReadAt" >= ${since}` : Prisma.empty})::bigint AS readers`),
    prisma.$queryRaw<Array<{ day: Date; followers: bigint }>>(Prisma.sql`SELECT DATE_TRUNC('day', f."createdAt") AS day, COUNT(*)::bigint AS followers FROM "Follow" f WHERE f."followingId" = ${userId} ${since ? Prisma.sql`AND f."createdAt" >= ${since}` : Prisma.empty} GROUP BY day ORDER BY day ASC LIMIT 90`),
  ]);

  const metrics = engagement[0] ?? { bookmarks: 0, ratings: 0, reviews: 0, completed: 0, readers: 0 };
  return {
    totalViews: Number(summary[0]?.views ?? 0),
    novels: novels.map((item) => ({ ...item, views: Number(item.views) })),
    chapters: chapters.map((item) => ({ ...item, views: Number(item.views) })),
    bookmarks: Number(metrics.bookmarks), ratings: Number(metrics.ratings), reviews: Number(metrics.reviews),
    completion: metrics.readers ? Math.round((Number(metrics.completed) / Number(metrics.readers)) * 100) : 0,
    followers: growth.map((item) => ({ day: item.day.toISOString().slice(0, 10), followers: Number(item.followers) })),
  };
}

export async function getAdminAnalytics(range: DateRange): Promise<AdminAnalytics> {
  const since = getSince(range);
  const where = since ? { gte: since } : undefined;
  const [totalUsers, activeUsers, newUsers, publishers, novels, chapters, totalViews, popularNovels, popularCategories, userGrowth] = await Promise.all([
    prisma.user.count(), prisma.user.count({ where: { lastActiveAt: where } }), prisma.user.count({ where: { createdAt: where } }),
    prisma.publisherProfile.count({ where: { createdAt: where } }), prisma.novel.count({ where: { createdAt: where } }), prisma.chapter.count({ where: { createdAt: where } }),
    range === "all" ? prisma.novel.aggregate({ _sum: { views: true } }).then((result) => result._sum.views ?? 0) : prisma.analyticsEvent.count({ where: { type: "NOVEL_VIEW", createdAt: where } }),
    prisma.novel.findMany({ select: { title: true, views: true }, orderBy: { views: "desc" }, take: 8 }),
    prisma.category.findMany({ select: { name: true, _count: { select: { novels: true } } }, orderBy: { novels: { _count: "desc" } }, take: 8 }),
    prisma.$queryRaw<Array<{ day: Date; users: bigint }>>(Prisma.sql`SELECT DATE_TRUNC('day', "createdAt") AS day, COUNT(*)::bigint AS users FROM "User" ${since ? Prisma.sql`WHERE "createdAt" >= ${since}` : Prisma.empty} GROUP BY day ORDER BY day ASC LIMIT 90`),
  ]);
  return { totalUsers, activeUsers, newUsers, publishers, novels, chapters, totalViews, popularNovels, popularCategories, userGrowth: userGrowth.map((item) => ({ day: item.day.toISOString().slice(0, 10), users: Number(item.users) })) };
}