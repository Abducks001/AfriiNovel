import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { isSuspended } from "@/lib/suspension";

const SESSION_COOKIE = "afriinovel_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const sessionSecret = process.env.SESSION_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "development-only-session-secret");

function encode(value: string) {
  return Buffer.from(value).toString("base64url");
}

function sign(payload: string) {
  if (!sessionSecret) throw new Error("SESSION_SECRET is required in production.");
  return createHmac("sha256", sessionSecret).update(payload).digest("base64url");
}

function createToken(userId: string) {
  const payload = `${userId}.${Date.now() + SESSION_TTL_SECONDS * 1000}`;
  return `${encode(payload)}.${sign(payload)}`;
}

export async function signInWithUser(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, createToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

function readToken(token: string | undefined) {
  if (!token || !sessionSecret) return null;
  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;
  const payload = Buffer.from(encodedPayload, "base64url").toString("utf8");
  const expected = sign(payload);
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  const [userId, expiresAt] = payload.split(".");
  return userId && Number(expiresAt) > Date.now() ? userId : null;
}

export async function signIn(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user?.passwordHash || !(await compare(password, user.passwordHash))) return null;
  await signInWithUser(user.id);
  return { userId: user.id, role: user.role };
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUserId() {
  try {
    return readToken((await cookies()).get(SESSION_COOKIE)?.value);
  } catch (err) {
    return null;
  }
}

export async function getCurrentSession() {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  try {
    const suspended = await isSuspended(user.id);
    if (suspended && user.role !== 'ADMIN') return null;
  } catch (e) {
    // ignore suspension check failures
  }

  return { userId: user.id, role: user.role };
}
