import { prisma } from "@/lib/prisma";

export async function writeAudit(adminId: string, action: string, targetType: string, targetId: string | null, details?: any) {
  return prisma.adminAudit.create({
    data: {
      adminId,
      action,
      targetType,
      targetId,
      details: details ?? {},
    },
  });
}
