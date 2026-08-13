import { prisma } from "@/lib/prisma";

export async function isSuspended(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isSuspended: true },
  });
  return user?.isSuspended ?? false;
}

export async function suspendUser(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { isSuspended: true },
  });
}

export async function activateUser(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { isSuspended: false },
  });
}
