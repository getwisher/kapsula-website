"use client";

import { Suspense, use, type ReactNode } from "react";

/**
 * Ленивая гидрация главы ниже первого экрана.
 * Сервер отдаёт HTML главы целиком (для поиска и первого показа). На клиенте React не гидрирует главу,
 * пока она не подошла к экрану на одну высоту окна (или пока посетитель не нажал внутри неё):
 * компонент «подвисает» внутри Suspense, а при гидрации подвисшая граница оставляет серверный HTML как есть.
 * Так тяжёлые главы (лента, конструктор, прайс, сцены GSAP) не блокируют главный поток при загрузке.
 * При переходе без серверного HTML (нет элемента с этим id в документе) глава рендерится сразу.
 */

const waits = new WeakMap<Element, Promise<void>>();
/** Ожидающие главы: переход по якорю гидрирует их все сразу (lib/scroll.ts), чтобы высоты страницы уже не менялись. */
const pending = new Set<() => void>();

declare global {
  interface Window {
    /** Гидрировать все отложенные главы. Возвращает true, если такие были. */
    kapsulaHydrateAll?: () => boolean;
  }
}
if (typeof window !== "undefined") {
  window.kapsulaHydrateAll = () => {
    const had = pending.size > 0;
    for (const done of [...pending]) done();
    return had;
  };
}

function whenNear(el: Element): Promise<void> {
  let p = waits.get(el);
  if (!p) {
    p = new Promise<void>((resolve) => {
      const done = () => {
        pending.delete(done);
        io.disconnect();
        el.removeEventListener("pointerdown", done, true);
        el.removeEventListener("focusin", done, true);
        resolve();
      };
      const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && done(), { rootMargin: "100% 0px 100% 0px" });
      io.observe(el);
      pending.add(done);
      el.addEventListener("pointerdown", done, true);
      el.addEventListener("focusin", done, true);
      // якорь в адресе (#ceny): переход сразу к главе
      if (location.hash && el.id === decodeURIComponent(location.hash.slice(1))) done();
    });
    waits.set(el, p);
  }
  return p;
}

function Gate({ id, children }: { id: string; children?: ReactNode }) {
  if (typeof document !== "undefined") {
    const el = document.getElementById(id);
    if (el) use(whenNear(el));
  }
  return children;
}

export function LazySection({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Gate id={id}>{children}</Gate>
    </Suspense>
  );
}
