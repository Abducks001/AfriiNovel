"use client";

import React, { useState } from "react";
import StarRating from "./StarRating";

type ReviewFormProps = {
  novelId: string;
  existing?: any;
  isAdmin?: boolean;
  onSaved?: () => void;
};

export default function ReviewForm({ novelId, existing, isAdmin = false, onSaved }: ReviewFormProps) {
  const [title, setTitle] = useState(existing?.title ?? "");
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [rating, setRating] = useState<number>(existing?.rating ?? 0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const isEditing = Boolean(existing?.id);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (rating < 1) {
      setMessage({ type: "error", text: "Please select a star rating." });
      setLoading(false);
      return;
    }

    try {
      const method = isEditing ? "PATCH" : "POST";
      const url = isEditing ? `/api/reviews/${existing.id}` : `/api/novels/${novelId}/reviews`;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() || undefined, comment: comment.trim(), rating }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data?.error || "Failed to save review");

      setMessage({ type: "success", text: isEditing ? "Review updated." : "Review submitted." });
      onSaved?.();
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message ?? "Something went wrong." });
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!existing?.id) return;
    if (!confirm("Delete your review? This also removes your rating for this novel.")) return;

    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/reviews/${existing.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to delete review");

      setMessage({ type: "success", text: "Review deleted." });
      // Reset the form so the user can write a new review.
      setTitle("");
      setComment("");
      setRating(0);
      onSaved?.();
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message ?? "Something went wrong." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {isEditing ? "Your review" : "Write a review"}
        </label>
        <StarRating value={rating} onChange={setRating} />
      </div>

      <input
        placeholder="Title (optional)"
        value={title}
        maxLength={120}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
      />

      <textarea
        placeholder="Share your thoughts about this novel…"
        value={comment}
        minLength={10}
        maxLength={5000}
        rows={4}
        onChange={(e) => setComment(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
      />

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-amber-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Saving…" : isEditing ? "Update review" : "Submit review"}
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={remove}
            disabled={loading}
            className="rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-800 dark:hover:bg-red-950/50"
          >
            Delete
          </button>
        )}

        {isAdmin && isEditing && (
          <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Moderator edit
          </span>
        )}
      </div>

      {message && (
        <p className={`text-sm ${message.type === "error" ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}