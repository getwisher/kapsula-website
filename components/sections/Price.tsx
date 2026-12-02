"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { PriceSection } from "@/content/site";
import { PRICE_TAB_EVENT } from "@/lib/links";
import { BookButton, CallButton } from "@/components/ui/Buttons";
import { PriceRow } from "@/components/ui/PriceRow";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Прайс по направлениям. Мобила: липкая лента вкладок сверху, список под ней.
 * Десктоп: вертикальное меню направлений слева (липкое), прайс справа.
 */
export function Price({ section }: { section: PriceSection }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const uid = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cats = section.categories;
  const cat = cats[Math.min(active, cats.length - 1)];

  function select(i: number) {
    setActive(i);
    const tab = tabRefs.current[i];
    const list = tab?.parentElement;
    if (tab && list && list.scrollWidth > list.clientWidth) {
      list.scrollTo({ left: tab.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
    }
  }

  // вкладку попросили открыть до гидрации прайса
  useEffect(() => {
    const pending = window.kapsulaPriceTab;
    if (!pending) return;
    window.kapsulaPriceTab = undefined;
    const i = cats.findIndex((c) => c.id === pending);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (i >= 0) setActive(i);
  }, [cats]);

  // Ссылки «Смотреть цены» открывают нужную вкладку
  useEffect(() => {
    function onTab(e: Event) {
      const id = (e as CustomEvent<string>).detail;
      const i = cats.findIndex((c) => c.id === id);
      if (i >= 0) select(i);
    }
    window.addEventListener(PRICE_TAB_EVENT, onTab);
    return () => window.removeEventListener(PRICE_TAB_EVENT, onTab);
  });

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const n = cats.length;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (active + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (active - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  }

  if (!cat) return null;

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <h2 id={`${section.id}-title`} className="font-display text-title font-medium tracking-[-0.01em]">
            {section.title}
          </h2>
          <p className="mt-4 max-w-[48ch] text-ink-2">{section.note}</p>
        </Reveal>
      </div>

      <div className="mx-auto mt-10 max-w-[1440px] md:mt-16 md:grid md:grid-cols-12 md:gap-10 md:px-6 lg:px-10">
        {/* Вкладки */}
        <div className="sticky top-0 z-10 -mb-px bg-paper/92 backdrop-blur-md md:col-span-4 md:mb-0 md:self-start md:bg-transparent md:pt-2 md:backdrop-blur-none lg:col-span-3 md:top-24">
          <div
            role="tablist"
            aria-label="Направления"
            aria-orientation="horizontal"
            onKeyDown={onKey}
            className="no-scrollbar relative flex gap-2 overflow-x-auto px-4 py-3 sm:px-6 md:flex-col md:gap-1 md:overflow-visible md:p-0"
          >
            {cats.map((c, i) => {
              const selected = c === cat;
              return (
                <button
                  key={c.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  id={`${uid}-tab-${c.id}`}
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i)}
                  className={`relative flex min-h-11 shrink-0 items-center rounded-full border px-5 whitespace-nowrap transition-colors duration-300 md:justify-between md:rounded-none md:border-0 md:border-b md:px-0 md:py-3 md:text-left ${
                    selected
                      ? "border-accent bg-accent text-on-accent md:border-line md:bg-transparent md:text-ink"
                      : "border-line text-ink-2 hover:border-ink/40 hover:text-ink md:border-line"
                  }`}
                >
                  <span className={`md:font-display md:text-[1.75rem] md:leading-tight ${selected ? "md:font-medium" : "md:font-light"}`}>{c.title}</span>
                  {selected ? (
                    <motion.span
                      layoutId={`${uid}-marker`}
                      aria-hidden
                      className="hidden h-px w-10 bg-gold md:block"
                      transition={{ duration: 0.5, ease }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
          {/* Фото направления: только на десктопе, меняется вместе с вкладкой */}
          {cat.photo ? (
            <div className="relative mt-8 hidden aspect-[4/5] overflow-hidden rounded-[999px_999px_12px_12px] bg-tint md:block">
              {cats.map((c) =>
                c.photo ? (
                  <div key={c.id} aria-hidden={c !== cat} className={`absolute inset-0 transition-opacity duration-700 ease-soft ${c === cat ? "opacity-100" : "opacity-0"}`}>
                    {c === cat ? <Shot photo={c.photo} sizes="(min-width: 1024px) 22vw, 30vw" /> : null}
                  </div>
                ) : null,
              )}
            </div>
          ) : null}
        </div>

        {/* Панель */}
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${cat.id}`}
          className="px-4 pt-8 sm:px-6 md:col-span-8 md:col-start-5 md:px-0 md:pt-2 lg:col-span-8 lg:col-start-5"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease }}
            >
              <p className="text-lead text-ink-2">{cat.lead}</p>

              <div className="mt-8 flex flex-col gap-10">
                {cat.groups.map((g, gi) => (
                  <div key={`${g.title ?? ""}-${gi}`}>
                    {g.title ? (
                      <h3 className="flex items-center gap-3 text-small font-semibold text-ink-3">
                        <span aria-hidden className="gold-rule w-6" />
                        {g.title}
                      </h3>
                    ) : null}
                    <ul className={`flex flex-col ${g.title ? "mt-3" : ""}`}>
                      {g.items.map((it, ii) => (
                        <PriceRow key={`${it.name}-${ii}`} {...it} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {cat.note ? <p className="mt-8 max-w-[56ch] border-l border-gold pl-4 text-small text-ink-2">{cat.note}</p> : null}

              <div className="mt-10 flex flex-wrap gap-3">
                <BookButton />
                <CallButton />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
