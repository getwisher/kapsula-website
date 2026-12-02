"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

type Setup = (el: HTMLElement, c: { desktop: boolean }) => void | (() => void);

/**
 * Скролл-сцена на GSAP + ScrollTrigger. Запускается один раз при монтировании.
 * Только при prefers-reduced-motion: no-preference; без движения секция остаётся в конечном (статичном) виде.
 * Всё созданное внутри setup откатывается при размонтировании (gsap.matchMedia).
 */
export function useScene(scope: RefObject<HTMLElement | null>, setup: Setup) {
  useEffect(() => {
    const el = scope.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 768px)" }, (ctx) => {
      const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
      if (!motion) return;
      return setup(el, { desktop });
    });
    return () => mm.revert();
    // сцена собирается один раз: setup не должен зависеть от состояния компонента
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Пересчитать позиции сцен после изменения высоты страницы (смена кадра, вкладки). */
export function refreshScenes() {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
