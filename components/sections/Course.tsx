"use client";

import { useRef } from "react";
import type { CourseSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { CtaRow } from "@/components/ui/Buttons";
import { Shot } from "@/components/ui/Shot";
import { gsap, useScene } from "@/lib/scene";

const daysWord = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "день" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "дня" : "дней");

/**
 * Курс по шагам на вечернем фоне: каждый день курса — клетка, клетки заполняются золотом по скроллу,
 * в конце печать «Экзамен». Ниже фото, преподаватель и факты «почему у визажиста студии».
 * Бизнес-задача: объяснить цену 50 000 ₽ фактами (восемь дней, семь из них практика, преподаёт мастер студии).
 */
export function Course({ section }: { section: CourseSection }) {
  const root = useRef<HTMLElement>(null);
  const cells = section.steps.flatMap((s, si) => Array.from({ length: s.days }, (_, d) => ({ step: s, si, d })));
  const finals = section.steps.filter((s) => s.days === 0);

  useScene(root, (el) => {
    const fills = el.querySelectorAll<HTMLElement>("[data-day-fill]");
    gsap.fromTo(fills, { scaleY: 0 }, { scaleY: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: el.querySelector("[data-days]"), start: "top 75%", end: "top 30%", scrub: 0.6 } });
    const seal = el.querySelector<HTMLElement>("[data-seal]");
    if (seal) gsap.fromTo(seal, { scale: 0.6, rotate: -18, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, ease: "back.out(1.8)", duration: 0.9, scrollTrigger: { trigger: seal, start: "top 70%", once: true } });
  });

  return (
    <section ref={root} id={section.id} aria-labelledby={`${section.id}-title`} className="on-night scroll-mt-20 py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-10">
          <div className="md:col-span-8">
            <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em]">
              {section.title}
            </h2>
            <p className="mt-6 max-w-[46ch] text-lead text-on-night-2">{section.lead}</p>
          </div>
          <p className="font-display text-[clamp(3rem,7vw,6rem)] leading-none text-gold tabular-nums md:col-span-4 md:text-right">{formatPrice(section.price)}</p>
        </div>

        {/* дни курса */}
        <div data-days className="mt-14 flex flex-col gap-6 md:mt-20 md:flex-row md:items-stretch md:gap-3">
          <ol className="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-8 md:gap-3" aria-label="Дни курса">
            {cells.map((c, i) => (
              <li key={i} className="relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-[var(--radius-soft)] border border-gold/50 p-2.5 md:p-3">
                <span data-day-fill aria-hidden className={`absolute inset-0 origin-bottom ${c.si === 0 ? "bg-gold/35" : "bg-gold/20"}`} />
                <span className="relative font-display text-[clamp(1.5rem,2.6vw,2.5rem)] leading-none tabular-nums">{i + 1}</span>
                <span className="relative text-[0.75rem] leading-tight font-medium md:text-small">{c.step.title}</span>
              </li>
            ))}
          </ol>
          {finals.map((f) => (
            <div
              key={f.title}
              data-seal
              className="flex aspect-square w-32 shrink-0 flex-col items-center justify-center self-center rounded-full border border-gold text-center md:w-40"
            >
              <span className="font-display text-[1.5rem] leading-none text-gold md:text-[1.75rem]">{f.title}</span>
              <span className="mt-1 text-[0.75rem] text-on-night-2">{f.text}</span>
            </div>
          ))}
        </div>
        <p className="mt-6 text-small text-on-night-2">
          {section.steps
            .filter((s) => s.days > 0)
            .map((s) => `${s.title}: ${s.days} ${daysWord(s.days)}`)
            .join(" · ")}
        </p>

        {/* почему у визажиста студии */}
        <div className="mt-20 grid gap-12 md:mt-28 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[999px_999px_12px_12px] bg-night-2">
              <Shot photo={section.photo} sizes="(min-width: 768px) 38vw, 100vw" />
            </div>
            <p className="mt-4 text-small text-on-night-2">Ведёт {section.teacher}</p>
          </div>
          <div className="md:col-span-6 md:col-start-7 md:self-center">
            <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05]">{section.reasonsTitle}</h3>
            <ul className="mt-8">
              {section.reasons.map((r) => (
                <li key={r.title} className="border-t border-line py-5">
                  <p className="font-medium">{r.title}</p>
                  <p className="mt-1 text-on-night-2">{r.text}</p>
                </li>
              ))}
            </ul>
            {section.note ? <p className="mt-4 border-l border-gold pl-4 font-display text-[1.25rem] leading-[1.35]">{section.note}</p> : null}
            <CtaRow ctas={section.ctas} tone="night" className="mt-10" />
          </div>
        </div>
      </div>
    </section>
  );
}
