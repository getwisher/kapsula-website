"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { Check, Copy, Minus, Plus } from "lucide-react";
import { business, type WeddingItem, type WeddingSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { BookButton, CallButton, VkButton } from "@/components/ui/Buttons";
import { Shot } from "@/components/ui/Shot";
import { ArchReveal } from "@/components/fx/ArchReveal";

type Picks = Record<string, number>;

const key = (gi: number, ii: number) => `${gi}-${ii}`;

function initialPicks(section: WeddingSection): Picks {
  const p: Picks = {};
  section.groups.forEach((g, gi) => g.items.forEach((it, ii) => (p[key(gi, ii)] = it.on ? 1 : 0)));
  return p;
}

const plural = (n: number) => {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "позиция";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "позиции";
  return "позиций";
};

/**
 * «Соберите свадебный день»: конструктор из реальных позиций прайса с живой суммой.
 * Никаких пакетных скидок: сумма = сложение цен прайса. Выбор можно скопировать и отправить в VK.
 * Бизнес-задача: продать свадьбу как продукт (самый высокий чек образа), снять страх пробным образом.
 */
export function Wedding({ section }: { section: WeddingSection }) {
  const [picks, setPicks] = useState<Picks>(() => initialPicks(section));
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const sumRef = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);

  const chosen = useMemo(() => {
    const out: { item: WeddingItem; n: number }[] = [];
    section.groups.forEach((g, gi) =>
      g.items.forEach((item, ii) => {
        const n = picks[key(gi, ii)] ?? 0;
        if (n > 0) out.push({ item, n });
      }),
    );
    return out;
  }, [picks, section.groups]);

  const total = chosen.reduce((s, c) => s + c.item.price * c.n, 0);
  const hasFrom = chosen.some((c) => c.item.from);
  const count = chosen.reduce((s, c) => s + c.n, 0);

  // сумма докручивается к новому значению
  useEffect(() => {
    const el = sumRef.current;
    if (!el) return;
    const fmt = (v: number) => Math.round(v).toLocaleString("ru-RU").replace(/\s/g, " ");
    if (reduce || shown.current === null) {
      el.textContent = fmt(total);
      shown.current = total;
      return;
    }
    const controls = animate(shown.current, total, {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = fmt(v);
        shown.current = v;
      },
    });
    return () => controls.stop();
  }, [total, reduce]);

  function toggle(k: string) {
    setPicks((p) => ({ ...p, [k]: p[k] ? 0 : 1 }));
  }
  function step(k: string, d: number, max: number) {
    setPicks((p) => ({ ...p, [k]: Math.max(0, Math.min(max, (p[k] ?? 0) + d)) }));
  }

  async function copyList() {
    const lines = chosen.map((c) => `- ${c.item.name}${c.n > 1 ? ` × ${c.n}` : ""}: ${formatPrice(c.item.price * c.n, c.item.from).replace(/ /g, " ")}`);
    const text = [
      `Здравствуйте! Хочу записаться на свадебный образ в «${business.name}».`,
      ...lines,
      `Сумма по прайсу: ${formatPrice(total, hasFrom).replace(/ /g, " ")}`,
      "Дата свадьбы: ",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="bg-card py-20 md:py-32">
      <div className="mx-auto grid grid-cols-1 max-w-[1440px] gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <div className="md:col-span-5 lg:col-span-5">
          <div className="md:sticky md:top-24">
            <ArchReveal className="aspect-[4/5] w-full bg-tint md:aspect-[3/4]">
              <Shot photo={section.photo} sizes="(min-width: 1024px) 520px, (min-width: 768px) 40vw, 100vw" />
            </ArchReveal>
            <figure className="mt-8 hidden md:block">
              <blockquote className="max-w-[34ch] font-display text-[1.375rem] leading-[1.3]">«{section.quote.text}»</blockquote>
              <figcaption className="mt-3 text-small text-ink-3">
                {section.quote.author}, {section.quote.date}
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
          <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em]">
            {section.title}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lead text-ink-2">{section.text}</p>

          <div className="mt-12 flex flex-col gap-10">
            {section.groups.map((g, gi) => (
              <fieldset key={`${g.title}-${gi}`}>
                <legend className="flex items-center gap-3 text-small font-semibold text-ink-3">
                  <span aria-hidden className="gold-rule w-6" />
                  {g.title}
                </legend>
                <ul className="mt-2">
                  {g.items.map((it, ii) => {
                    const k = key(gi, ii);
                    const n = picks[k] ?? 0;
                    const on = n > 0;
                    return (
                      <li key={k} className="border-b border-line">
                        {it.qty ? (
                          <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[1fr_auto_auto]">
                            <span>
                              <span className={`block font-medium transition-colors ${on ? "text-ink" : "text-ink-2"}`}>{it.name}</span>
                              {it.note ? <span className="mt-0.5 block text-small text-ink-3">{it.note}</span> : null}
                            </span>
                            <span className="text-right font-medium whitespace-nowrap tabular-nums sm:order-last sm:min-w-24">
                              {formatPrice(it.price, it.from)}
                              {n > 1 ? <span className="block text-small font-normal text-ink-3">× {n}</span> : null}
                            </span>
                            <span className="col-span-2 flex items-center gap-2 sm:col-span-1" role="group" aria-label={`${it.name}: количество`}>
                              <button
                                type="button"
                                onClick={() => step(k, -1, it.qty ?? 1)}
                                disabled={n === 0}
                                aria-label="Меньше"
                                className="inline-flex size-11 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink/50 active:scale-[0.96] disabled:opacity-35"
                              >
                                <Minus aria-hidden className="size-4" strokeWidth={1.5} />
                              </button>
                              <output aria-live="polite" className="w-8 text-center font-display text-[1.5rem] leading-none tabular-nums">
                                {n}
                              </output>
                              <button
                                type="button"
                                onClick={() => step(k, 1, it.qty ?? 1)}
                                disabled={n >= (it.qty ?? 1)}
                                aria-label="Больше"
                                className="inline-flex size-11 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink/50 active:scale-[0.96] disabled:opacity-35"
                              >
                                <Plus aria-hidden className="size-4" strokeWidth={1.5} />
                              </button>
                            </span>
                          </div>
                        ) : (
                          <label className="grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-4 py-4">
                            <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggle(k)} />
                            <span
                              aria-hidden
                              className={`inline-flex size-6 items-center justify-center rounded-[6px] border transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                                on ? "border-accent bg-accent text-on-accent" : "border-ink/30 text-transparent"
                              }`}
                            >
                              <Check className="size-4" strokeWidth={2} />
                            </span>
                            <span>
                              <span className={`block font-medium transition-colors ${on ? "text-ink" : "text-ink-2"}`}>{it.name}</span>
                              {it.note ? <span className="mt-0.5 block text-small text-ink-3">{it.note}</span> : null}
                            </span>
                            <span className={`font-medium whitespace-nowrap tabular-nums transition-colors ${on ? "text-ink" : "text-ink-3"}`}>
                              {formatPrice(it.price, it.from)}
                            </span>
                          </label>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ))}
          </div>

          <div className="mt-12 border-t border-ink/70 pt-6">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <p className="text-small text-ink-2">
                Сумма по прайсу
                <br />
                <span className="text-ink-3" aria-live="polite">
                  {count > 0 ? `Выбрано: ${count} ${plural(count)}` : "Ничего не выбрано"}
                </span>
              </p>
              <p className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.9] tracking-[-0.02em] whitespace-nowrap tabular-nums">
                {hasFrom ? <span className="mr-3 align-baseline text-[0.4em] text-ink-2">от</span> : null}
                <span ref={sumRef}>{total.toLocaleString("ru-RU").replace(/\s/g, " ")}</span>
                <span className="ml-2 text-[0.55em]">₽</span>
              </p>
            </div>
            <p className="mt-4 max-w-[52ch] text-small text-ink-3">{section.note}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <BookButton />
              <CallButton />
              <VkButton />
            </div>
            <button
              type="button"
              onClick={copyList}
              disabled={count === 0}
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-small font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent disabled:opacity-40"
            >
              {copied ? <Check aria-hidden className="size-4" strokeWidth={1.75} /> : <Copy aria-hidden className="size-4" strokeWidth={1.75} />}
              <span aria-live="polite">{copied ? "Список скопирован, вставьте его в сообщение" : "Скопировать список для сообщения в VK"}</span>
            </button>
          </div>

          <figure className="mt-14 md:hidden">
            <blockquote className="font-display text-[1.375rem] leading-[1.3]">«{section.quote.text}»</blockquote>
            <figcaption className="mt-3 text-small text-ink-3">
              {section.quote.author}, {section.quote.date}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
