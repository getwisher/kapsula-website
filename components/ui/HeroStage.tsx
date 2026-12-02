"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowDownRight, Star } from "lucide-react";
import type { HeroSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { scrollToId } from "@/lib/scroll";
import { BookButton, CallButton } from "./Buttons";
import { Shot } from "./Shot";

const CYCLE_MS = 5200;

/** Делит заголовок на две строки для маски построчного появления: перед предлогом «в»/«на», иначе пополам. */
function splitTitle(title: string): string[] {
  const words = title.trim().split(/\s+/);
  if (words.length < 3) return [title];
  const prep = words.findIndex((w, i) => i > 0 && /^(в|во|на|для)$/i.test(w));
  const cut = prep > 0 ? prep : Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

/**
 * Интерактивная часть первого экрана: зеркало + поводы.
 * Наведение или фокус на повод показывает его кадр в зеркале; без взаимодействия кадры сменяются сами.
 * При reduced-motion зеркало не листается само, переходы мгновенные.
 */
export function HeroStage({ section }: { section: HeroSection }) {
  const occasions = section.occasions;
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(true);
  // кадры других поводов грузим после первого экрана, чтобы не мешать загрузке главного фото
  const [warm, setWarm] = useState(false);
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);

  // автосмена кадров, только пока экран виден и посетитель ничего не выбрал
  useEffect(() => {
    if (reduce || hold || !visible || occasions.length < 2) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % occasions.length), CYCLE_MS);
    return () => window.clearInterval(t);
  }, [reduce, hold, visible, occasions.length]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setWarm(true), 2500);
    return () => window.clearTimeout(t);
  }, []);

  const lines = splitTitle(section.title);
  const current = occasions[Math.min(active, occasions.length - 1)];

  return (
    <div
      ref={stage}
      className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-[1440px] flex-col px-4 pb-6 sm:px-6 md:grid md:min-h-[calc(100svh-5rem)] md:grid-cols-12 md:items-center md:gap-x-10 md:pb-12 lg:px-10"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={() => setHold(false)}
    >
      {/* Зеркало */}
      <div className="order-first mx-1 mt-3 mb-6 md:order-none md:col-span-5 md:col-start-8 md:row-start-1 md:mx-0 md:my-0 md:py-4">
        <div className="relative md:mx-auto md:w-[min(100%,calc(74svh*0.75))]">
          <div aria-hidden className="arch-frame frame-in hidden md:block" />
          <div className="mirror-open relative h-[clamp(140px,calc(100svh-520px),300px)] overflow-hidden rounded-[999px_999px_12px_12px] bg-tint md:aspect-[3/4] md:h-auto md:w-full">
            {occasions.map((o, i) =>
              i === 0 || warm || i === active ? (
              <div
                key={`${o.photo.src}-${i}`}
                aria-hidden={i !== active}
                className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-expo ${i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
              >
                <Shot photo={o.photo} eager={i === 0} sizes="(min-width: 1024px) 520px, (min-width: 768px) 42vw, 92vw" className={i === 0 ? "settle" : ""} />
              </div>
              ) : null,
            )}
          </div>
        </div>
        <p aria-live="polite" className="mt-6 hidden text-center text-small text-ink-3 md:block">
          <span className="text-ink">{current?.title}.</span> {current?.hint}
        </p>
      </div>

      {/* Текст и поводы */}
      <div className="md:col-span-7 md:col-start-1 md:row-start-1 lg:col-span-6">
        <h1 id={`${section.id}-title`} className="font-display text-[clamp(2.5rem,11vw,3.25rem)] leading-[0.98] font-normal tracking-[-0.03em] md:text-display">
          {lines.map((l, i) => (
            <span key={l} className="line-mask line-up">
              <span style={{ ["--i" as string]: i }}>
                {i > 0 ? " " : null}
                {l}
                {i === lines.length - 1 && section.place ? (
                  <span className="align-baseline font-sans text-[0.32em] font-medium tracking-[0.01em] text-ink-2">
                    , {section.place}
                  </span>
                ) : null}
              </span>
            </span>
          ))}
        </h1>

        <p className="rise mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-small font-medium text-ink-2 md:mt-6" style={{ ["--i" as string]: 0 }}>
          <span className="flex text-gold" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="size-3.5 fill-current" strokeWidth={0} />
            ))}
          </span>
          {section.eyebrow}
        </p>

        <div className="rise mt-6 md:mt-12" style={{ ["--i" as string]: 1 }}>
          <p className="font-display text-[1.25rem] leading-tight md:text-[1.5rem]">{section.question}</p>
          {/* Мобила: плитки 2×2. Десктоп: оглавление номера, строка на повод */}
          <ul className="mt-3 grid grid-cols-2 gap-x-3 md:mt-4 md:grid-cols-1 md:border-b md:border-line">
            {occasions.map((o, i) => {
              const on = i === active;
              return (
                <li key={`${o.anchor}-${i}`}>
                  <a
                    href={o.anchor}
                    onMouseEnter={() => {
                      setWarm(true);
                      setActive(i);
                    }}
                    onFocus={() => setActive(i)}
                    onClick={(e) => {
                      if (!o.anchor.startsWith("#")) return;
                      e.preventDefault();
                      scrollToId(o.anchor.slice(1));
                    }}
                    className="group relative flex h-full min-h-16 flex-col border-t border-line py-3 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-baseline md:gap-x-6 md:py-4"
                  >
                    <span
                      aria-hidden
                      className={`absolute -top-px left-0 h-px w-full origin-left bg-gold transition-transform duration-700 ease-expo ${on ? "scale-x-100" : "scale-x-0"}`}
                    />
                    <span
                      className={`font-display text-[clamp(1rem,5vw,1.1875rem)] leading-[1.1] whitespace-nowrap transition-[color,transform] duration-500 ease-expo md:text-[clamp(1.75rem,2.4vw,2.375rem)] ${
                        on ? "text-ink md:translate-x-2" : "text-ink-2"
                      }`}
                    >
                      {o.title}
                    </span>
                    <span className="mt-1 flex items-baseline gap-3 text-small text-ink-2 md:mt-0">
                      <span className="hidden lg:inline">{o.offer.name}</span>
                      <span className="font-medium whitespace-nowrap text-ink tabular-nums md:text-body">{formatPrice(o.offer.price, o.offer.from)}</span>
                      <ArrowDownRight
                        aria-hidden
                        className={`hidden size-5 shrink-0 self-center transition-[transform,color] duration-500 ease-expo md:block ${on ? "translate-x-0.5 translate-y-0.5 text-gold" : "text-ink-3"}`}
                        strokeWidth={1.5}
                      />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rise mt-5 flex gap-3 md:mt-10" style={{ ["--i" as string]: 2 }}>
          <BookButton className="flex-1 md:flex-none" />
          <span className="hidden md:inline-flex">
            <CallButton tone="paper" />
          </span>
        </div>
      </div>
    </div>
  );
}
