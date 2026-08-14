"use client";

import React, { useState } from "react";

type StarRatingProps = {
  value: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "text-sm",
  md: "text-xl",
  lg: "text-3xl",
};

export default function StarRating({ value, onChange, readOnly = false, size = "md" }: StarRatingProps) {
  const [hover, setHover] = useState(0);

  // When read-only we just render filled/empty stars.
  // When interactive, hovering highlights up to the hovered star.
  const active = readOnly ? value : (hover || value);

  return (
    <div
      className="inline-flex items-center gap-0.5"
      role={readOnly ? "img" : "radiogroup"}
      aria-label={readOnly ? `${value} out of 5 stars` : "Rate this novel"}
      aria-readonly={readOnly}
      onMouseLeave={() => !readOnly && setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= active;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            aria-checked={readOnly ? undefined : star === value}
            role={readOnly ? undefined : "radio"}
            onMouseEnter={() => !readOnly && setHover(star)}
            onFocus={() => !readOnly && setHover(star)}
            onBlur={() => !readOnly && setHover(0)}
            onClick={() => !readOnly && onChange?.(star)}
            className={`${sizeClasses[size]} ${
              readOnly ? "cursor-default" : "cursor-pointer transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            }`}
          >
            <span className={filled ? "text-amber-400" : "text-slate-300 dark:text-slate-600"} aria-hidden="true">
              ★
            </span>
          </button>
        );
      })}
    </div>
  );
}