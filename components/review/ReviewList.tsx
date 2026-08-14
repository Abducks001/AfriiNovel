"use client";

import React, { useState } from "react";
import StarRating from "./StarRating";

type ReviewListProps = {
  reviews: any[];
  currentUserId?: string | null;
  isAdmin?: boolean;
  onChanged?: () => void;
};

function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function ReviewList({ reviews, currentUserId = null, isAdmin = false, onChanged }: ReviewListProps) {
  // Expanded edit state per review.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingComment, setEditingComment] = useState("");
  const [editingRating, setEditingRating] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!reviews || reviews.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No reviews yet. Be the first to review this novel!</p>;
  }

  function startEdit(review: any) {
    setEditingId(review.id);
    setEditingTitle(review.title ?? "");
    setEditingComment(review.comment ?? "");
    setEditingRating(review.rating ?? 0);
    setError(null);
  }

  async function saveEdit(reviewId: string) {
    if (editingRating < 1) {
      setError("Please select a star rating.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editingTitle.trim() || undefined,
          comment: editingComment.trim(),
          rating: editingRating,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Failed to update review");

      setEditingId(null);
      onChanged?.();
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function removeReview(reviewId: string) {
    if (!confirm("Delete this review? This also removes the associated rating from the average.")) return;
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Failed to delete review");
      onChanged?.();
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong.");
    }
  }

  // Only admins are allowed to remove other users' reviews from the list UI.
  function canDelete(review: any) {
    return isAdmin || (currentUserId && review.userId === currentUserId);
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      {reviews.map((r) => {
        const isEditingThis = editingId === r.id;
        return (
          <div key={r.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800/80 dark:bg-slate-900/60">
            {isEditingThis ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">Edit review</span>
                  <StarRating value={editingRating} onChange={setEditingRating} />
                </div>
                <input
                  value={editingTitle}
                  maxLength={120}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  placeholder="Title (optional)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-amber-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <textarea
                  value={editingComment}
                  minLength={10}
                  maxLength={5000}
                  rows={4}
                  onChange={(e) => setEditingComment(e.target.value)}
                  placeholder="Review…"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-amber-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => saveEdit(r.id)}
                    disabled={saving}
                    className="rounded-full bg-amber-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
                  >
                    {saving ? "Saving…" : "Save"}
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    disabled={saving}
                    className="rounded-full border px-4 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{r.title ?? "Review"}</div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    by {r.user?.name ?? r.user?.username ?? "Anonymous"} • {formatDate(r.createdAt)}
                    {r.updatedAt && new Date(r.updatedAt).getTime() > new Date(r.createdAt).getTime() + 1000 && (
                      <span className="text-slate-400 dark:text-slate-500"> (edited)</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-end gap-1">
                    <StarRating value={r.rating ?? 0} readOnly size="sm" />
                    <span className="text-xs text-slate-400">{r.rating ?? 0}/5</span>
                  </div>
                </div>
              </div>
            )}

            {!isEditingThis && (
              <>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">{r.comment}</p>

                {r.status && r.status !== "PUBLISHED" && (
                  <p className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                    {r.status === "REMOVED" ? "Removed by moderator" : r.status === "HIDDEN" ? "Hidden" : r.status}
                    {r.moderationReason ? ` — ${r.moderationReason}` : ""}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-2">
                  {(currentUserId === r.userId || isAdmin) && (
                    <button
                      onClick={() => startEdit(r)}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Edit
                    </button>
                  )}
                  {canDelete(r) && (
                    <button
                      onClick={() => removeReview(r.id)}
                      className="rounded-full border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40"
                    >
                      {isAdmin && currentUserId !== r.userId ? "Remove" : "Delete"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}