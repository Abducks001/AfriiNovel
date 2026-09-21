import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";

export type OtpTarget = "email" | "phone";

const OTP_TTL_SECONDS = 10 * 60;
const OTP_COOKIE = "afriinovel_otp";
const sessionSecret = process.env.SESSION_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "development-only-session-secret");

function sign(value: string) {
  if (!sessionSecret) throw new Error("SESSION_SECRET is required in production.");
  return createHmac("sha256", sessionSecret).update(value).digest("base64url");
}

function encode(value: string) {
  return Buffer.from(value).toString("base64url");
}

function decode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function normalizeIdentifier(identifier: string): { target: OtpTarget; value: string } | null {
  const trimmed = identifier.trim();
  if (trimmed.includes("@")) {
    const value = trimmed.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? { target: "email", value } : null;
  }
  const value = trimmed.replace(/[\s()-]/g, "");
  return /^\+?[1-9]\d{7,14}$/.test(value) ? { target: "phone", value } : null;
}

export function createOtpChallenge(target: OtpTarget, value: string, intent: "signin" | "signup", name?: string) {
  const code = randomInt(100000, 1000000).toString();
  const payload = JSON.stringify({ target, value, intent, name: name?.trim() || null, codeHash: createHash("sha256").update(code).digest("hex"), expiresAt: Date.now() + OTP_TTL_SECONDS * 1000 });
  const encoded = encode(payload);
  return { code, token: `${encoded}.${sign(encoded)}` };
}

export function readOtpChallenge(token: string | undefined) {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try {
    const challenge = JSON.parse(decode(encoded)) as { target: OtpTarget; value: string; intent: "signin" | "signup"; name: string | null; codeHash: string; expiresAt: number };
    return challenge.expiresAt > Date.now() ? challenge : null;
  } catch {
    return null;
  }
}

export function isOtpValid(challenge: ReturnType<typeof readOtpChallenge>, code: string) {
  if (!challenge || !/^\d{6}$/.test(code)) return false;
  return createHash("sha256").update(code).digest("hex") === challenge.codeHash;
}

export const otpCookieName = OTP_COOKIE;
export const otpTtlSeconds = OTP_TTL_SECONDS;

export async function deliverOtp(target: OtpTarget, value: string, code: string) {
  const message = `Your AfriiNovel verification code is ${code}. It expires in 10 minutes.`;
  if (target === "email" && process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) {
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL, to: [value], subject: "Your AfriiNovel verification code", text: message }) });
    if (!response.ok) throw new Error("Unable to send the verification email.");
    return;
  }
  if (target === "phone" && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER) {
    const body = new URLSearchParams({ To: value, From: process.env.TWILIO_FROM_NUMBER, Body: message });
    const credentials = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, { method: "POST", headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/x-www-form-urlencoded" }, body });
    if (!response.ok) throw new Error("Unable to send the verification text message.");
    return;
  }
  if (process.env.NODE_ENV !== "production") console.info(`[AfriiNovel OTP] ${value}: ${code}`);
  else throw new Error("OTP delivery is not configured. Set the email or SMS provider environment variables.");
}