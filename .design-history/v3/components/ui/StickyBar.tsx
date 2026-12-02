"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { business } from "@/content/site";
import { telLink } from "@/lib/links";
import { BookButton } from "./Buttons";
import { Monogram } from "./Monogram";

/**
 * Закреплённая шапка для md+: появляется, когда первый экран ушёл из вида.
 * Монограмма, телефон и «Записаться онлайн». Тихая: полупрозрачный greige, тонкая линия, без тени.
 * position: fixed, поэтому layout не дёргается. На мобиле запись держит нижний док (MobileDock).
 * Удалить: убрать <StickyBar /> из app/page.tsx.
 */
export function StickyBar({ heroId }: { heroId: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, [heroId]);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ y: "-100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 top-0 z-30 hidden border-b border-line/70 bg-paper/80 backdrop-blur-md md:block"
        >
          <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-6 px-6 lg:px-10">
            <a href="#top" aria-label={`${business.name}, в начало`} className="shrink-0 text-ink">
              <Monogram className="scale-[0.85] origin-left" />
            </a>
            <div className="flex items-center gap-6">
              <a href={telLink} className="text-small font-medium tabular-nums text-ink transition-opacity duration-300 hover:opacity-60">
                {business.phoneDisplay}
              </a>
              <BookButton compact />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
