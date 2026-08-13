import { prisma } from "@/lib/prisma";
import { isSuspended } from "@/lib/suspension";

export async function getCurrentUserId() {
  const envUserId = process.env.CURRENT_USER_ID;
  if (envUserId) return envUserId;

  const userEmail = process.env.CURRENT_USER_EMAIL ?? "reader@afriinovel.com";
  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    return user?.id ?? null;
  } catch (err) {
    // If the database is not available during build/prerender, gracefully return null.
    return null;
  }
}

export async function getCurrentSession() {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  // If user is suspended (and not an admin), treat as no session
  try {
    const suspended = await isSuspended(user.id);
    if (suspended && user.role !== 'ADMIN') return null;
  } catch (e) {
    // ignore suspension check failures
  }

  return { userId: user.id, role: user.role };
}
