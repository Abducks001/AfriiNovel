"use client";
import React, { useState } from 'react';

export default function ReviewForm({ novelId, existing }: { novelId: string; existing?: any }) {
  const [title, setTitle] = useState(existing?.title ?? '');
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/novels/${novelId}/reviews`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, comment, rating }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed');
      setMessage('Review submitted');
    } catch (err: any) {
      setMessage(err?.message ?? 'Error');
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <input placeholder="Title (optional)" value={title} onChange={e => setTitle(e.target.value)} className="w-full border p-2" />
      <textarea placeholder="Write your review" value={comment} onChange={e => setComment(e.target.value)} className="w-full border p-2" />
      <div className="flex items-center gap-2">
        <label className="text-sm">Rating</label>
        <select value={rating} onChange={e => setRating(Number(e.target.value))} className="border p-1">
          {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} ★</option>)}
        </select>
        <button disabled={loading} className="ml-auto rounded bg-blue-600 px-3 py-1 text-white">{loading ? 'Saving...' : 'Save'}</button>
      </div>
      {message && <p className="text-sm">{message}</p>}
    </form>
  );
}
