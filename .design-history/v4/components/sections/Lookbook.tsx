"use client";

import { useRef } from "react";
import type { LookbookSection } from "@/content/site";
import { Shot } from "@/components/ui/Shot";
import { gsap, useScene } from "@/lib/scene";

/** Ритм ленты: высота кадра и прижатие по вертикали чередуются, как развороты журнала. */
const RHYTHM = [
  "md:h-[64svh] md:w-[46svh] md:self-start",
  "md:h-[48svh] md:w-[34svh] md:self-end",
  "md:h-[72svh] md:w-[50svh] md:self-center",
  "md:h-[52svh] md:w-[38svh] md:self-start",
  "md:h-[60svh] md:w-[44svh] md:self-end",
];

/**
 * Лента образов на тёмном. Десктоп: секция закрепляется, вертикальный скролл двигает ленту вбок
 * (центральный «вау» страницы), тонкая золотая линия показывает прогресс.
 * Мобила и reduced-motion: обычная горизонтальная лента со свайпом.
 * Бизнес-задача: портфолио как доказательство качества для событийного спроса.
 */
export function Lookbook({ section }: { section: LookbookSection }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, (el, { desktop }) => {
    if (!desktop) return;
    const pin = el.querySelector<HTMLElement>("[data-pin]");
    const track = el.querySelector<HTMLElement>("[data-track]");
    const bar = el.querySelector<HTMLElement>("[data-progress]");
    if (!pin || !track) return;
    el.dataset.panning = "true";
    // пока лента едет от скролла страницы, колесо над ней должно крутить страницу (Lenis)
    track.removeAttribute("data-lenis-prevent-wheel");
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          if (bar) bar.style.transform = `scaleX(${st.progress})`;
        },
      },
    });
    return () => {
      delete el.dataset.panning;
      track.setAttribute("data-lenis-prevent-wheel", "");
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  });

  return (
    <section ref={root} id={section.id} aria-labelledby={`${section.id}-title`} className="on-night group/pan">
      <div data-pin className="relative md:flex md:h-[100svh] md:flex-col md:justify-center md:overflow-hidden">
        <div className="px-4 pt-4 sm:px-6 md:sr-only">
          <h2 id={`${section.id}-title`} className="font-display text-title font-normal tracking-[-0.02em]">
            {section.title}
          </h2>
          <p className="mt-4 max-w-[40ch] text-on-night-2">{section.text}</p>
        </div>

        <ul
          data-track
          aria-label="Образы, сделанные в студии"
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-16 sm:px-6 md:mt-0 md:h-[78svh] md:items-stretch md:gap-10 md:px-10 md:pb-0 md:group-data-[panning=true]/pan:snap-none md:group-data-[panning=true]/pan:overflow-visible md:group-data-[panning=true]/pan:will-change-transform"
          data-lenis-prevent-wheel
        >
          <li className="hidden w-[30rem] shrink-0 snap-start flex-col justify-end pr-6 md:flex" aria-hidden>
            <p className="font-display text-display font-normal tracking-[-0.03em]">{section.title}</p>
            <p className="mt-6 max-w-[34ch] text-lead text-on-night-2">{section.text}</p>
          </li>
          {section.photos.map((p, i) => (
            <li key={`${p.src}-${i}`} className={`w-[70vw] shrink-0 snap-start sm:w-[44vw] md:flex md:flex-col ${RHYTHM[i % RHYTHM.length]}`}>
              <figure className="flex h-full flex-col">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-soft)] bg-night-2 md:aspect-auto md:min-h-0 md:flex-1">
                  <Shot photo={p} sizes="(min-width: 768px) 36vh, 70vw" />
                </div>
                {p.caption ? <figcaption className="mt-3 text-small text-on-night-2">{p.caption}</figcaption> : null}
              </figure>
            </li>
          ))}
          <li aria-hidden className="hidden w-[10vw] shrink-0 md:block" />
        </ul>

        <div aria-hidden className="absolute inset-x-10 bottom-8 hidden h-px bg-line md:block">
          <div data-progress className="h-px origin-left scale-x-0 bg-gold" />
        </div>
      </div>
    </section>
  );
}
