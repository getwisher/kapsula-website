"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { business } from "@/content/site";
import { telLink } from "@/lib/links";
import { resolveNav } from "@/lib/nav";
import { BookButton, VkButton } from "./Buttons";
import { Monogram } from "./Monogram";

/**
 * Закреплённая шапка для md+: появляется, когда первый экран ушёл из вида.
 * Монограмма, главы сайта (на xl) с отметкой текущей, телефон и «Записаться онлайн».
 * Тихая: полупрозрачный greige, тонкая линия, без тени. position: fixed, layout не дёргается.
 * На мобиле запись держит нижний док (MobileDock). Удалить: убрать <StickyBar /> из app/page.tsx.
 */
export function StickyBar({ heroId, path = "/", primary = "book" }: { heroId: string; path?: string; primary?: "book" | "vk" }) {
  const [show, setShow] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  const items = resolveNav(path);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, [heroId]);

  // текущая глава: та, что пересекает линию на трети экрана сверху
  useEffect(() => {
    const ids = resolveNav(path)
      .map((n) => n.anchor)
      .filter((a): a is string => Boolean(a));
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ y: "-100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 top-0 z-30 hidden border-b border-line/70 bg-paper/85 backdrop-blur-md md:block"
        >
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-6 lg:px-10">
            <a href={path === "/" ? "#top" : "/"} aria-label={`${business.name}, ${path === "/" ? "в начало" : "на главную"}`} className="shrink-0 text-ink">
              <Monogram className="origin-left scale-[0.85]" />
            </a>
            <nav aria-label="Главы" className="hidden xl:block">
              <ul className="flex items-center gap-6 text-small font-medium">
                {items.map((n) => {
                  const on = n.current || (n.anchor !== null && current === n.anchor);
                  return (
                    <li key={n.href}>
                      <a
                        href={n.href}
                        aria-current={n.current ? "page" : on ? "true" : undefined}
                        className={`whitespace-nowrap underline underline-offset-8 transition-colors duration-300 ${on ? "text-ink decoration-gold" : "text-ink-2 decoration-transparent hover:text-ink"}`}
                      >
                        {n.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="flex items-center gap-6">
              <a href={telLink} data-goal="call" className="text-small font-medium whitespace-nowrap text-ink tabular-nums transition-opacity duration-300 hover:opacity-60">
                {business.phoneDisplay}
              </a>
              {primary === "vk" ? <VkButton solid className="!min-h-11 !px-5 !text-small" /> : <BookButton compact />}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
