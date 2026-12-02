"use client";

import { useRef } from "react";
import type { ChaptersSection } from "@/content/site";
import { CtaRow } from "@/components/ui/Buttons";
import { PriceRow } from "@/components/ui/PriceRow";
import { Shot } from "@/components/ui/Shot";
import { gsap, useScene } from "@/lib/scene";

/**
 * Свадебный день по порядку: «Заранее» → «Утро свадьбы» → «Для близких».
 * Слева метка главы и фото в арке (липкие на десктопе), справа h2, текст, цены и отзыв.
 * Золотая линия времени дорастает по скроллу и отмечает главу, до которой дочитали. Без движения — линия целиком.
 * Бизнес-задача: снять страх невесты (проба), закрыть логистику утра, допродать образы близким.
 */
export function Chapters({ section }: { section: ChaptersSection }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, (el) => {
    const fill = el.querySelector<HTMLElement>("[data-line-fill]");
    if (fill) gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 70%", scrub: 0.6 } });
    el.querySelectorAll<HTMLElement>("[data-dot]").forEach((dot) => {
      gsap.fromTo(dot, { scale: 0.4, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2)", scrollTrigger: { trigger: dot, start: "top 60%", once: true } });
    });
  });

  return (
    <section ref={root} id={section.id} aria-label={section.title} className="py-20 md:py-32">
      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* линия времени */}
        <div aria-hidden className="absolute top-0 bottom-0 left-4 w-px bg-line sm:left-6 md:left-[calc(41.666%+1.25rem)] lg:left-[calc(41.666%+1.5rem)]">
          <div data-line-fill className="h-full w-px origin-top bg-gold" />
        </div>

        <ol className="flex flex-col gap-20 md:gap-32">
          {section.items.map((c) => (
            <li key={c.id} id={c.id} className="relative grid scroll-mt-24 gap-8 pl-8 md:grid-cols-12 md:gap-10 md:pl-0">
              <span data-dot aria-hidden className="absolute top-2 left-0 size-2.5 -translate-x-[4.5px] rounded-full bg-gold md:left-[calc(41.666%+1.25rem)] lg:left-[calc(41.666%+1.5rem)]" />

              <div className="md:col-span-4">
                <div className="md:sticky md:top-28">
                  <p className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-none tracking-[-0.02em] text-ink-2">{c.kicker}</p>
                  {c.photo ? (
                    <div className="relative mt-6 aspect-[4/5] w-full max-w-[22rem] overflow-hidden rounded-[999px_999px_12px_12px] bg-tint">
                      <Shot photo={c.photo} sizes="(min-width: 768px) 28vw, 80vw" />
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="md:col-span-6 md:col-start-7">
                <h2 className="font-display text-title font-normal tracking-[-0.02em]">{c.title}</h2>
                <p className="mt-5 max-w-[46ch] text-lead text-ink-2">{c.text}</p>
                <ul className="mt-8">
                  {c.items.map((it, i) => (
                    <PriceRow key={`${it.name}-${i}`} {...it} />
                  ))}
                </ul>
                {c.quote ? (
                  <figure className="mt-10 border-l border-gold pl-5">
                    <blockquote className="font-display text-[1.25rem] leading-[1.35] md:text-[1.375rem]">«{c.quote.text}»</blockquote>
                    <figcaption className="mt-3 text-small text-ink-3">
                      {c.quote.author}, {c.quoteNote ? c.quoteNote.charAt(0).toLowerCase() + c.quoteNote.slice(1) : c.quote.date}
                    </figcaption>
                  </figure>
                ) : null}
                {c.ctas && c.ctas.length > 0 ? <CtaRow ctas={c.ctas} className="mt-10" /> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
