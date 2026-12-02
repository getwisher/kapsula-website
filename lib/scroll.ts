import type Lenis from "lenis";

declare global {
  interface Window {
    /** Экземпляр Lenis (см. components/ui/SmoothScroll.tsx), если плавный скролл включён. */
    kapsulaLenis?: Lenis;
  }
}

/**
 * Переход по якорю. Главы ниже экрана гидрируются лениво и живут с content-visibility: auto, поэтому высота
 * страницы до них условная (а закреплённая лента образов добавляет место под пин только после гидрации).
 * Порядок: гидрировать отложенные главы → разложить все главы (класс cv-off) → прокрутить → проверить,
 * что глава у верхнего края, и при сдвиге докрутить. После прокрутки класс снимается: высоты уже запомнены.
 */
export function scrollToId(id: string, { immediate = false, updateHash = true }: { immediate?: boolean; updateHash?: boolean } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  const html = document.documentElement;
  html.classList.add("cv-off");
  const release = () => requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("cv-off")));
  const lenis = window.kapsulaLenis;
  let tries = 0;
  // глава у верхнего края? если высоты сверху успели измениться, докручиваем (не больше трёх раз)
  const check = () => {
    if (Math.abs(el.getBoundingClientRect().top) > 4 && tries < 3) {
      tries += 1;
      requestAnimationFrame(go);
    } else release();
  };
  const go = () => {
    if (!lenis) {
      el.scrollIntoView({ block: "start" });
      requestAnimationFrame(check);
      return;
    }
    if (immediate || tries > 0) {
      lenis.scrollTo(el, { force: true, immediate: true });
      requestAnimationFrame(check);
    } else lenis.scrollTo(el, { force: true, onComplete: check });
  };
  const hydrated = window.kapsulaHydrateAll?.() ?? false;
  if (hydrated) window.setTimeout(go, 180);
  else go();
  if (updateHash) history.replaceState(null, "", `#${id}`);
}
