import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { deleteReview, moderateReview } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { moderationActionSchema } from "@/lib/schemas";

/**
 * DELETE /api/admin/reviews/:id — hard-delete a review (admin only).
 */
export async function DELETE(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await deleteReview(session, params.id);
    await writeAudit(session.userId, "delete_review", "REVIEW", params.id, {
      novelId: (result as any)?.novelId ?? null,
    });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err?.name === "NotFoundError") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}

/**
 * PATCH /api/admin/reviews/:id — moderate a review (HIDE, REMOVE, or RESTORE).
 * Admin only. Body: { action: "HIDE" | "REMOVE" | "RESTORE", reason: string }
 */
export async function PATCH(req: Request, ctx: any) {
  const params = ctx?.params instanceof Promise ? await ctx.params : ctx?.params;
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = moderationActionSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message);
    return NextResponse.json({ error: messages[0] ?? "Invalid moderation action" }, { status: 400 });
  }

  const { action, reason } = parsed.data;

  try {
    const review = await moderateReview(session, params.id, action, reason);
    await writeAudit(session.userId, `${action.toLowerCase()}_review`, "REVIEW", params.id, {
      novelId: review.novelId,
      reason,
    });
    return NextResponse.json({ ok: true, review });
  } catch (err: any) {
    if (err?.name === "NotFoundError") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: err?.message ?? "Invalid" }, { status: 400 });
  }
}