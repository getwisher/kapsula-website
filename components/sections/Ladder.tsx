"use client";

import { useRef } from "react";
import type { LadderSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { CtaRow } from "@/components/ui/Buttons";
import { Shot } from "@/components/ui/Shot";
import { gsap, useScene } from "@/lib/scene";

const lessonsWord = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "урок" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "урока" : "уроков");

/**
 * Лестница курсов плетения: ступень выше — больше уроков. На десктопе уровни стоят ступенями
 * (высота подъёма = число уроков) и поднимаются на свои места по скроллу. Точки — уроки.
 * Бизнес-задача: показать, чем уровни отличаются, и увести к старшему (PRO MAX) без давления.
 */
export function Ladder({ section }: { section: LadderSection }) {
  const root = useRef<HTMLElement>(null);
  const max = Math.max(1, ...section.items.map((l) => l.lessons));
  const min = Math.min(max, ...section.items.map((l) => l.lessons));

  useScene(root, (el, { desktop }) => {
    if (!desktop) return;
    const steps = el.querySelectorAll<HTMLElement>("[data-step]");
    gsap.fromTo(steps, { yPercent: 18, opacity: 0.35 }, { yPercent: 0, opacity: 1, stagger: 0.15, ease: "none", scrollTrigger: { trigger: el.querySelector("[data-stairs]"), start: "top 85%", end: "top 35%", scrub: 0.6 } });
  });

  return (
    <section ref={root} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-20 py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:gap-10">
          <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em] md:col-span-6">
            {section.title}
          </h2>
          <div className="md:col-span-5 md:col-start-8 md:pt-4">
            <p className="text-lead text-ink-2">{section.lead}</p>
            <p className="mt-4 text-small text-ink-3">{section.includes}</p>
          </div>
        </div>

        <ol data-stairs className="mt-14 grid gap-10 md:mt-20 md:grid-cols-3 md:items-end md:gap-6">
          {section.items.map((l) => (
            <li key={l.name} data-step className="flex flex-col" style={{ ["--rise" as string]: `${((l.lessons - min) / max) * 14}rem` }}>
              <div className="md:mb-[var(--rise)]">
                {l.photo ? (
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-soft)] bg-tint">
                    <Shot photo={l.photo} sizes="(min-width: 768px) 30vw, 100vw" />
                  </div>
                ) : null}
                <div className="mt-5 border-t border-gold pt-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none">{l.name}</p>
                    <p className="font-display text-[1.75rem] leading-none tabular-nums">{formatPrice(l.price)}</p>
                  </div>
                  <p className="mt-3 flex items-center gap-3 text-small text-ink-2">
                    <span aria-hidden className="flex gap-1">
                      {Array.from({ length: max }, (_, i) => (
                        <span key={i} className={`size-2 rounded-full ${i < l.lessons ? "bg-gold" : "border border-line"}`} />
                      ))}
                    </span>
                    {l.lessons} {lessonsWord(l.lessons)}
                  </p>
                  <p className="mt-3 max-w-[36ch] text-ink-2">{l.adds}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
          <p className="text-small text-ink-3">{section.note}</p>
          <CtaRow ctas={section.ctas} />
        </div>
      </div>
    </section>
  );
}
