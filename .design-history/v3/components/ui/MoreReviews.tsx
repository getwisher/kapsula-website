"use client";

import { useState } from "react";
import type { Quote } from "@/content/site";
import { ReviewCard } from "./ReviewCard";

/** Остальные отзывы: на десктопе видны сразу, на мобиле раскрываются кнопкой. */
export function MoreReviews({ reviews }: { reviews: Quote[] }) {
  const [open, setOpen] = useState(false);
  if (reviews.length === 0) return null;
  return (
    <>
      {reviews.map((r, i) => (
        <li key={`${r.author}-${i}`} className={open ? "" : "max-md:hidden"}>
          <ReviewCard {...r} />
        </li>
      ))}
      {!open ? (
        <li className="md:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-12 items-center rounded-full border border-ink/20 px-6 font-medium transition-colors hover:border-ink/50 active:scale-[0.98]"
          >
            Показать ещё отзывы
          </button>
        </li>
      ) : null}
    </>
  );
}
