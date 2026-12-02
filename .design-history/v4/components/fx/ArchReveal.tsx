"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useScene } from "@/lib/scene";

/** Арка сверху: полукруг по ширине блока, внизу мягкий угол. Значения большие — браузер сам сведёт их к полукругу. */
const ARCH = "round 999px 999px 12px 12px";

/**
 * Маска-арка, которая раскрывается по скроллу: из узкой арки в полную, как отражение в зеркале.
 * Без движения (reduced-motion) — сразу полная арка. Размер задаёт родитель через className.
 */
export function ArchReveal({ children, className = "", from = "14% 22% 0% 22%" }: { children: ReactNode; className?: string; from?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, (el) => {
    const inner = el.querySelector<HTMLElement>("[data-arch-img]");
    gsap.fromTo(
      el,
      { clipPath: `inset(${from} ${ARCH})` },
      {
        clipPath: `inset(0% 0% 0% 0% ${ARCH})`,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 90%", end: "top 25%", scrub: 0.6 },
      },
    );
    if (inner) {
      gsap.fromTo(inner, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "bottom top", scrub: 0.6 } });
    }
  });
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ clipPath: `inset(0% 0% 0% 0% ${ARCH})` }}>
      <div data-arch-img className="absolute inset-0 will-change-transform">
        {children}
      </div>
    </div>
  );
}
