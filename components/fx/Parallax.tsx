"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useScene } from "@/lib/scene";

/**
 * Лёгкий параллакс фото внутри рамки: кадр на 16% выше рамки и едет медленнее скролла.
 * Только md+ и без reduced-motion. Родитель задаёт размер и overflow-hidden.
 */
export function Parallax({ children, amount = 8, className = "" }: { children: ReactNode; amount?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, (el, { desktop }) => {
    if (!desktop) return;
    gsap.fromTo(
      el,
      { yPercent: -amount },
      { yPercent: amount, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });
  return (
    <div ref={ref} className={`absolute inset-x-0 -top-[10%] -bottom-[10%] ${className}`}>
      {children}
    </div>
  );
}
