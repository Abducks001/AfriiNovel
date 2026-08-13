"use client";
import React, { useEffect, useState, useRef } from "react";

type Props = {
  novelId: string;
  chapterId?: string | null;
  initialTitle?: string;
  initialContent?: string;
  chapterNumber?: number;
};

export default function ChapterEditor({ novelId, chapterId = null, initialTitle = "", initialContent = "", chapterNumber }: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");
  const [saving, setSaving] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saving) return;
      navigator.sendBeacon(`/api/publisher/novels/${novelId}/chapters/auto-save`, JSON.stringify({ chapterId, title, content, chapterNumber }));
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [novelId, chapterId, title, content, chapterNumber, saving]);

  const autosave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/publisher/novels/${novelId}/chapters/auto-save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId, title, content, chapterNumber, status }),
      });
      await res.json();
    } catch (e) {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      autosave();
    }, 1500);
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, [title, content]);

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Chapter title" className="w-full rounded border p-2" />
        <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="rounded border p-2">
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Publish</option>
        </select>
      </div>

      <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={20} className="w-full rounded border p-3 font-serif leading-7" />

      <div className="mt-3 flex items-center justify-between">
        <div className="text-sm text-slate-500">{saving ? "Saving…" : "Saved"}</div>
        <div>
          <button
            onClick={async () => {
              setSaving(true);
              await autosave();
            }}
            className="rounded bg-blue-600 px-3 py-1 text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
