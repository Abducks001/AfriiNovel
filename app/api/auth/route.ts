import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { hash } from "bcryptjs";
import { signIn, signOut } from "@/lib/auth";
import { rateLimiter } from "@/lib/rateLimiter";
import { apiErrorResponse, apiSuccess } from "@/lib/api-errors";
import { createOtpChallenge, deliverOtp, isOtpValid, normalizeIdentifier, otpCookieName, otpTtlSeconds, readOtpChallenge } from "@/lib/otp";

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const otpSchema = z.object({
  action: z.enum(["send-otp", "verify-otp"]),
  intent: z.enum(["signin", "signup"]).optional(),
  identifier: z.string().optional(),
  code: z.string().optional(),
  name: z.string().max(100).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request payload." }, { status: 400 }); }
  const result = signInSchema.safeParse(body);

  const otpResult = otpSchema.safeParse(body);
  if (otpResult.success) {
    const { prisma } = await import("@/lib/prisma");
    if (otpResult.data.action === "send-otp") {
      const normalized = normalizeIdentifier(otpResult.data.identifier ?? "");
      const intent = otpResult.data.intent ?? "signin";
      if (!normalized) return NextResponse.json({ error: "Enter a valid email address or phone number." }, { status: 400 });
      if (!rateLimiter.allow(`auth:otp:${normalized.value}`, 3, 15 * 60_000)) return NextResponse.json({ error: "Too many code requests. Try again later." }, { status: 429 });
      if (intent === "signin") {
        const user = normalized.target === "email"
          ? await prisma.user.findUnique({ where: { email: normalized.value } })
          : await prisma.user.findFirst({ where: { username: normalized.value } });
        if (!user) return NextResponse.json({ error: "No account was found for that email or phone number." }, { status: 404 });
      }
      const challenge = createOtpChallenge(normalized.target, normalized.value, intent, otpResult.data.name);
      try {
        await deliverOtp(normalized.target, normalized.value, challenge.code);
      } catch (error) {
        console.error("OTP delivery failed", error);
        return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to send the verification code." }, { status: 502 });
      }
      (await cookies()).set(otpCookieName, challenge.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: otpTtlSeconds });
      return apiSuccess({ ok: true, message: "Verification code sent.", destination: normalized.value });
    }

    const challenge = readOtpChallenge((await cookies()).get(otpCookieName)?.value);
    if (!challenge || !isOtpValid(challenge, otpResult.data.code ?? "")) return NextResponse.json({ error: "The verification code is invalid or expired." }, { status: 400 });
    const cookieStore = await cookies();
    cookieStore.delete(otpCookieName);
    if (challenge.intent === "signin") {
      const user = challenge.target === "email"
        ? await prisma.user.findUnique({ where: { email: challenge.value } })
        : await prisma.user.findFirst({ where: { username: challenge.value } });
      if (!user) return NextResponse.json({ error: "Account no longer exists." }, { status: 404 });
      const { signInWithUser } = await import("@/lib/auth");
      await signInWithUser(user.id);
      return apiSuccess({ ok: true, role: user.role });
    }

    const email = challenge.target === "email" ? challenge.value : `${challenge.value.replace("+", "")}@phone.afriinovel.local`;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "An account already exists for that email or phone number. Sign in instead." }, { status: 409 });
    const user = await prisma.user.create({ data: { email, username: challenge.target === "phone" ? challenge.value : undefined, name: challenge.name, passwordHash: await hash(`${email}:${Date.now()}`, 10) } });
    const { signInWithUser } = await import("@/lib/auth");
    await signInWithUser(user.id);
    return apiSuccess({ ok: true, role: user.role });
  }

  if (!result.success) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!rateLimiter.allow(`auth:signin:${result.data.email.toLowerCase()}`, 5, 15 * 60_000)) {
    return NextResponse.json({ error: "Too many sign-in attempts." }, { status: 429 });
  }
  const session = await signIn(result.data.email, result.data.password);
  if (!session) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });

  return apiSuccess({ ok: true, role: session.role });
}

export async function DELETE() {
  await signOut();
  return apiSuccess({ ok: true });
}
