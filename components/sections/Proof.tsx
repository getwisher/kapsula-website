"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { ArrowDownRight, ChevronsLeftRight } from "lucide-react";
import { sections, type ProofSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { refreshScenes } from "@/lib/scene";
import { BookButton } from "@/components/ui/Buttons";
import { PriceTabLink } from "@/components/ui/PriceTabLink";
import { Shot } from "@/components/ui/Shot";

/**
 * Глава «Хочу обновиться»: слайдер до/после. Два кадра одного размера лежат друг на друге,
 * «после» открывается шторкой. Тянуть мышью или пальцем, с клавиатуры — стрелки.
 * Бизнес-задача: доказать результат для повторяемых услуг (брови, ресницы, цвет) и довести до записи.
 */
export function Proof({ section }: { section: ProofSection }) {
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const hinted = useRef(false);
  const reduce = useReducedMotion();
  const inView = useInView(frame, { once: true, amount: 0.6 });
  const uid = useId();
  const priceId = sections.find((s) => s.type === "price" && !s.hidden)?.id;
  const cases = section.cases;
  const c = cases[Math.min(active, cases.length - 1)];
  const ratio = aspectNumber(c?.aspect);

  // подсказка при первом появлении: шторка сама чуть съезжает и возвращается
  useEffect(() => {
    if (!inView || reduce || hinted.current) return;
    hinted.current = true;
    const a = animate(50, 30, {
      duration: 0.7,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: setPos,
      onComplete: () => void animate(30, 50, { duration: 0.8, ease: [0.16, 1, 0.3, 1], onUpdate: setPos }),
    });
    return () => a.stop();
  }, [inView, reduce]);

  // высота кадра меняется между парами: сцены ниже пересчитывают позиции
  useEffect(() => {
    refreshScenes();
  }, [active]);

  function fromPointer(e: PointerEvent<HTMLDivElement>) {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  }

  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const n = cases.length;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (active + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (active - 1 + n) % n;
    if (next === null) return;
    e.preventDefault();
    select(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  }

  function select(i: number) {
    setActive(i);
    setPos(50);
  }

  if (!c) return null;

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto grid grid-cols-1 max-w-[1440px] gap-10 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        {/* Заголовок и выбор пары */}
        <div className="md:col-span-5 md:col-start-8 md:row-start-1 md:self-center">
          {section.kicker ? (
            <p className="flex items-center gap-3 font-display text-[1.375rem] leading-none text-ink-2">
              <span aria-hidden className="gold-rule w-8" />
              {section.kicker}
            </p>
          ) : null}
          <h2 id={`${section.id}-title`} className="mt-5 font-display text-title font-normal tracking-[-0.02em]">
            {section.title}
          </h2>
          <p className="mt-6 max-w-[36ch] text-lead text-ink-2">{section.text}</p>

          <div
            role="tablist"
            aria-label="Что сравнить"
            onKeyDown={onTabKey}
            className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 md:mx-0 md:mt-12 md:flex-col md:gap-0 md:overflow-visible md:px-0"
          >
            {cases.map((it, i) => {
              const on = i === active;
              return (
                <button
                  key={`${it.title}-${i}`}
                  id={`${uid}-tab-${i}`}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(i)}
                  className={`group flex min-h-11 shrink-0 items-center justify-between gap-6 rounded-full border px-5 whitespace-nowrap transition-colors duration-300 md:rounded-none md:border-0 md:border-b md:border-line md:px-0 md:py-4 md:text-left ${
                    on ? "border-accent bg-accent text-on-accent md:bg-transparent md:text-ink" : "border-line text-ink-2 hover:text-ink"
                  }`}
                >
                  <span className={`md:font-display md:text-[2rem] md:leading-none ${on ? "" : "md:font-light"}`}>{it.title}</span>
                  <span className={`hidden h-px bg-gold transition-[width] duration-500 ease-expo md:block ${on ? "w-12" : "w-0"}`} aria-hidden />
                </button>
              );
            })}
          </div>

          <div className="mt-8 hidden md:block">
            <ServiceLine c={c} priceId={priceId} />
            <BookButton className="mt-8" />
          </div>
        </div>

        {/* Слайдер */}
        <div className="md:col-span-7 md:col-start-1 md:row-start-1" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`}>
          <div
            ref={frame}
            className="relative mx-auto cursor-ew-resize touch-pan-y overflow-hidden [&_img]:pointer-events-none rounded-[var(--radius-soft)] bg-tint select-none"
            style={{ aspectRatio: c.aspect, width: `min(100%, 40rem, calc(76svh * ${ratio}))` }}
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              fromPointer(e);
            }}
            onPointerMove={(e) => {
              if (dragging.current) fromPointer(e);
            }}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            <Shot key={`b-${c.before.src}`} photo={c.before} sizes="(min-width: 768px) 640px, 100vw" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
              <Shot key={`a-${c.after.src}`} photo={c.after} sizes="(min-width: 768px) 640px, 100vw" />
            </div>

            <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[rgb(var(--scrim)/0.55)] px-3 py-1 text-small font-medium text-on-photo backdrop-blur-sm">До</span>
            <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-[rgb(var(--scrim)/0.55)] px-3 py-1 text-small font-medium text-on-photo backdrop-blur-sm">После</span>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(pos)}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label={`${c.title}: сравнить до и после`}
              aria-valuetext={`Открыто «после»: ${Math.round(100 - pos)}%`}
              className="peer sr-only"
            />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-on-photo" style={{ left: `${pos}%` }}>
              <span className="absolute top-1/2 left-1/2 inline-flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-on-photo/60 bg-[rgb(var(--scrim)/0.45)] text-on-photo backdrop-blur-md">
                <ChevronsLeftRight className="size-5" strokeWidth={1.5} />
              </span>
            </div>
            <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[var(--radius-soft)] peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-on-photo" />
          </div>

          <div className="mt-6 md:hidden">
            <ServiceLine c={c} priceId={priceId} />
            <BookButton className="mt-6 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** "4/5" → 0.8; при ошибке в данных — 4/5. */
function aspectNumber(a?: string): number {
  const [w, h] = (a ?? "").split("/").map(Number);
  return w > 0 && h > 0 ? w / h : 0.8;
}

function ServiceLine({ c, priceId }: { c: ProofSection["cases"][number]; priceId?: string }) {
  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-medium">{c.service}</span>
        <span className="font-display text-[1.15em] font-medium whitespace-nowrap tabular-nums">{formatPrice(c.price, c.from)}</span>
      </p>
      {priceId ? (
        <PriceTabLink
          href={`#${priceId}`}
          tab={c.priceTab}
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
        >
          Смотреть цены
          <ArrowDownRight aria-hidden className="size-4" strokeWidth={1.75} />
        </PriceTabLink>
      ) : null}
    </div>
  );
}
