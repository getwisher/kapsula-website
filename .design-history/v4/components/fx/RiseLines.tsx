"use client";

import { useRef } from "react";
import { gsap, useScene } from "@/lib/scene";

/**
 * Строки крупного заголовка выезжают из-под маски, когда блок входит в экран. Один раз.
 * Без движения — строки сразу на месте.
 */
export function RiseLines({ lines, className = "" }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useScene(ref, (el) => {
    const inner = el.querySelectorAll<HTMLElement>("[data-line]");
    gsap.fromTo(
      inner,
      { yPercent: 105 },
      { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: el, start: "top 80%", once: true } },
    );
  });
  return (
    <span ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={`${l}-${i}`} className="line-mask">
          <span data-line className="block">
            {l}
          </span>
        </span>
      ))}
    </span>
  );
}
