import { PrismaClient, UserRole, NovelStatus, PublicationStatus, ChapterStatus, PublisherApplicationStatus, SubscriptionStatus, PaymentStatus, PurchaseStatus, NotificationType, NotificationStatus, ReportStatus, ReportTargetType } from "@prisma/client";

const prisma = new PrismaClient();

const main = async () => {
  await prisma.readingHistory.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.report.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.novelTag.deleteMany();
  await prisma.novelCategory.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.publisherApplication.deleteMany();
  await prisma.publisherProfile.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      email: "admin@afriinovel.com",
      passwordHash: "admin-password-hash",
      role: UserRole.ADMIN,
      name: "Admin User",
      username: "admin",
      bio: "Administrator for AfriiNovel",
      avatarUrl: null,
    },
  });

  const publisherUser = await prisma.user.create({
    data: {
      email: "publisher@afriinovel.com",
      passwordHash: "publisher-password-hash",
      role: UserRole.PUBLISHER,
      name: "Ari Publisher",
      username: "ari-publisher",
      bio: "Publishing quality fiction and serialized stories.",
      avatarUrl: null,
      publisherProfile: {
        create: {
          displayName: "Ari Publishing",
          bio: "A modern boutique publisher for serialized novels.",
          website: "https://publisher.example.com",
          coverImageUrl: null,
          socials: { twitter: "@ari_publishing" },
        },
      },
    },
  });

  const readerUser = await prisma.user.create({
    data: {
      email: "reader@afriinovel.com",
      passwordHash: "reader-password-hash",
      role: UserRole.READER,
      name: "Dana Reader",
      username: "dana-reader",
      bio: "Avid reader of modern fiction and fantasy.",
      avatarUrl: null,
    },
  });

  const categoryFantasy = await prisma.category.create({
    data: {
      name: "Fantasy",
      slug: "fantasy",
      description: "Stories with magic, world-building, and adventure.",
    },
  });

  const categoryDrama = await prisma.category.create({
    data: {
      name: "Drama",
      slug: "drama",
      description: "Character-driven novels with emotional stakes.",
    },
  });

  const tagEpic = await prisma.tag.create({
    data: {
      name: "Epic",
      slug: "epic",
    },
  });

  const tagRomance = await prisma.tag.create({
    data: {
      name: "Romance",
      slug: "romance",
    },
  });

  const novel = await prisma.novel.create({
    data: {
      title: "Moonlit Kingdom",
      slug: "moonlit-kingdom",
      description: "An epic fantasy novel following a young heir who uncovers a hidden realm and political intrigue.",
      authorId: publisherUser.id,
      publisherId: (await prisma.publisherProfile.findFirst({ where: { userId: publisherUser.id } }))!.id,
      coverImageUrl: null,
      language: "English",
      ageRating: "Teen",
      status: NovelStatus.PUBLISHED,
      publicationStatus: PublicationStatus.PUBLIC,
      views: 1200,
      averageRating: 4.8,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
      categories: {
        create: [{ categoryId: categoryFantasy.id }, { categoryId: categoryDrama.id }],
      },
      tags: {
        create: [{ tagId: tagEpic.id }, { tagId: tagRomance.id }],
      },
    },
  });

  const chapter1 = await prisma.chapter.create({
    data: {
      novelId: novel.id,
      title: "The First Moonrise",
      chapterNumber: 1,
      content: "The kingdom whispered as the first moon rose over the northern walls...",
      wordCount: 1542,
      status: ChapterStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 28),
    },
  });

  const chapter2 = await prisma.chapter.create({
    data: {
      novelId: novel.id,
      title: "Shadows on the Court",
      chapterNumber: 2,
      content: "In the marble throne room, the council waited while the prince spoke of the fallen envoy...",
      wordCount: 1837,
      status: ChapterStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
    },
  });

  await prisma.bookmark.create({
    data: {
      userId: readerUser.id,
      novelId: novel.id,
    },
  });

  await prisma.readingHistory.create({
    data: {
      userId: readerUser.id,
      novelId: novel.id,
      chapterId: chapter2.id,
      progress: 45,
      lastReadAt: new Date(),
    },
  });

  await prisma.rating.create({
    data: {
      userId: readerUser.id,
      novelId: novel.id,
      value: 5,
    },
  });

  await prisma.review.create({
    data: {
      userId: readerUser.id,
      novelId: novel.id,
      title: "Spellbinding world-building",
      comment: "The characters feel real and the stakes keep rising in every chapter.",
      rating: 5,
    },
  });

  await prisma.notification.create({
    data: {
      userId: publisherUser.id,
      type: NotificationType.REVIEW_ACTIVITY,
      title: 'New Review',
      body: 'Dana Reader reviewed "Moonlit Kingdom".',
      payload: { novelId: novel.id, reviewTitle: "Spellbinding world-building", reviewerName: "Dana Reader" },
      novelId: novel.id,
      status: NotificationStatus.UNREAD,
    },
  });

  await prisma.follow.create({
    data: {
      followerId: readerUser.id,
      followingId: publisherUser.id,
    },
  });

  await prisma.publisherApplication.create({
    data: {
      userId: readerUser.id,
      status: PublisherApplicationStatus.PENDING,
      displayName: "Dana Publishing",
      website: "https://danareads.example.com",
      bio: "Aspiring publisher focused on fantasy and character-driven drama.",
    },
  });

  await prisma.notificationPreference.create({
    data: {
      userId: publisherUser.id,
      channels: { inApp: true, email: true, push: false, sms: false },
    },
  });

  await prisma.notification.create({
    data: {
      userId: admin.id,
      type: NotificationType.SYSTEM_ANNOUNCEMENT,
      title: 'Welcome to AfriiNovel',
      body: 'The platform is now live. Review pending publisher applications in the admin panel.',
      payload: { action: 'welcome' },
      channels: ['IN_APP', 'EMAIL'],
    },
  });

  await prisma.subscription.create({
    data: {
      userId: readerUser.id,
      status: SubscriptionStatus.ACTIVE,
      plan: "Premium Reader",
      provider: "stripe",
      currentPeriodStart: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
      currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 16),
    },
  });

  await prisma.payment.create({
    data: {
      userId: readerUser.id,
      amountCents: 999,
      currency: "USD",
      provider: "stripe",
      providerPaymentId: "pay_dev_12345",
      status: PaymentStatus.SUCCEEDED,
    },
  });

  await prisma.purchase.create({
    data: {
      userId: readerUser.id,
      novelId: novel.id,
      chapterId: chapter1.id,
      amountCents: 299,
      currency: "USD",
      provider: "stripe",
      status: PurchaseStatus.COMPLETED,
    },
  });
};

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
