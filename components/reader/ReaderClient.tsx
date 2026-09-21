"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Novel = { id: string; title: string; slug: string };
type Chapter = { id: string; title: string; chapterNumber: number; content: string; createdAt: string };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export default function ReaderClient({ novel, chapter, chapters, previous, next }: { novel: Novel; chapter: Chapter; chapters: Array<{ id: string; title: string; chapterNumber: number }>; previous: any; next: any; }) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [fontSize, setFontSize] = useState<number>(() => Number(localStorage.getItem("reader:fontSize")) || 18);
  const [lineHeight, setLineHeight] = useState<number>(() => Number(localStorage.getItem("reader:lineHeight")) || 1.8);
  const [maxWidth, setMaxWidth] = useState<string>(() => localStorage.getItem("reader:maxWidth") || "prose-lg");
  const [theme, setTheme] = useState<string>(() => localStorage.getItem("reader:theme") || "light");
  const [bookmarked, setBookmarked] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem("reader:fontSize", String(fontSize));
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("reader:lineHeight", String(lineHeight));
  }, [lineHeight]);

  useEffect(() => {
    localStorage.setItem("reader:maxWidth", String(maxWidth));
  }, [maxWidth]);

  useEffect(() => {
    localStorage.setItem("reader:theme", theme);
    if (theme === "dark") document.documentElement.classList.add("reader-dark");
    else document.documentElement.classList.remove("reader-dark");
  }, [theme]);

  useEffect(() => {
    const payload = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin" as const,
    };
    void fetch("/api/analytics/event", {
      ...payload,
      body: JSON.stringify({ type: "NOVEL_VIEW", novelId: novel.id }),
    });
    void fetch("/api/analytics/event", {
      ...payload,
      body: JSON.stringify({ type: "CHAPTER_VIEW", novelId: novel.id, chapterId: chapter.id }),
    });
  }, [novel.id, chapter.id]);

  // Save scroll progress periodically
  const saveProgress = useCallback(async () => {
    if (!contentRef.current) return;
    const el = contentRef.current;
    const total = el.scrollHeight - el.clientHeight;
    const pos = Math.max(0, el.scrollTop);
    const pct = total > 0 ? Math.round((pos / total) * 100) : 0;

    setSaving(true);
    try {
      await fetch("/api/reading/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ novelId: novel.id, chapterId: chapter.id, progress: pct }),
        credentials: "same-origin",
      });
    } catch (e) {
      // ignore network errors for now
    } finally {
      setSaving(false);
    }
  }, [novel.id, chapter.id]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    let timeout: any;
    const onScroll = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => saveProgress(), 1000);
    };

    el.addEventListener("scroll", onScroll);
    window.addEventListener("beforeunload", saveProgress);

    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("beforeunload", saveProgress);
      clearTimeout(timeout);
    };
  }, [saveProgress]);

  // keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      if (e.key === "ArrowLeft" && previous) window.location.href = `/read/${previous.slug}/${previous.chapterNumber}`;
      if (e.key === "ArrowRight" && next) window.location.href = `/read/${next.slug}/${next.chapterNumber}`;
      if (e.key === "+") setFontSize((s) => Math.min(28, s + 1));
      if (e.key === "-") setFontSize((s) => Math.max(12, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previous, next]);

  const toggleBookmark = async () => {
    try {
      const res = await fetch("/api/bookmarks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ novelId: novel.id }) });
      if (res.ok) {
        const data = await res.json();
        setBookmarked(!!data.bookmarked);
      }
    } catch (e) {}
  };

  return (
    <div className="reader-root min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 w-full border-b bg-white/80 backdrop-blur dark:bg-black/80">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <div>
            <Link href={`/novels/${novel.slug}`} className="text-sm font-semibold">← Return to novel</Link>
            <div className="text-xs text-slate-500">{novel.title}</div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleBookmark} className="rounded px-3 py-2 text-sm">{bookmarked ? "Unbookmark" : "Bookmark"}</button>
            <div className="flex items-center gap-2">
              <label className="text-xs">Font</label>
              <input type="range" min={12} max={28} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs">Line</label>
              <input type="range" min={1} max={2.5} step={0.1} value={lineHeight} onChange={(e) => setLineHeight(Number(e.target.value))} />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs">Width</label>
              <select value={maxWidth} onChange={(e) => setMaxWidth(e.target.value)} className="text-sm">
                <option value="prose">Default</option>
                <option value="prose-lg">Wide</option>
                <option value="prose-sm">Narrow</option>
              </select>
            </div>
            <button onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))} className="rounded px-3 py-2 text-sm">{theme === "light" ? "Dark" : "Light"}</button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <article className="reader-article bg-white p-6 rounded-lg shadow dark:bg-slate-900">
              <h2 className="text-lg font-semibold">{chapter.title}</h2>
              <div className="text-sm text-slate-500">Chapter {chapter.chapterNumber}</div>

              <div ref={contentRef} className="mt-6 overflow-auto" style={{ height: '70vh', fontSize: `${fontSize}px`, lineHeight: lineHeight }}>
                <div className="prose max-w-none whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: escapeHtml(chapter.content) }} />
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {previous ? <Link href={`/read/${previous.slug}/${previous.chapterNumber}`} className="rounded px-3 py-2 text-sm">← Previous</Link> : <span className="text-sm text-slate-400">No previous</span>}
                </div>
                <div className="flex items-center gap-2">
                  {next ? <Link href={`/read/${next.slug}/${next.chapterNumber}`} className="rounded px-3 py-2 text-sm">Next →</Link> : <span className="text-sm text-slate-400">End</span>}
                </div>
              </div>
            </article>

            <aside className="hidden md:block">
              <div className="rounded-lg border p-4 bg-white dark:bg-slate-900">
                <h3 className="text-sm font-semibold">Table of contents</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  {chapters.map((c) => (
                    <li key={c.id}>
                      <Link href={`/read/${novel.slug}/${c.chapterNumber}`} className={`block rounded px-3 py-2 ${c.chapterNumber === chapter.chapterNumber ? 'bg-slate-100 dark:bg-slate-800 font-semibold' : ''}`}>{c.chapterNumber}. {c.title}</Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <Link href={`/novels/${novel.slug}`} className="text-sm">Return to novel</Link>
                </div>
                <div className="mt-4 text-xs text-slate-500">{saving ? 'Saving…' : 'Progress saved'}</div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
