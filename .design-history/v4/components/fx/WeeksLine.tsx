"use client";

import { useRef } from "react";
import { gsap, useScene } from "@/lib/scene";

/**
 * Шкала недель после укладки бровей: золотая линия дорастает до конца по скроллу,
 * отрезок «от–до» подсвечен, там подпись «время записаться снова». Без движения — линия сразу целиком.
 */
export function WeeksLine({ from, to }: { from: number; to: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const total = Math.max(to, 1);
  const weeks = Array.from({ length: total + 1 }, (_, i) => i);
  const left = (w: number) => `${(w / total) * 100}%`;

  useScene(ref, (el) => {
    const fill = el.querySelector<HTMLElement>("[data-fill]");
    const band = el.querySelector<HTMLElement>("[data-band]");
    if (fill) gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 40%", scrub: 0.6 } });
    if (band) gsap.fromTo(band, { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 55%", end: "top 40%", scrub: 0.6 } });
  });

  return (
    <div ref={ref} className="relative pt-10 pb-12" role="img" aria-label={`Укладка держит форму от ${from} до ${to} недель`}>
      <div data-band className="absolute top-6 bottom-8 rounded-[8px] bg-tint" style={{ left: left(from), right: `${100 - (to / total) * 100}%` }} />
      <p className="absolute top-0 right-0 text-right text-small font-medium text-ink">
        Время записаться снова
      </p>
      <div className="relative h-px bg-line">
        <div data-fill className="absolute inset-0 origin-left bg-gold" />
      </div>
      {weeks.map((w) => (
        <span key={w} className={`absolute top-10 ${w === 0 ? "" : w === total ? "-translate-x-full text-right" : "-translate-x-1/2"}`} style={{ left: left(w) }}>
          <span className={`block h-3 w-px ${w === 0 || w >= from ? "bg-gold" : "bg-line"} -translate-y-1.5 ${w === total ? "ml-auto" : w === 0 ? "" : "mx-auto"}`} />
          <span className="mt-2 block text-small whitespace-nowrap text-ink-3 tabular-nums">{w === 0 ? "Укладка" : w === from || w === total ? `${w} нед.` : ""}</span>
        </span>
      ))}
    </div>
  );
}
