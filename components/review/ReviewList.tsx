import React from 'react';

export default function ReviewList({ reviews }: { reviews: any[] }) {
  if (!reviews || reviews.length === 0) return <p className="text-sm">No reviews yet.</p>;
  return (
    <div className="space-y-4">
      {reviews.map(r => (
        <div key={r.id} className="border rounded p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">{r.title ?? 'Review'}</div>
              <div className="text-xs text-gray-500">by {r.user?.name ?? 'Anonymous'} • {new Date(r.createdAt).toLocaleDateString()}</div>
            </div>
            <div className="text-lg">{r.rating ? `${r.rating} ★` : ''}</div>
          </div>
          <div className="mt-2 text-sm">{r.comment}</div>
        </div>
      ))}
    </div>
  );
}
