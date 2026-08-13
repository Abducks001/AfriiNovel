import React from 'react';

export default function RatingDistribution({ distribution, total }: { distribution: Record<string, number>; total: number }) {
  const keys = [5,4,3,2,1];
  return (
    <div>
      <h3 className="font-semibold">Rating distribution</h3>
      <div className="space-y-2 mt-2">
        {keys.map(k => {
          const count = distribution[k.toString()] ?? 0;
          const pct = total ? Math.round((count / total) * 100) : 0;
          return (
            <div key={k} className="flex items-center gap-2">
              <div className="w-8 text-sm">{k}★</div>
              <div className="flex-1 bg-gray-100 h-3 rounded overflow-hidden">
                <div style={{ width: `${pct}%` }} className="bg-yellow-400 h-3" />
              </div>
              <div className="w-12 text-right text-sm">{count}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
