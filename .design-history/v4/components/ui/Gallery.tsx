"use client";

import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Photo } from "@/content/site";
import { Shot } from "./Shot";

/** Лента образов: свайп на мобиле, стрелки на десктопе. Нативный scroll-snap, без захвата скролла. */
export function Gallery({ photos, label }: { photos: Photo[]; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();

  function step(dir: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const w = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * w * 2, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className="relative">
      <ul
        ref={track}
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:scroll-px-10 lg:px-10"
        data-lenis-prevent-wheel
      >
        {photos.map((p, i) => (
          <li key={`${p.src}-${i}`} className="w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-[30vw] lg:w-[22rem]">
            <figure>
              <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-soft)] bg-tint">
                <Shot photo={p} sizes="(min-width: 1024px) 352px, (min-width: 768px) 30vw, 72vw" className="transition-transform duration-700 ease-soft hover:scale-[1.03]" />
              </div>
              {p.caption ? <figcaption className="mt-3 text-small text-ink-3">{p.caption}</figcaption> : null}
            </figure>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-6 hidden max-w-[1400px] justify-end gap-2 px-6 md:flex lg:px-10">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Предыдущие фото"
          className="inline-flex size-12 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink/50 active:scale-[0.98]"
        >
          <ArrowLeft aria-hidden className="size-5" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Следующие фото"
          className="inline-flex size-12 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink/50 active:scale-[0.98]"
        >
          <ArrowRight aria-hidden className="size-5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
