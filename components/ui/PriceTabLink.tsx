"use client";

import type { ReactNode } from "react";
import { PRICE_TAB_EVENT } from "@/lib/links";
import { scrollToId } from "@/lib/scroll";

/** Ссылка на прайс с нужной вкладкой: вкладку переключает событие, к прайсу прокручивает scrollToId. */
export function PriceTabLink({ href, tab, className, children }: { href: string; tab: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        // прайс может быть ещё не гидрирован (ленивая глава): вкладка ждёт в window и применится при монтировании
        window.kapsulaPriceTab = tab;
        window.dispatchEvent(new CustomEvent(PRICE_TAB_EVENT, { detail: tab }));
        scrollToId(href.replace(/^#/, ""));
      }}
    >
      {children}
    </a>
  );
}
