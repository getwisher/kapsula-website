import type Lenis from "lenis";

declare global {
  interface Window {
    /** Экземпляр Lenis (см. components/ui/SmoothScroll.tsx), если плавный скролл включён. */
    kapsulaLenis?: Lenis;
  }
}

/** Прокрутить к секции по id: через Lenis, если он включён, иначе нативно. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.kapsulaLenis) window.kapsulaLenis.scrollTo(el, { force: true });
  else el.scrollIntoView({ block: "start" });
  history.replaceState(null, "", `#${id}`);
}
