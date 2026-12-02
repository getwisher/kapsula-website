"use client";

import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { SchoolSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { CtaRow } from "@/components/ui/Buttons";
import { PriceRow } from "@/components/ui/PriceRow";
import { Shot } from "@/components/ui/Shot";

/**
 * Глава школы на главной: короткий вход в отдельную воронку, полный текст на странице /shkola.
 * Зелёный мир стены студии, крупное слово-знак «Школа», два пути: «Для себя» (уроки) и «Профессия»
 * (курс «Визажист с 0» по шагам, плетение одной строкой). На узком экране — переключатель путей.
 * Бизнес-задача: отдельный доход с высоким чеком (50 000 ₽, 17-25 тыс. ₽), переход на страницу школы.
 */
export function School({ section }: { section: SchoolSection }) {
  const [tab, setTab] = useState(0);
  const uid = useId();
  const [own, pro] = section.tracks;
  const ladder = section.ladder.items;
  const ladderMin = ladder.length ? Math.min(...ladder.map((l) => l.price)) : 0;
  const ladderMax = ladder.length ? Math.max(...ladder.map((l) => l.price)) : 0;

  const panelCls = (i: number) => `${tab === i ? "block" : "hidden"} lg:block`;

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="on-forest bg-forest py-20 text-on-forest md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-10">
          <div className="md:col-span-7">
            <p aria-hidden className="font-display text-[clamp(4rem,14vw,12rem)] leading-[0.8] font-normal tracking-[-0.05em]">
              {section.kicker}
            </p>
            <h2 id={`${section.id}-title`} className="mt-6 max-w-[20ch] font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.08] font-normal">
              {section.title}
            </h2>
          </div>
          <p className="max-w-[40ch] text-lead text-on-forest-2 md:col-span-5 md:pb-2">{section.lead}</p>
        </div>

        {/* Переключатель путей: только до lg */}
        <div role="tablist" aria-label="Путь в школе" className="mt-12 inline-flex rounded-full border border-on-forest/25 p-1 lg:hidden">
          {section.tracks.map((t, i) => (
            <button
              key={t.id}
              id={`${uid}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={tab === i}
              aria-controls={`${uid}-panel-${i}`}
              tabIndex={tab === i ? 0 : -1}
              onClick={() => setTab(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const n = (i + (e.key === "ArrowRight" ? 1 : -1) + section.tracks.length) % section.tracks.length;
                  setTab(n);
                  document.getElementById(`${uid}-tab-${n}`)?.focus();
                }
              }}
              className={`min-h-11 rounded-full px-6 font-medium transition-colors duration-300 ${tab === i ? "bg-on-forest text-forest" : "text-on-forest-2 hover:text-on-forest"}`}
            >
              {t.title}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-16 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          {own ? (
            <div id={`${uid}-panel-0`} role="tabpanel" aria-labelledby={`${uid}-tab-0`} className={`${panelCls(0)} lg:col-span-5`}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-soft)] bg-on-forest/5">
                <Shot photo={own.photo} sizes="(min-width: 1024px) 36vw, 100vw" />
              </div>
              <h3 className="mt-8 font-display text-[2.25rem] leading-none">{own.title}</h3>
              <p className="mt-3 text-on-forest-2">{own.lead}</p>
              <ul className="mt-6">
                {own.items.map((it, i) => (
                  <PriceRow key={`${it.name}-${i}`} {...it} tone="forest" />
                ))}
              </ul>
            </div>
          ) : null}

          {pro ? (
            <div id={`${uid}-panel-1`} role="tabpanel" aria-labelledby={`${uid}-tab-1`} className={`${panelCls(1)} lg:col-span-6 lg:col-start-7`}>
              <h3 className="font-display text-[2.25rem] leading-none">{pro.title}</h3>
              <p className="mt-3 max-w-[48ch] text-on-forest-2">{pro.lead}</p>

              <div className="mt-10 border-t border-on-forest/20 pt-8">
                <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
                  <div>
                    <p className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-none">«{section.program.title}»</p>
                    <p className="mt-3 text-small text-on-forest-2">{section.program.teacher}</p>
                  </div>
                  <p className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-none text-gold tabular-nums">{formatPrice(section.program.price)}</p>
                </div>
                <ol className="mt-10 grid grid-cols-3 gap-3">
                  {section.program.steps.map((s, i) => (
                    <li key={`${s.title}-${i}`} className="relative pt-6">
                      <span aria-hidden className="absolute top-0 left-0 size-2.5 -translate-y-1/2 rounded-full bg-gold" />
                      {i < section.program.steps.length - 1 ? <span aria-hidden className="absolute top-0 right-0 left-4 h-px bg-gold/60" /> : null}
                      <span className="block font-display text-[1.5rem] leading-none md:text-[2rem]">{s.title}</span>
                      <span className="mt-2 block text-small text-on-forest-2">{s.text}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {ladder.length > 0 ? (
                <p className="mt-12 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-on-forest/20 pt-6">
                  <span className="font-medium">
                    {section.ladder.title}: {ladder.map((l) => l.name).join(", ")}
                  </span>
                  <span className="font-medium whitespace-nowrap tabular-nums">
                    {formatPrice(ladderMin).replace(/ ₽$/, "")}-{formatPrice(ladderMax)}
                  </span>
                </p>
              ) : null}

              {pro.items.length > 0 ? (
                <ul className="mt-4">
                  {pro.items.map((it, i) => (
                    <PriceRow key={`${it.name}-${i}`} {...it} tone="forest" />
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="mt-16 grid gap-8 border-t border-on-forest/20 pt-10 md:grid-cols-12 md:items-center md:gap-10">
          <a
            href={section.link.href}
            className="group flex items-center justify-between gap-6 rounded-[var(--radius-soft)] border border-gold/50 px-6 py-5 transition-colors hover:bg-on-forest/[0.04] md:col-span-6"
          >
            <span>
              <span className="block font-display text-[1.75rem] leading-tight">{section.link.label}</span>
              <span className="mt-1 block text-small text-on-forest-2">{section.note}</span>
            </span>
            <ArrowUpRight aria-hidden className="size-6 shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" strokeWidth={1.25} />
          </a>
          <CtaRow ctas={section.ctas} tone="forest" className="md:col-span-6 md:justify-end" />
        </div>
      </div>
    </section>
  );
}
