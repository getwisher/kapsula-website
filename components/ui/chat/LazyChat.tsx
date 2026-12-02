"use client";

import dynamic from "next/dynamic";

/** Виджет помощника грузится отдельным чанком после основной страницы: не тормозит первый экран. */
const ChatWidget = dynamic(() => import("./ChatWidget").then((m) => m.ChatWidget), { ssr: false });

export function LazyChat() {
  return <ChatWidget />;
}
