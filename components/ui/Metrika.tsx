"use client";

import Script from "next/script";
import { useEffect } from "react";

declare global {
  interface Window {
    ym?: (id: number, method: string, ...args: unknown[]) => void;
  }
}

const ID = Number(process.env.NEXT_PUBLIC_YM_ID ?? "");

/**
 * Яндекс Метрика. Грузится, только если задан NEXT_PUBLIC_YM_ID (номер счётчика). Без него ничего не загружается.
 * Цели (создать в Метрике как «JavaScript-событие» с этими идентификаторами):
 *  book — «Записаться онлайн» (любая кнопка записи), call — «Позвонить», vk — VK, route — маршрут, ask — «Спросить помощника».
 * Кнопки помечены атрибутом data-goal; один обработчик кликов на весь документ.
 */
export function Metrika() {
  useEffect(() => {
    if (!ID) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-goal]");
      const goal = el?.dataset.goal;
      if (goal) window.ym?.(ID, "reachGoal", goal);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!ID) return null;
  return (
    <Script id="ym" strategy="lazyOnload">
      {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${ID},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`}
    </Script>
  );
}
