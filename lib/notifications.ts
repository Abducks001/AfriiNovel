import { prisma } from "@/lib/prisma";
import { NotificationType } from "@prisma/client";
import type { Prisma } from "@prisma/client";

export type NotificationPayload = Record<string, unknown>;

export interface NotificationOptions {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  payload?: NotificationPayload;
  novelId?: string;
  channels?: string[];
}

export interface ChannelAdapter {
  name: string;
  send(notification: {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    payload: NotificationPayload;
  }): Promise<void>;
}

export class NotificationService {
  private adapters: ChannelAdapter[] = [];

  registerAdapter(adapter: ChannelAdapter) {
    this.adapters.push(adapter);
  }

  async create(options: NotificationOptions) {
    const { userId, type, title, body, payload = {}, novelId, channels } = options;

    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        body,
        payload: payload as Prisma.InputJsonValue,
        novelId,
        channels: channels ?? ['IN_APP'],
      },
    });

    const enabledChannels = channels ?? ['IN_APP'];
    const preferences = await prisma.notificationPreference.findUnique({
      where: { userId },
    });

    const prefChannels = preferences?.channels as Record<string, boolean> | null;

    const dispatchTasks = this.adapters.map(async (adapter) => {
      const channelKey = adapter.name.toLowerCase();
      if (enabledChannels.includes(adapter.name)) {
        if (prefChannels && !prefChannels[channelKey]) return;
        try {
          await adapter.send({ userId, type, title, body, payload });
        } catch (err) {
          console.error(`[NotificationService] ${adapter.name} adapter failed:`, err);
        }
      }
    });

    await Promise.allSettled(dispatchTasks);

    return notification;
  }

  async broadcast(options: Omit<NotificationOptions, "userId"> & {
    targetRoles?: ("ADMIN" | "PUBLISHER" | "READER")[];
    targetUserIds?: string[];
  }) {
    const { targetRoles, targetUserIds, ...rest } = options;

    let userIds: string[] = targetUserIds ?? [];

    if (userIds.length === 0 && targetRoles) {
      const users = await prisma.user.findMany({
        where: { role: { in: targetRoles } },
        select: { id: true },
      });
      userIds = users.map((u) => u.id);
    }

    await Promise.all(userIds.map((uid) => this.create({ ...rest, userId: uid })));

    return { count: userIds.length };
  }

  async markRead(notificationId: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { status: 'READ', updatedAt: new Date() },
    });
  }

  async markAllRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, status: 'UNREAD' },
      data: { status: 'READ', updatedAt: new Date() },
    });
  }

  async delete(notificationId: string, userId: string) {
    return prisma.notification.deleteMany({
      where: { id: notificationId, userId },
    });
  }

  async list(userId: string, opts?: { status?: string; type?: string; page?: number; pageSize?: number }) {
    const page = opts?.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts?.pageSize ?? 20;

    const where = { userId } as Record<string, unknown>;
    if (opts?.status && opts.status !== 'ALL') {
      where.status = opts.status;
    }
    if (opts?.type) {
      where.type = opts.type;
    }

    const [total, notifications] = await Promise.all([
      prisma.notification.count({ where }),
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return { notifications, total, page, pageSize };
  }
}

export const notificationService = new NotificationService();
