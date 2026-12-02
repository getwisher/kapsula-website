"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "@/lib/scene";
import { scrollToId } from "@/lib/scroll";

/**
 * Плавный скролл Lenis. Выключен при prefers-reduced-motion. Якоря (#ceny и т.п.) тоже плавные.
 * ScrollTrigger (скролл-сцены GSAP) получает каждое обновление позиции от Lenis.
 */
export function SmoothScroll() {
  // Главы с content-visibility: auto получают настоящую высоту, только когда подходят к экрану.
  // После этого позиции скролл-сцен пересчитываются (одним вызовом на серию изменений).
  useEffect(() => {
    let t = 0;
    const seen = new WeakSet<EventTarget>();
    const onState = (e: Event) => {
      // только первый показ главы: дальше браузер помнит её высоту и позиции не меняются
      if ((e as Event & { skipped?: boolean }).skipped || !e.target || seen.has(e.target)) return;
      seen.add(e.target);
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    };
    document.addEventListener("contentvisibilityautostatechange", onState, true);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("contentvisibilityautostatechange", onState, true);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      autoRaf: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    window.kapsulaLenis = lenis;
    return () => {
      window.kapsulaLenis = undefined;
      lenis.destroy();
    };
  }, []);

  // Якоря на этой же странице (#ceny) и якорь в адресе при загрузке (/#ceny со страницы свадьбы):
  // через scrollToId, который сначала раскладывает главы (см. lib/scroll.ts).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const id = decodeURIComponent(url.hash.slice(1));
      if (!document.getElementById(id)) return;
      e.preventDefault();
      scrollToId(id);
    };
    document.addEventListener("click", onClick);
    const initial = decodeURIComponent(location.hash.slice(1));
    let t = 0;
    if (initial && document.getElementById(initial)) t = window.setTimeout(() => scrollToId(initial, { immediate: true, updateHash: false }), 60);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(t);
    };
  }, []);
  return null;
}
