"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, CalendarCheck, Phone, RotateCcw, X } from "lucide-react";
import { actions, assistant, business } from "@/content/site";
import { telLink } from "@/lib/links";
import { CHAT_LIMITS, CHAT_OPEN_EVENT, type ChatFallback, type ChatMessage } from "@/lib/assistant/shared";
import { RichText } from "./RichText";

/**
 * ИИ-помощник студии. Десктоп: кнопка «Спросить студию» справа снизу и окно 380×560.
 * Мобила: своей кнопки нет, чат открывает «Спросить» в нижнем доке (событие CHAT_OPEN_EVENT), панель — нижний лист.
 * История живёт только во вкладке (sessionStorage). На сервер уходит только текст сообщений.
 * Выключить: assistant.enabled = false в content/site.ts (или вкладка «Помощник» в /edit).
 */

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** fallback / limit — служебный ответ: не отправляется модели как история. */
  kind?: ChatFallback["kind"];
  done?: boolean;
};

const STORE = "kapsula-chat-v1";
const ease = [0.22, 1, 0.36, 1] as const;
const BOOKING_INTENT = /запис|онлайн|свободн|окошк|время|мастер/i;

const linkLabels: Record<string, string> = {
  [business.booking]: "онлайн-запись",
  [business.vk]: "группа VK",
  [business.yandexRoute]: "маршрут на Яндекс Картах",
  [business.yandexReviews]: "отзывы на Яндекс Картах",
};

let seq = 0;
const uid = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;

function load(): Msg[] {
  try {
    const raw = sessionStorage.getItem(STORE);
    const list = raw ? (JSON.parse(raw) as Msg[]) : [];
    return Array.isArray(list) ? list.filter((m) => m && typeof m.text === "string").map((m) => ({ ...m, done: true })) : [];
  } catch {
    return [];
  }
}

function persist(list: Msg[]) {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(list.slice(-30)));
  } catch {}
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  // Кнопка сворачивается в кружок, пока читают страницу, чтобы не закрывать подписи у правого края.
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [announce, setAnnounce] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const abort = useRef<AbortController | null>(null);
  const restored = useRef(false);
  const titleId = useId();

  const show = useCallback(() => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!restored.current) {
      restored.current = true;
      setMessages(load());
    }
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
    // вернуть фокус туда, откуда открыли: кнопка в доке или плавающая кнопка (она монтируется заново)
    requestAnimationFrame(() => {
      const el = opener.current;
      if (el?.isConnected && el !== document.body) el.focus();
      else launcher.current?.focus();
    });
  }, []);

  // Открытие из мобильного дока
  useEffect(() => {
    const onOpen = () => show();
    window.addEventListener(CHAT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CHAT_OPEN_EVENT, onOpen);
  }, [show]);

  useEffect(() => () => abort.current?.abort(), []);

  // Фокус внутрь при открытии
  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  // Прокрутка к последнему сообщению
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (restored.current && messages.every((m) => m.done !== false)) persist(messages);
  }, [messages]);

  const update = (id: string, patch: Partial<Msg>) => setMessages((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  async function send(text: string) {
    const question = text.trim().slice(0, CHAT_LIMITS.messageChars);
    if (!question || busy) return;
    const user: Msg = { id: uid(), role: "user", text: question, done: true };
    const reply: Msg = { id: uid(), role: "assistant", text: "", done: false };
    const history: ChatMessage[] = [...messages, user]
      .filter((m) => !m.kind && m.text.trim())
      .map((m) => ({ role: m.role, content: m.text.slice(0, CHAT_LIMITS.assistantChars) }))
      .slice(-CHAT_LIMITS.history);

    setMessages((all) => [...all, user, reply]);
    setDraft("");
    setBusy(true);
    setAnnounce("");

    const ctrl = new AbortController();
    abort.current = ctrl;
    const fail = (f: Pick<ChatFallback, "kind" | "message">) => {
      update(reply.id, { text: f.message, kind: f.kind, done: true });
      setAnnounce(f.message);
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: ctrl.signal,
      });
      const type = res.headers.get("content-type") ?? "";
      if (type.includes("application/json") || !res.ok || !res.body) {
        const json = (await res.json().catch(() => null)) as Partial<ChatFallback> | null;
        fail({
          kind: json?.kind === "limit" ? "limit" : "fallback",
          message: json?.message ?? `Сейчас не получается ответить. Запишитесь онлайн или позвоните ${business.phoneDisplay}, на вопросы ответят в студии.`,
        });
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        update(reply.id, { text: full });
      }
      full += decoder.decode();
      if (!full.trim()) fail({ kind: "fallback", message: `Сейчас не получается ответить. Запишитесь онлайн или позвоните ${business.phoneDisplay}, на вопросы ответят в студии.` });
      else {
        update(reply.id, { text: full, done: true });
        setAnnounce(full);
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      fail({ kind: "fallback", message: `Нет связи с помощником. Запишитесь онлайн или позвоните ${business.phoneDisplay}.` });
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(draft);
  }

  function onInputKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(draft);
    }
  }

  // Esc закрывает, Tab не выходит за пределы окна
  function onPanelKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.stopPropagation();
      hide();
      return;
    }
    if (e.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea:not([disabled]), [tabindex="0"]')];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function reset() {
    abort.current?.abort();
    setMessages([]);
    setBusy(false);
    try {
      sessionStorage.removeItem(STORE);
    } catch {}
    input.current?.focus();
  }

  const asked = messages.some((m) => m.role === "user");

  return (
    <>
      {/* Десктоп: тихая кнопка справа снизу. На мобиле чат открывает док. */}
      <AnimatePresence>
        {!open ? (
          <motion.button
            ref={launcher}
            type="button"
            aria-haspopup="dialog"
            data-goal="ask"
            onClick={show}
            aria-label="Спросить студию"
            title="Спросить студию"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease }}
            className={`fixed right-6 bottom-6 z-40 hidden min-h-12 items-center gap-3 group rounded-full border border-line bg-card/90 py-1.5 pl-2 text-ink ${compact ? "pr-2" : "pr-5"} shadow-[0_12px_32px_-14px_rgb(var(--shadow-tint)/0.5)] backdrop-blur-xl transition-colors duration-300 hover:border-ink/30 active:scale-[0.98] md:inline-flex`}
          >
            <span aria-hidden className="inline-flex size-9 items-center justify-center rounded-full bg-accent font-display text-[1.25rem] leading-none font-light tracking-[-0.18em] text-on-accent">
              BC
            </span>
            <span className={`text-small font-medium ${compact ? "hidden group-hover:inline group-focus-visible:inline" : ""}`}>Спросить студию</span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <>
            <motion.div
              key="backdrop"
              aria-hidden
              onClick={hide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-50 bg-[rgb(var(--scrim)/0.45)] md:hidden"
            />
            <motion.div
              key="panel"
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              onKeyDown={onPanelKey}
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 32 }}
              transition={{ duration: 0.45, ease }}
              className="fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] flex-col overflow-hidden rounded-t-[var(--radius-soft)] border border-b-0 border-line bg-paper text-ink shadow-[0_-16px_48px_-24px_rgb(var(--shadow-tint)/0.55)] md:inset-x-auto md:right-6 md:bottom-6 md:h-[560px] md:max-h-[calc(100dvh-6.5rem)] md:w-[380px] md:rounded-[var(--radius-soft)] md:border-b"
            >
              {/* шапка */}
              <div className="flex shrink-0 items-center gap-3 border-b border-line py-2 pr-2 pl-4">
                <span aria-hidden className="font-display text-[1.75rem] leading-none font-light tracking-[-0.2em]">
                  BC
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={titleId} className="font-display text-[1.375rem] leading-tight font-medium">
                    Спросить студию
                  </h2>
                  <p className="text-small text-ink-3">Отвечает ИИ-помощник</p>
                </div>
                {asked ? (
                  <button
                    type="button"
                    onClick={reset}
                    aria-label="Начать разговор заново"
                    title="Начать заново"
                    className="inline-flex size-11 items-center justify-center rounded-full text-ink-3 transition-colors hover:text-ink"
                  >
                    <RotateCcw aria-hidden className="size-[18px]" strokeWidth={1.5} />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={hide}
                  aria-label="Закрыть чат"
                  className="inline-flex size-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink"
                >
                  <X aria-hidden className="size-5" strokeWidth={1.5} />
                </button>
              </div>

              {/* сообщения */}
              <div ref={list} data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
                <div className="flex flex-col gap-5">
                  <AssistantLine text={assistant.greeting} />
                  {!asked ? (
                    <div className="flex flex-wrap gap-2" aria-label="Быстрые вопросы">
                      {assistant.quickQuestions.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void send(q)}
                          disabled={busy}
                          className="min-h-11 rounded-full border border-line px-4 text-left text-small font-medium text-ink transition-colors duration-300 hover:border-accent hover:text-accent active:scale-[0.98]"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {messages.map((m, i) =>
                    m.role === "user" ? (
                      <p key={m.id} className="max-w-[85%] self-end rounded-[var(--radius-soft)] bg-tint px-4 py-2.5 break-words whitespace-pre-wrap">
                        {m.text}
                      </p>
                    ) : m.kind ? (
                      <div key={m.id} className="flex flex-col gap-3">
                        <AssistantLine text={m.text} />
                        <ActionRow withCall />
                      </div>
                    ) : m.text ? (
                      <div key={m.id} className="flex flex-col gap-3">
                        <AssistantLine text={m.text} streaming={m.done === false} />
                        {m.done !== false && (BOOKING_INTENT.test(m.text) || BOOKING_INTENT.test(messages[i - 1]?.text ?? "")) ? <ActionRow /> : null}
                      </div>
                    ) : (
                      <Typing key={m.id} />
                    ),
                  )}
                </div>
              </div>
              <p aria-live="polite" className="sr-only">
                {announce}
              </p>

              {/* ввод */}
              <form onSubmit={onSubmit} className="shrink-0 border-t border-line bg-card/60 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <div className="flex items-end gap-2">
                  <label htmlFor={`${titleId}-input`} className="sr-only">
                    Ваш вопрос
                  </label>
                  <textarea
                    id={`${titleId}-input`}
                    ref={input}
                    rows={1}
                    value={draft}
                    maxLength={CHAT_LIMITS.messageChars}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={onInputKey}
                    placeholder={assistant.placeholder || "Ваш вопрос о студии"}
                    className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-[var(--radius-soft)] border border-line bg-paper px-3.5 py-2.5 text-body leading-snug text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy || !draft.trim()}
                    aria-label="Отправить"
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-opacity duration-300 hover:bg-accent-deep active:scale-[0.96] disabled:opacity-40"
                  >
                    <ArrowUp aria-hidden className="size-5" strokeWidth={1.75} />
                  </button>
                </div>
                <p className="mt-2 flex justify-between gap-3 px-1 text-small text-ink-3">
                  <span>Это ИИ-помощник, он может ошибаться. Цены и время подтвердят при записи. Не пишите сюда телефон и личные данные.</span>
                  {draft.length > CHAT_LIMITS.messageChars - 100 ? (
                    <span className="shrink-0 tabular-nums">
                      {draft.length}/{CHAT_LIMITS.messageChars}
                    </span>
                  ) : null}
                </p>
              </form>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function AssistantLine({ text, streaming = false }: { text: string; streaming?: boolean }) {
  return (
    <div className="max-w-[94%] border-l border-gold/70 pl-3.5 break-words" aria-busy={streaming || undefined}>
      <RichText text={text} labels={linkLabels} />
    </div>
  );
}

function Typing() {
  return (
    <div className="flex items-center gap-1.5 border-l border-gold/70 py-2 pl-3.5" role="status" aria-label="Помощник печатает">
      {[0, 1, 2].map((i) => (
        <span key={i} className="chat-dot size-1.5 rounded-full bg-ink-3" style={{ ["--i" as string]: i }} />
      ))}
    </div>
  );
}

function ActionRow({ withCall = false }: { withCall?: boolean }) {
  const pill = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-small font-medium transition-colors duration-300 active:scale-[0.98]";
  return (
    <div className="flex flex-wrap gap-2 pl-3.5">
      <a href={business.booking} data-goal="book" target="_blank" rel="noopener noreferrer" className={`${pill} bg-accent text-on-accent hover:bg-accent-deep`}>
        <CalendarCheck aria-hidden className="size-4" strokeWidth={1.5} />
        {actions.book}
      </a>
      {withCall ? (
        <a href={telLink} data-goal="call" aria-label={`${actions.call}: ${business.phoneDisplay}`} className={`${pill} border border-ink/20 text-ink hover:border-ink/50`}>
          <Phone aria-hidden className="size-4" strokeWidth={1.5} />
          {actions.call}
        </a>
      ) : null}
    </div>
  );
}
