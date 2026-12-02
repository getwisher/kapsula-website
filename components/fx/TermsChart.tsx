"use client";

import { useRef } from "react";
import type { Term } from "@/content/site";
import { gsap, useScene } from "@/lib/scene";

const weeksWord = (n: number) =>
  n % 10 === 1 && n % 100 !== 11 ? "неделя" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "недели" : "недель";

/**
 * «Когда приходить снова»: по строке на услугу, шкала в неделях. Тонкая линия до начала срока,
 * плашка «от-до» — время записаться снова. По скроллу строки дорастают по очереди; без движения всё сразу на месте.
 * Сроки — слова студии из описаний услуг (content/site.ts → care.terms).
 */
export function TermsChart({ terms }: { terms: Term[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const max = Math.max(1, ...terms.map((t) => t.to));
  const pct = (w: number) => `${(w / max) * 100}%`;
  const ticks = Array.from({ length: max + 1 }, (_, i) => i);

  useScene(ref, (el) => {
    const rows = el.querySelectorAll<HTMLElement>("[data-grow]");
    gsap.fromTo(rows, { scaleX: 0 }, { scaleX: 1, ease: "expo.out", duration: 1.3, stagger: 0.12, scrollTrigger: { trigger: el, start: "top 80%", once: true } });
  });

  return (
    <div ref={ref}>
      <ul className="flex flex-col">
        {terms.map((t, i) => (
          <li key={`${t.label}-${i}`} className="grid gap-2 border-b border-line py-4 md:grid-cols-12 md:items-center md:gap-10 md:py-5">
            <span className="font-medium md:col-span-4">
              {t.label}
              <span className="sr-only">
                : держится {t.from}-{t.to} {weeksWord(t.to)}
              </span>
            </span>
            <span aria-hidden className="relative block h-9 md:col-span-8">
              <span data-grow className="absolute inset-0 block origin-left">
                <span className="absolute top-1/2 left-0 h-px bg-gold/60" style={{ width: pct(t.from) }} />
                <span
                  className="absolute top-1 bottom-1 flex items-center justify-end rounded-full bg-tint px-3 text-small font-medium whitespace-nowrap text-ink tabular-nums"
                  style={{ left: pct(t.from), width: pct(t.to - t.from), minWidth: "5.5rem" }}
                >
                  {t.from}-{t.to} нед.
                </span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div aria-hidden className="grid md:grid-cols-12 md:gap-10">
        <div className="relative mt-2 h-5 text-small text-ink-3 tabular-nums md:col-span-8 md:col-start-5">
          {ticks.map((w) => (
            <span key={w} className={`absolute ${w === 0 ? "" : w === max ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: pct(w) }}>
              {w === 0 ? "визит" : w}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
