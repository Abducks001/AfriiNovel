import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { AuthorizationError, NotFoundError } from "@/lib/errors";
import { notificationService } from "@/lib/notifications";
import {
  UserRole,
  NovelStatus,
  ChapterStatus,
  PublicationStatus,
  SubscriptionStatus,
  PaymentStatus,
  PurchaseStatus,
  PublisherApplicationStatus,
  ReportStatus,
  ReviewStatus,
} from "@prisma/client";

export type AuthSession = {
  userId: string;
  role: UserRole;
};

// Helper to safely call DB functions and return a fallback when DB is unreachable.
export async function safeDbCall<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    if (message.includes("Can't reach database server") || message.includes("PrismaClientInitializationError")) {
      console.error("[database-unavailable]", { operation: "safeDbCall" });
      return fallback;
    }
    console.error("[database-error]", { operation: "safeDbCall", name: err instanceof Error ? err.name : "unknown" });
    throw err;
  }
}

const isAuthorizedNovelAccess = (session: AuthSession | undefined, novelAuthorId: string, novelStatus: NovelStatus) => {
  if (!session) return novelStatus === NovelStatus.PUBLISHED;
  if (session.role === UserRole.ADMIN) return true;
  if (session.role === UserRole.PUBLISHER) return session.userId === novelAuthorId || novelStatus === NovelStatus.PUBLISHED;
  return novelStatus === NovelStatus.PUBLISHED;
};

const isAuthorizedChapterAccess = (session: AuthSession | undefined, novelAuthorId: string, chapterStatus: ChapterStatus) => {
  if (!session) return chapterStatus === ChapterStatus.PUBLISHED;
  if (session.role === UserRole.ADMIN) return true;
  if (session.role === UserRole.PUBLISHER) return session.userId === novelAuthorId || chapterStatus === ChapterStatus.PUBLISHED;
  return chapterStatus === ChapterStatus.PUBLISHED;
};

export async function getUserById(userId: string) {
  return prisma.user.findUnique({ where: { id: userId } });
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export type PublicNovelList = {
  novels: Array<Awaited<ReturnType<typeof prisma.novel.findMany>>[number]>;
  total: number;
  page: number;
  pageSize: number;
};

const publicNovelSelect = {
  id: true, title: true, slug: true, description: true, coverImageUrl: true,
  language: true, ageRating: true, status: true, publicationStatus: true,
  views: true, averageRating: true, createdAt: true, publishedAt: true,
  publisher: { select: { id: true, displayName: true } },
  author: { select: { id: true, name: true, username: true } },
  categories: { select: { categoryId: true, category: { select: { id: true, name: true, slug: true } } } },
  tags: { select: { tagId: true, tag: { select: { id: true, name: true, slug: true } } } },
} as const;

export async function getPublishedNovels(limit = 12) {
  return prisma.novel.findMany({
    where: { status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC },
    select: publicNovelSelect,
    orderBy: { publishedAt: "desc" },
    take: Math.min(Math.max(limit, 1), 50),
  });
}

export async function getFeaturedNovels(limit = 6) {
  return prisma.novel.findMany({
    where: { status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC },
    select: publicNovelSelect,
    orderBy: [{ averageRating: "desc" }, { views: "desc" }],
    take: limit,
  });
}

export async function getTrendingNovels(limit = 6) {
  return prisma.novel.findMany({
    where: { status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC },
    select: publicNovelSelect,
    orderBy: { views: "desc" },
    take: limit,
  });
}

export async function getRecentNovels(limit = 6) {
  return prisma.novel.findMany({
    where: { status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC },
    select: publicNovelSelect,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
}

export async function getPopularCategories(limit = 8) {
  return prisma.category.findMany({
    orderBy: { novels: { _count: "desc" } },
    take: limit,
  });
}

export async function getTopPublishers(limit = 6) {
  return prisma.publisherProfile.findMany({
    include: {
      user: true,
      novels: {
        where: { status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC },
      },
    },
    orderBy: { novels: { _count: "desc" } },
    take: limit,
  });
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

export async function getPublishedNovelsByCategory(categorySlug: string, page = 1, pageSize = 12) {
  const safePage = Math.max(page, 1);
  const safePageSize = Math.min(Math.max(pageSize, 1), 48);
  const where: Prisma.NovelWhereInput = {
    status: NovelStatus.PUBLISHED,
    publicationStatus: PublicationStatus.PUBLIC,
    categories: { some: { category: { slug: categorySlug } } },
  };
  const [total, novels] = await Promise.all([
    prisma.novel.count({ where }),
    prisma.novel.findMany({ where, select: publicNovelSelect, orderBy: { publishedAt: "desc" }, skip: (safePage - 1) * safePageSize, take: safePageSize }),
  ]);
  return { novels, total, page: safePage, pageSize: safePageSize };
}

export async function getPublicNovels(options?: {
  query?: string;
  categorySlug?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = options?.page && options.page > 0 ? options.page : 1;
  const pageSize = Math.min(Math.max(options?.pageSize ?? 12, 1), 48);
  const filters: any[] = [];

  if (options?.query) {
    filters.push({
      OR: [
        { title: { contains: options.query, mode: "insensitive" } },
        { description: { contains: options.query, mode: "insensitive" } },
        { categories: { some: { category: { name: { contains: options.query, mode: "insensitive" } } } } },
        { tags: { some: { tag: { name: { contains: options.query, mode: "insensitive" } } } } },
      ],
    });
  }

  if (options?.categorySlug) {
    filters.push({ categories: { some: { category: { slug: options.categorySlug } } } });
  }

  const where: Prisma.NovelWhereInput = {
    status: NovelStatus.PUBLISHED,
    publicationStatus: PublicationStatus.PUBLIC,
    AND: filters as Prisma.NovelWhereInput[],
  };

  const orderBy: Prisma.NovelOrderByWithRelationInput =
    options?.sort === "popular"
      ? ({ views: "desc" } as Prisma.NovelOrderByWithRelationInput)
      : options?.sort === "rating"
      ? ({ averageRating: "desc" } as Prisma.NovelOrderByWithRelationInput)
      : options?.sort === "recent"
      ? ({ publishedAt: "desc" } as Prisma.NovelOrderByWithRelationInput)
      : ({ publishedAt: "desc" } as Prisma.NovelOrderByWithRelationInput);

  const total = await prisma.novel.count({ where });
  const novels = await prisma.novel.findMany({
    where,
    select: publicNovelSelect,
    orderBy,
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return { novels, total, page, pageSize };
}

export async function getNovelBySlug(slug: string, session?: AuthSession) {
  const novel = await prisma.novel.findUnique({
    where: { slug },
    include: {
      publisher: true,
      author: true,
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
      chapters: true,
    },
  });

  if (!novel) {
    throw new NotFoundError("Novel not found.");
  }

  if (!isAuthorizedNovelAccess(session, novel.authorId, novel.status) || (!session && novel.publicationStatus !== PublicationStatus.PUBLIC)) {
    throw new AuthorizationError("Unauthorized access to novel.");
  }

  return novel;
}

export async function createNovel(
  session: AuthSession,
  data: {
    title: string;
    slug: string;
    description: string;
    publisherId: string;
    language: string;
    ageRating: string;
    publicationStatus: PublicationStatus;
    coverImageUrl?: string | null;
  }
) {
  if (session.role !== UserRole.PUBLISHER && session.role !== UserRole.ADMIN) {
    throw new AuthorizationError("Only publishers and admins can create novels.");
  }

  const publisherId = session.role === UserRole.ADMIN
    ? data.publisherId
    : (await prisma.publisherProfile.findUnique({ where: { userId: session.userId }, select: { id: true } }))?.id;
  if (!publisherId) throw new AuthorizationError("Publisher profile not found.");

  return prisma.novel.create({
    data: {
      title: data.title,
      slug: data.slug,
      description: data.description,
      authorId: session.userId,
      publisherId,
      language: data.language,
      ageRating: data.ageRating,
      publicationStatus: data.publicationStatus,
      coverImageUrl: data.coverImageUrl,
    },
  });
}

export async function updateNovel(
  session: AuthSession,
  novelId: string,
  updates: Partial<{
    title: string;
    description: string;
    slug: string;
    coverImageUrl: string | null;
    status: NovelStatus;
    publicationStatus: PublicationStatus;
    language: string;
    ageRating: string;
  }>
) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    throw new NotFoundError("Novel not found.");
  }

  if (session.role !== UserRole.ADMIN && novel.authorId !== session.userId) {
    throw new AuthorizationError("Only the novel author or an admin can update this novel.");
  }

  return prisma.novel.update({
    where: { id: novelId },
    data: {
      ...updates,
      updatedAt: new Date(),
    },
  });
}

export async function deleteNovel(session: AuthSession, novelId: string) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    throw new NotFoundError("Novel not found.");
  }

  if (session.role !== UserRole.ADMIN && novel.authorId !== session.userId) {
    throw new AuthorizationError("Only the novel author or an admin can delete this novel.");
  }

  return prisma.novel.delete({ where: { id: novelId } });
}

export async function createChapter(
  session: AuthSession,
  novelId: string,
  data: {
    title: string;
    chapterNumber: number;
    content: string;
    wordCount: number;
    status: ChapterStatus;
    publishedAt?: Date | null;
  }
) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    throw new NotFoundError("Novel not found.");
  }

  if (session.role !== UserRole.ADMIN && novel.authorId !== session.userId) {
    throw new AuthorizationError("Only the novel author or an admin can add chapters.");
  }

  return prisma.chapter.create({
    data: {
      novelId,
      title: data.title,
      chapterNumber: data.chapterNumber,
      content: data.content,
      wordCount: data.wordCount,
      status: data.status,
      publishedAt: data.publishedAt,
    },
  });
}

export async function updateChapter(
  session: AuthSession,
  chapterId: string,
  updates: Partial<{
    title: string;
    content: string;
    wordCount: number;
    status: ChapterStatus;
    publishedAt: Date | null;
  }>
) {
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { novel: true },
  });

  if (!chapter) {
    throw new NotFoundError("Chapter not found.");
  }

  if (session.role !== UserRole.ADMIN && chapter.novel.authorId !== session.userId) {
    throw new AuthorizationError("Only the chapter owner or an admin can update this chapter.");
  }

  return prisma.chapter.update({
    where: { id: chapterId },
    data: {
      ...updates,
      updatedAt: new Date(),
    },
  });
}

export async function getChapterById(chapterId: string, session?: AuthSession) {
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { novel: true },
  });

  if (!chapter) {
    throw new NotFoundError("Chapter not found.");
  }

  if (!isAuthorizedChapterAccess(session, chapter.novel.authorId, chapter.status)) {
    throw new AuthorizationError("Unauthorized access to chapter.");
  }

  return chapter;
}

export async function getPublishedChapters(novelId: string) {
  return prisma.chapter.findMany({
    where: { novelId, status: ChapterStatus.PUBLISHED },
    orderBy: { chapterNumber: "asc" },
  });
}

export async function getCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
  });
}

export async function getTags() {
  return prisma.tag.findMany({
    orderBy: { name: "asc" },
  });
}

export async function getUserPublisherProfile(userId: string) {
  return prisma.publisherProfile.findUnique({ where: { userId } });
}

export async function updatePublisherProfile(session: AuthSession, updates: Partial<{ displayName: string; bio: string; avatarUrl: string | null }>) {
  const profile = await prisma.publisherProfile.findUnique({ where: { userId: session.userId } });
  if (!profile) throw new NotFoundError('Publisher profile not found.');
  if (session.role !== UserRole.ADMIN && profile.userId !== session.userId) throw new AuthorizationError('Unauthorized');

  return prisma.publisherProfile.update({ where: { userId: session.userId }, data: { ...updates, updatedAt: new Date() } });
}

export async function getPublisherNovels(userId: string) {
  return prisma.novel.findMany({
    where: { authorId: userId },
    include: { categories: { include: { category: true } }, tags: { include: { tag: true } } },
  });
}

export async function getReaderBookmarks(userId: string) {
  return prisma.bookmark.findMany({
    where: { userId },
    include: {
      novel: {
        include: {
          publisher: true,
          author: true,
          categories: { include: { category: true } },
          tags: { include: { tag: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function isBookmarked(userId: string, novelId: string) {
  return prisma.bookmark.findUnique({
    where: { userId_novelId: { userId, novelId } },
  });
}

export async function addBookmark(userId: string, novelId: string) {
  const novel = await prisma.novel.findFirst({ where: { id: novelId, status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC }, select: { id: true } });
  if (!novel) throw new NotFoundError("Novel not found.");
  return prisma.bookmark.create({ data: { userId, novelId } });
}

export async function removeBookmark(userId: string, novelId: string) {
  return prisma.bookmark.delete({ where: { userId_novelId: { userId, novelId } } });
}

export async function getReaderHistory(userId: string) {
  return prisma.readingHistory.findMany({
    where: { userId },
    include: {
      novel: {
        include: { publisher: true, author: true },
      },
      chapter: true,
    },
    orderBy: { lastReadAt: "desc" },
  });
}

export async function upsertReadingHistory(userId: string, novelId: string, chapterId: string | null, progress: number) {
  return prisma.readingHistory.upsert({
    where: { userId_novelId: { userId, novelId } },
    create: {
      userId,
      novelId,
      chapterId,
      progress,
      lastReadAt: new Date(),
    },
    update: {
      chapterId,
      progress,
      lastReadAt: new Date(),
    },
  });
}

export async function getContinueReading(userId: string, limit = 6) {
  return prisma.readingHistory.findMany({
    where: { userId, chapterId: { not: null } },
    include: {
      novel: {
        include: { publisher: true, author: true },
      },
      chapter: true,
    },
    orderBy: { lastReadAt: "desc" },
    take: limit,
  });
}

export async function getRecommendedNovels(userId: string, limit = 6) {
  const bookmarked = await prisma.bookmark.findMany({ where: { userId }, select: { novelId: true } });
  const excludeIds = bookmarked.map((bookmark) => bookmark.novelId);

  return prisma.novel.findMany({
    where: {
      status: NovelStatus.PUBLISHED,
      publicationStatus: PublicationStatus.PUBLIC,
      id: excludeIds.length > 0 ? { notIn: excludeIds } : undefined,
    },
    include: {
      publisher: true,
      author: true,
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
    orderBy: [{ averageRating: "desc" }, { views: "desc" }],
    take: limit,
  });
}

export async function getReaderStatistics(userId: string) {
  const [bookmarks, history, notifications, reviews, follows] = await Promise.all([
    prisma.bookmark.count({ where: { userId } }),
    prisma.readingHistory.count({ where: { userId } }),
    prisma.notification.count({ where: { userId } }),
    prisma.review.count({ where: { userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
  ]);

  return {
    bookmarks,
    history,
    notifications,
    reviews,
    follows,
  };
}

export async function getUserProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      publisherProfile: true,
    },
  });
}

export async function getAdminStats() {
  const [totalUsers, totalPublishers, totalNovels, publishedNovels, pendingNovels, totalViews, reviews, reports] = await Promise.all([
    prisma.user.count(),
    prisma.publisherProfile.count(),
    prisma.novel.count(),
    prisma.novel.count({ where: { status: NovelStatus.PUBLISHED } }),
    prisma.novel.count({ where: { status: NovelStatus.PENDING_REVIEW } }),
    prisma.novel.aggregate({ _sum: { views: true } }).then(r => r._sum.views ?? 0),
    prisma.review.count(),
    prisma.report.count(),
  ]);

  return { totalUsers, totalPublishers, totalNovels, publishedNovels, pendingNovels, totalViews, reviews, reports };
}

export async function listUsers(opts?: { query?: string; page?: number; pageSize?: number }) {
  const page = opts?.page ?? 1;
  const pageSize = opts?.pageSize ?? 50;
  const where = opts?.query ? { OR: [{ email: { contains: opts.query } }, { name: { contains: opts.query } }, { username: { contains: opts.query } }] } : undefined;
  const users = await prisma.user.findMany({ where, take: pageSize, skip: (page - 1) * pageSize });
  return users;
}

export async function changeUserRole(session: AuthSession, userId: string, role: any) {
  if (session.role !== UserRole.ADMIN) throw new AuthorizationError('Only admins can change roles');
  return prisma.user.update({ where: { id: userId }, data: { role } });
}

export async function listPublisherApplications() {
  return prisma.publisherApplication.findMany({ include: { user: true, publisherProfile: true } });
}

export type SearchOpts = {
  q?: string;
  categoryId?: string;
  minRating?: number;
  language?: string;
  publishedFrom?: Date;
  publishedTo?: Date;
  sort?: 'newest' | 'oldest' | 'most_viewed' | 'highest_rated' | 'alphabetical';
  page?: number;
  pageSize?: number;
};

export async function searchNovels(opts: SearchOpts = {}) {
  const page = Math.max(opts.page ?? 1, 1);
  const pageSize = Math.min(Math.max(opts.pageSize ?? 20, 1), 100);

  const where: any = {
    status: NovelStatus.PUBLISHED,
    publicationStatus: PublicationStatus.PUBLIC,
  };

  if (opts.q) {
    const q = opts.q;
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { author: { name: { contains: q, mode: 'insensitive' } } },
      { publisher: { displayName: { contains: q, mode: 'insensitive' } } },
      { categories: { some: { category: { name: { contains: q, mode: 'insensitive' } } } } },
      { tags: { some: { tag: { name: { contains: q, mode: 'insensitive' } } } } },
    ];
  }

  if (opts.categoryId) {
    where.categories = { some: { categoryId: opts.categoryId } };
  }

  if (typeof opts.minRating === 'number') {
    where.averageRating = { gte: opts.minRating };
  }

  if (opts.language) {
    where.language = opts.language;
  }

  if (opts.publishedFrom || opts.publishedTo) {
    where.publishedAt = {};
    if (opts.publishedFrom) where.publishedAt.gte = opts.publishedFrom;
    if (opts.publishedTo) where.publishedAt.lte = opts.publishedTo;
  }

  let orderBy: any = { publishedAt: 'desc' };
  switch (opts.sort) {
    case 'newest':
      orderBy = { publishedAt: 'desc' };
      break;
    case 'oldest':
      orderBy = { publishedAt: 'asc' };
      break;
    case 'most_viewed':
      orderBy = { views: 'desc' };
      break;
    case 'highest_rated':
      orderBy = { averageRating: 'desc' };
      break;
    case 'alphabetical':
      orderBy = { title: 'asc' };
      break;
  }

  const [total, results] = await Promise.all([
    prisma.novel.count({ where }),
    prisma.novel.findMany({
      where,
      include: { author: true, publisher: true, categories: { include: { category: true } }, tags: { include: { tag: true } } },
      orderBy,
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
  ]);

  return { total, results, page, pageSize };
}

export async function reviewPublisherApplication(session: AuthSession, applicationId: string, status: 'APPROVED' | 'REJECTED', reason?: string) {
  if (session.role !== UserRole.ADMIN) throw new AuthorizationError('Only admins can review applications');
  const app = await prisma.publisherApplication.findUnique({ where: { id: applicationId }, include: { user: true } });
  if (!app) throw new NotFoundError('Application not found');

  const updated = await prisma.publisherApplication.update({ where: { id: applicationId }, data: { status: status === 'APPROVED' ? PublisherApplicationStatus.APPROVED : PublisherApplicationStatus.REJECTED, reason, reviewedAt: new Date() } });

  if (status === 'APPROVED') {
    // assign role and create publisher profile if missing
    await prisma.user.update({ where: { id: app.userId }, data: { role: UserRole.PUBLISHER } });
    const existingProfile = await prisma.publisherProfile.findUnique({ where: { userId: app.userId } });
    if (!existingProfile) {
      await prisma.publisherProfile.create({ data: { userId: app.userId, displayName: app.displayName, bio: app.bio ?? undefined, website: app.website ?? undefined, coverImageUrl: app.profileImageUrl ?? undefined } });
    }
    await notificationService.create({ userId: app.userId, type: 'PUBLISHER_APPROVED', title: 'Application Approved', body: 'Your publisher application has been approved.', payload: { message: 'Your publisher application has been approved.', applicationId } });
  } else {
    // rejected -> notify
    await notificationService.create({ userId: app.userId, type: 'PUBLISHER_REJECTED', title: 'Application Rejected', body: reason ? `Your publisher application was rejected. Reason: ${reason}` : 'Your publisher application was rejected.', payload: { message: 'Your publisher application was rejected.', reason, applicationId } });
  }

  return updated;
}

export async function listNovelsForReview() {
  return prisma.novel.findMany({ where: { status: NovelStatus.PENDING_REVIEW }, include: { author: true, publisher: true } });
}

export async function updateNovelStatus(session: AuthSession, novelId: string, status: NovelStatus) {
  if (session.role !== UserRole.ADMIN) throw new AuthorizationError('Only admins can update novel status');
  return prisma.novel.update({ where: { id: novelId }, data: { status } });
}

export async function listReports() {
  return prisma.report.findMany({ include: { reporter: true, reportedUser: true, reportedNovel: true, reportedReview: true } });
}

export async function resolveReport(session: AuthSession, reportId: string, status: ReportStatus) {
  if (session.role !== UserRole.ADMIN) throw new AuthorizationError('Only admins can resolve reports');
  return prisma.report.update({ where: { id: reportId }, data: { status } });
}

export async function listReviews(opts?: { page?: number; pageSize?: number }) {
  const page = opts?.page ?? 1;
  const pageSize = opts?.pageSize ?? 50;
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      take: pageSize,
      skip: (page - 1) * pageSize,
      include: { user: true, novel: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.review.count(),
  ]);
  return { reviews, total, page, pageSize };
}

/**
 * Admin-only hard delete. Also removes the matching rating row and
 * recalculates the novel's average rating so aggregates stay correct.
 */
export async function deleteReview(session: AuthSession, reviewId: string) {
  if (session.role !== UserRole.ADMIN) throw new AuthorizationError('Only admins can delete reviews');

  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new NotFoundError('Review not found');

  await prisma.review.delete({ where: { id: reviewId } });
  await prisma.rating.deleteMany({ where: { userId: review.userId, novelId: review.novelId } });
  await recalcNovelRating(review.novelId);

  return { id: reviewId, novelId: review.novelId };
}

/**
 * Moderation: set a review's status to HIDDEN, REMOVED, or RESTORE (back to PUBLISHED).
 * When a review is removed/hidden its rating is also removed from the average.
 */
export async function moderateReview(
  session: AuthSession,
  reviewId: string,
  action: 'HIDE' | 'REMOVE' | 'RESTORE',
  reason: string
) {
  if (session.role !== UserRole.ADMIN) throw new AuthorizationError('Only admins can moderate reviews');

  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new NotFoundError('Review not found');

  let nextStatus: ReviewStatus;
  switch (action) {
    case 'HIDE':
      nextStatus = ReviewStatus.HIDDEN;
      break;
    case 'REMOVE':
      nextStatus = ReviewStatus.REMOVED;
      break;
    case 'RESTORE':
      nextStatus = ReviewStatus.PUBLISHED;
      break;
  }

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: { status: nextStatus, moderationReason: reason || null, updatedAt: new Date() },
  });

  // If the review is no longer published, remove its rating from the aggregate.
  if (nextStatus !== ReviewStatus.PUBLISHED) {
    await prisma.rating.deleteMany({ where: { userId: review.userId, novelId: review.novelId } });
  }
  await recalcNovelRating(review.novelId);

  return updated;
}

export async function getReaderProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return null;
  }

  const [bookmarksCount, historyCount, followsCount] = await Promise.all([
    prisma.bookmark.count({ where: { userId } }),
    prisma.readingHistory.count({ where: { userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
  ]);

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    bio: user.bio ?? null,
    bookmarksCount,
    historyCount,
    followsCount,
  };
}

export async function getNotificationsForUser(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUnreadNotificationCount(userId: string) {
  return prisma.notification.count({
    where: { userId, status: 'UNREAD' },
  });
}

export async function getNotificationPreference(userId: string) {
  const pref = await prisma.notificationPreference.findUnique({ where: { userId } });
  if (pref) return pref;
  return prisma.notificationPreference.create({
    data: { userId, channels: { inApp: true, email: false, push: false, sms: false } },
  });
}

export async function updateNotificationPreference(userId: string, channels: Record<string, boolean>) {
  return prisma.notificationPreference.upsert({
    where: { userId },
    create: { userId, channels },
    update: { channels },
  });
}

export async function createNotification(data: {
  userId: string;
  type: any;
  title?: string;
  body?: string;
  payload?: Record<string, any>;
  novelId?: string;
  channels?: string[];
}) {
  return notificationService.create({
    ...data,
    type: data.type,
    title: data.title ?? data.type.replace(/_/g, ' '),
    body: data.body ?? '',
  });
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { status: 'READ', updatedAt: new Date() },
  });
}

export async function markAllNotificationsAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, status: 'UNREAD' },
    data: { status: 'READ', updatedAt: new Date() },
  });
}

export async function deleteNotification(notificationId: string, userId: string) {
  return prisma.notification.deleteMany({
    where: { id: notificationId, userId },
  });
}

export async function broadcastNotification(data: {
  type: any;
  title: string;
  body: string;
  payload?: Record<string, any>;
  targetRoles?: ('ADMIN' | 'PUBLISHER' | 'READER')[];
  channels?: string[];
}) {
  return notificationService.broadcast(data);
}

// Convenience notification creators for common events
export async function notifyNewChapter(userId: string, novelId: string, chapterTitle: string, novelTitle: string) {
  return createNotification({
    userId,
    type: 'NEW_CHAPTER',
    title: 'New Chapter Published',
    body: `"${chapterTitle}" is now available in "${novelTitle}".`,
    payload: { novelId, chapterTitle, novelTitle },
    novelId,
  });
}

export async function notifyNovelStatus(userId: string, novelId: string, novelTitle: string, status: 'NOVEL_APPROVED' | 'NOVEL_REJECTED', reason?: string) {
  return createNotification({
    userId,
    type: status,
    title: status === 'NOVEL_APPROVED' ? 'Novel Approved' : 'Novel Rejected',
    body: status === 'NOVEL_APPROVED'
      ? `Your novel "${novelTitle}" has been approved and is now live.`
      : `Your novel "${novelTitle}" was rejected.${reason ? ` Reason: ${reason}` : ''}`,
    payload: { novelId, novelTitle, reason },
    novelId,
  });
}

export async function notifyReviewActivity(userId: string, novelId: string, reviewerName: string, novelTitle: string, reviewTitle?: string) {
  return createNotification({
    userId,
    type: 'REVIEW_ACTIVITY',
    title: 'New Review Activity',
    body: `${reviewerName} ${reviewTitle ? `reviewed "${reviewTitle}"` : `left a review`} on "${novelTitle}".`,
    payload: { novelId, reviewerName, novelTitle, reviewTitle },
    novelId,
  });
}

export async function notifySystemAnnouncement(userId: string, title: string, body: string, payload?: Record<string, any>) {
  return createNotification({
    userId,
    type: 'SYSTEM_ANNOUNCEMENT',
    title,
    body,
    payload,
    channels: ['IN_APP', 'EMAIL'],
  });
}

export async function getFollowedPublishers(userId: string) {
  return prisma.follow.findMany({
    where: { followerId: userId },
    include: {
      following: true,
    },
  });
}

export async function followPublisher(userId: string, publisherId: string) {
  return prisma.follow.create({ data: { followerId: userId, followingId: publisherId } });
}

export async function unfollowPublisher(userId: string, publisherId: string) {
  return prisma.follow.delete({ where: { followerId_followingId: { followerId: userId, followingId: publisherId } } });
}

export async function createReview(userId: string, novelId: string, data: { title?: string; comment: string; rating: number }) {
  return prisma.review.upsert({
    where: { userId_novelId: { userId, novelId } },
    create: {
      userId,
      novelId,
      title: data.title,
      comment: data.comment,
      rating: data.rating,
      status: ReviewStatus.PUBLISHED,
    },
    update: {
      title: data.title,
      comment: data.comment,
      rating: data.rating,
      updatedAt: new Date(),
    },
  });
}

export async function submitReview(session: AuthSession, novelId: string, data: { title?: string; comment: string; rating: number }) {
  if (!session) throw new AuthorizationError('Unauthorized');
  // Ensure novel exists and is published
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel || novel.status !== NovelStatus.PUBLISHED) throw new NotFoundError('Novel not found or not published');

  // Upsert review (a user has at most one review per novel via the unique constraint)
  const review = await prisma.review.upsert({
    where: { userId_novelId: { userId: session.userId, novelId } },
    create: {
      userId: session.userId,
      novelId,
      title: data.title,
      comment: data.comment,
      rating: data.rating,
      status: ReviewStatus.PUBLISHED,
    },
    update: {
      title: data.title,
      comment: data.comment,
      rating: data.rating,
      updatedAt: new Date(),
    },
  });

  // Upsert rating record (one rating per user per novel)
  await prisma.rating.upsert({
    where: { userId_novelId: { userId: session.userId, novelId } },
    create: { userId: session.userId, novelId, value: data.rating },
    update: { value: data.rating, updatedAt: new Date() },
  });

  // Recalculate aggregates
  await recalcNovelRating(novelId);

  return review;
}

/**
 * Rate a novel without writing a review.
 */
export async function rateNovelOnly(session: AuthSession, novelId: string, value: number) {
  if (!session) throw new AuthorizationError('Unauthorized');

  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel || novel.status !== NovelStatus.PUBLISHED) throw new NotFoundError('Novel not found or not published');

  // Ensure a standalone rating does not create a review.
  const rating = await prisma.rating.upsert({
    where: { userId_novelId: { userId: session.userId, novelId } },
    create: { userId: session.userId, novelId, value },
    update: { value, updatedAt: new Date() },
  });

  await recalcNovelRating(novelId);
  return rating;
}

/**
 * Edit only the fields the caller sends. Ownership is enforced by the caller
 * (API route) or by passing the correct session — a user may only edit their
 * own review.
 */
export async function updateUserReview(
  session: AuthSession,
  reviewId: string,
  data: Partial<{ title?: string; comment: string; rating: number }>
) {
  if (!session) throw new AuthorizationError('Unauthorized');

  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new NotFoundError('Review not found');
  if (review.userId !== session.userId) throw new AuthorizationError('You can only edit your own reviews');

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: {
      ...(data.title !== undefined ? { title: data.title || null } : {}),
      ...(data.comment !== undefined ? { comment: data.comment } : {}),
      ...(data.rating !== undefined ? { rating: data.rating } : {}),
      updatedAt: new Date(),
    },
  });

  // Keep the rating aggregate in sync in case the rating changed.
  if (data.rating !== undefined) {
    await prisma.rating.upsert({
      where: { userId_novelId: { userId: session.userId, novelId: review.novelId } },
      create: { userId: session.userId, novelId: review.novelId, value: data.rating },
      update: { value: data.rating, updatedAt: new Date() },
    });
    await recalcNovelRating(review.novelId);
  }

  return updated;
}

export async function getReviewById(reviewId: string) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { user: { select: { id: true, name: true, username: true } }, novel: { select: { id: true, title: true, slug: true } } },
  });
  if (!review) return null;
  return review;
}

/** Returns the logged-in user's review for a novel (or null). */
export async function getUserReviewForNovel(userId: string, novelId: string) {
  return prisma.review.findUnique({
    where: { userId_novelId: { userId, novelId } },
    include: { user: true },
  });
}

/**
 * Returns a user's own rating for a novel (or null) so the UI can pre-fill stars.
 */
export async function getUserRatingForNovel(userId: string, novelId: string) {
  return prisma.rating.findUnique({
    where: { userId_novelId: { userId, novelId } },
  });
}

export async function recalcNovelRating(novelId: string) {
  const agg = await prisma.rating.aggregate({
    where: { novelId },
    _avg: { value: true },
    _count: { value: true },
  });
  const avg = agg._avg.value ?? 0;
  const count = agg._count.value ?? 0;
  await prisma.novel.update({ where: { id: novelId }, data: { averageRating: Number(avg), } });
  return { averageRating: Number(avg), totalRatings: count };
}

export async function getNovelReviewStats(novelId: string) {
  const [totalReviews, ratingGroups, avg] = await Promise.all([
    prisma.review.count({ where: { novelId, status: ReviewStatus.PUBLISHED } }),
    prisma.rating.groupBy({
      by: ['value'],
      where: { novelId },
      _count: { value: true },
    }),
    prisma.novel.findUnique({ where: { id: novelId }, select: { averageRating: true } }),
  ]);

  const distribution: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  let totalRatings = 0;
  for (const group of ratingGroups) {
    distribution[group.value.toString()] = group._count.value;
    totalRatings += group._count.value;
  }

  return { totalReviews, totalRatings, distribution, averageRating: avg?.averageRating ?? 0 };
}

export async function listReviewsForNovel(novelId: string, opts?: { page?: number; pageSize?: number }) {
  const page = opts?.page ?? 1;
  const pageSize = opts?.pageSize ?? 10;
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { novelId, status: ReviewStatus.PUBLISHED },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.review.count({ where: { novelId, status: ReviewStatus.PUBLISHED } }),
  ]);
  return { reviews, total, page, pageSize };
}

export async function deleteUserReview(session: AuthSession, reviewId: string) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new NotFoundError('Review not found');
  if (session.role !== UserRole.ADMIN && review.userId !== session.userId) throw new AuthorizationError('Unauthorized');
  await prisma.review.delete({ where: { id: reviewId } });
  // remove rating
  await prisma.rating.deleteMany({ where: { userId: review.userId, novelId: review.novelId } });
  await recalcNovelRating(review.novelId);
  return true;
}

export async function getFollowedPublisherCount(userId: string) {
  return prisma.follow.count({ where: { followerId: userId } });
}

export async function verifyPublisherOwnership(session: AuthSession, novelId: string) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel) throw new NotFoundError("Novel not found.");
  if (session.role !== UserRole.ADMIN && novel.authorId !== session.userId) {
    throw new AuthorizationError("Unauthorized publisher access.");
  }
  return novel;
}

export async function incrementNovelViews(novelId: string) {
  return prisma.novel.update({
    where: { id: novelId },
    data: { views: { increment: 1 } },
  });
}

export async function createPayment(data: {
  userId: string;
  subscriptionId?: string;
  amountCents: number;
  currency: string;
  provider: string;
  providerPaymentId: string;
  status?: PaymentStatus;
}) {
  return prisma.payment.create({
    data: {
      userId: data.userId,
      subscriptionId: data.subscriptionId,
      amountCents: data.amountCents,
      currency: data.currency,
      provider: data.provider,
      providerPaymentId: data.providerPaymentId,
      status: data.status ?? PaymentStatus.PENDING,
    },
  });
}

export async function createPurchase(data: {
  userId: string;
  novelId: string;
  chapterId?: string;
  amountCents: number;
  currency: string;
  provider: string;
  status?: PurchaseStatus;
}) {
  return prisma.purchase.create({
    data: {
      userId: data.userId,
      novelId: data.novelId,
      chapterId: data.chapterId,
      amountCents: data.amountCents,
      currency: data.currency,
      provider: data.provider,
      status: data.status ?? PurchaseStatus.COMPLETED,
    },
  });
}

export async function createSubscription(data: {
  userId: string;
  plan: string;
  provider: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  status?: SubscriptionStatus;
}) {
  return prisma.subscription.create({
    data: {
      userId: data.userId,
      plan: data.plan,
      provider: data.provider,
      currentPeriodStart: data.currentPeriodStart,
      currentPeriodEnd: data.currentPeriodEnd,
      status: data.status ?? SubscriptionStatus.ACTIVE,
    },
  });
}
