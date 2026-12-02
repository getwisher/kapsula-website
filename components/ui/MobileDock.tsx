"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarCheck, MessageCircle, MessageCircleQuestion, Phone } from "lucide-react";
import { actions, business } from "@/content/site";
import { telLink } from "@/lib/links";
import { CHAT_OPEN_EVENT } from "@/lib/assistant/shared";

/**
 * Мобильный док записи: появляется, когда первый экран ушёл, прячется у финальной секции.
 * Только < 768px. Удалить: убрать <MobileDock /> из app/page.tsx.
 * chat — третья кнопка «Спросить»: открывает ИИ-помощника (components/ui/chat/ChatWidget.tsx).
 */
export function MobileDock({ heroId, finalId, chat = false, primary = "book" }: { heroId: string; finalId: string; chat?: boolean; primary?: "book" | "vk" }) {
  const [heroVisible, setHeroVisible] = useState(true);
  const [finalVisible, setFinalVisible] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const hero = document.getElementById(heroId);
    const last = document.getElementById(finalId);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === hero) setHeroVisible(e.isIntersecting);
          if (e.target === last) setFinalVisible(e.isIntersecting);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    if (hero) io.observe(hero);
    if (last) io.observe(last);
    return () => io.disconnect();
  }, [heroId, finalId]);

  const show = !heroVisible && !finalVisible;

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={reduce ? { opacity: 0 } : { y: 96 }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: 96 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="flex gap-2 rounded-full border border-line bg-card/90 p-1.5 shadow-[0_12px_32px_-12px_rgb(var(--shadow-tint)/0.45)] backdrop-blur-xl">
            {/* на странице школы главная кнопка — VK: онлайн-записи на курсы нет */}
            <a
              href={primary === "vk" ? business.vk : business.booking}
              data-goal={primary}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-3 font-medium whitespace-nowrap text-on-accent active:scale-[0.98]"
            >
              {primary === "vk" ? <MessageCircle aria-hidden className="size-5" strokeWidth={1.5} /> : <CalendarCheck aria-hidden className="size-5" strokeWidth={1.5} />}
              {primary === "vk" ? actions.vk : actions.book}
            </a>
            {chat ? (
              <button
                type="button"
                data-goal="ask"
                onClick={() => window.dispatchEvent(new Event(CHAT_OPEN_EVENT))}
                aria-haspopup="dialog"
                className="inline-flex h-12 w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-full border border-line text-ink active:scale-[0.98]"
              >
                <MessageCircleQuestion aria-hidden className="size-[18px]" strokeWidth={1.5} />
                <span className="text-[0.6875rem] leading-none font-medium">Спросить</span>
              </button>
            ) : null}
            <a
              href={telLink}
              data-goal="call"
              aria-label={`${actions.call}: ${business.phoneDisplay}`}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-line text-ink active:scale-[0.98]"
            >
              <Phone aria-hidden className="size-5" strokeWidth={1.5} />
            </a>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
