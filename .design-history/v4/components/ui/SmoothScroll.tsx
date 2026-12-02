"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "@/lib/scene";
import "@/lib/scroll";

/**
 * Плавный скролл Lenis. Выключен при prefers-reduced-motion. Якоря (#ceny и т.п.) тоже плавные.
 * ScrollTrigger (скролл-сцены GSAP) получает каждое обновление позиции от Lenis.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      anchors: { offset: 0 },
      autoRaf: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    window.kapsulaLenis = lenis;
    return () => {
      window.kapsulaLenis = undefined;
      lenis.destroy();
    };
  }, []);
  return null;
}
