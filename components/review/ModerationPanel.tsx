"use client";

import React, { useState } from "react";

type ModerationPanelProps = {
  reviewId: string;
  currentStatus?: string;
};

export default function ModerationPanel({ reviewId, currentStatus = "PUBLISHED" }: ModerationPanelProps) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function moderate(action: "HIDE" | "REMOVE" | "RESTORE") {
    // RESTORE does not require a reason, but HIDE/REMOVE do.
    if (action !== "RESTORE" && reason.trim().length < 3) {
      setMessage({ type: "error", text: "Please provide a moderation reason (at least 3 characters)." });
      return;
    }

    if (!confirm(`Moderate this review? Action: ${action.toLowerCase()}`)) return;

    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason: action === "RESTORE" ? "" : reason.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Moderation failed");

      setMessage({ type: "success", text: `Review ${action.toLowerCase()}d.` });
      setReason("");
      // Reload so the list reflects status changes.
      window.location.reload();
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message ?? "Something went wrong." });
    } finally {
      setBusy(false);
    }
  }

  async function hardDelete() {
    if (!confirm("Permanently delete this review? This cannot be undone.")) return;

    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Delete failed");

      window.location.reload();
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message ?? "Something went wrong." });
    } finally {
      setBusy(false);
    }
  }

  const isPublished = currentStatus === "PUBLISHED";
  const isHidden = currentStatus === "HIDDEN";
  const isRemoved = currentStatus === "REMOVED";

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2">
        {isPublished && (
          <>
            <button
              onClick={() => moderate("HIDE")}
              disabled={busy}
              className="rounded-full border border-amber-300 px-3 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-60 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/40"
            >
              Hide
            </button>
            <button
              onClick={() => moderate("REMOVE")}
              disabled={busy}
              className="rounded-full border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/40"
            >
              Remove
            </button>
          </>
        )}
        {(isHidden || isRemoved) && (
          <button
            onClick={() => moderate("RESTORE")}
            disabled={busy}
            className="rounded-full border border-green-300 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-50 disabled:opacity-60 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-950/40"
          >
            Restore
          </button>
        )}
        <button
          onClick={hardDelete}
          disabled={busy}
          className="rounded-full border border-red-400 px-3 py-1 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-60 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-950/50"
        >
          Delete permanently
        </button>
      </div>

      {!isPublished && (
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Moderation reason…"
          maxLength={500}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        />
      )}
      {isPublished && (
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Moderation reason (required for hide/remove)…"
          maxLength={500}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        />
      )}

      {message && (
        <p className={`mt-2 text-xs ${message.type === "error" ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}