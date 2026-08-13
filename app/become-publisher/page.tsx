"use client";
import React, { useState } from 'react';

export default function BecomePublisherPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: '', penName: '', displayName: '', bio: '', website: '', socialLinks: '', applicationReason: '' });
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const body = new FormData();
      body.append('fullName', form.fullName);
      body.append('penName', form.penName);
      body.append('displayName', form.displayName || form.penName || form.fullName);
      body.append('bio', form.bio);
      if (profileImage) body.append('profileImage', profileImage);
      body.append('website', form.website);
      body.append('socialLinks', form.socialLinks);
      body.append('applicationReason', form.applicationReason);

      const res = await fetch('/api/publisher/apply', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed');
      setMessage('Application submitted. We will notify you when reviewed.');
      setForm({ fullName: '', penName: '', displayName: '', bio: '', website: '', socialLinks: '', applicationReason: '' });
      setProfileImage(null);
    } catch (err: any) {
      setMessage(err?.message ?? 'Error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1 className="text-2xl font-semibold">Apply to become a publisher</h1>
      <form onSubmit={submit} className="mt-6 max-w-xl space-y-4">
        <div>
          <label className="block text-sm">Full name</label>
          <input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} className="w-full border p-2" />
        </div>
        <div>
          <label className="block text-sm">Pen name</label>
          <input value={form.penName} onChange={e => setForm({ ...form, penName: e.target.value })} className="w-full border p-2" />
        </div>
        <div>
          <label className="block text-sm">Display name (publisher)</label>
          <input value={form.displayName} onChange={e => setForm({ ...form, displayName: e.target.value })} className="w-full border p-2" />
        </div>
        <div>
          <label className="block text-sm">Biography</label>
          <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} className="w-full border p-2" />
        </div>
        <div>
          <label className="block text-sm">Profile image</label>
          <input type="file" accept="image/*" onChange={e => setProfileImage(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label className="block text-sm">Social links (JSON or comma-separated)</label>
          <input value={form.socialLinks} onChange={e => setForm({ ...form, socialLinks: e.target.value })} className="w-full border p-2" />
        </div>
        <div>
          <label className="block text-sm">Website (optional)</label>
          <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} className="w-full border p-2" />
        </div>
        <div>
          <label className="block text-sm">Why do you want to publish?</label>
          <textarea value={form.applicationReason} onChange={e => setForm({ ...form, applicationReason: e.target.value })} className="w-full border p-2" />
        </div>
        <div>
          <button className="rounded bg-blue-600 px-4 py-2 text-white" disabled={loading}>{loading ? 'Submitting...' : 'Submit application'}</button>
        </div>
        {message && <p className="text-sm mt-2">{message}</p>}
      </form>
    </main>
  );
}
