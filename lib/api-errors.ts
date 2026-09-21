import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { AuthorizationError, AuthenticationError, NotFoundError } from "@/lib/errors";

function publicError(error: unknown) {
  if (error instanceof AuthenticationError) return { status: 401, code: error.code, message: error.message };
  if (error instanceof AuthorizationError) return { status: 403, code: error.code, message: error.message };
  if (error instanceof NotFoundError) return { status: 404, code: error.code, message: error.message };
  if (error instanceof SyntaxError) return { status: 400, code: "INVALID_REQUEST", message: "The request could not be understood." };
  return { status: 500, code: "INTERNAL_ERROR", message: "Something went wrong. Please try again later." };
}

export function apiErrorResponse(error: unknown, context?: { operation?: string; requestId?: string }) {
  const requestId = context?.requestId ?? randomUUID();
  const safe = publicError(error);
  if (safe.status >= 500) {
    console.error("[api-error]", { requestId, operation: context?.operation ?? "unknown", name: error instanceof Error ? error.name : "unknown" });
  }
  return NextResponse.json({ error: { code: safe.code, message: safe.message, requestId } }, { status: safe.status, headers: { "x-request-id": requestId } });
}

export function apiSuccess<T>(data: T, requestId = randomUUID()) {
  return NextResponse.json(data, { headers: { "x-request-id": requestId } });
}