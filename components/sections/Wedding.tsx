"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { Check, Copy, Minus, Plus } from "lucide-react";
import type { WeddingItem, WeddingSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { CtaRow, MoreLink } from "@/components/ui/Buttons";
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

/** Неразрывные пробелы в цене → обычные (для текста сообщения). */
const plain = (s: string) => s.replace(/ /g, " ");

/** Состояние конструктора: выбор, сумма, копирование списка для VK. Общее для обоих вариантов. */
function useBuilder(section: WeddingSection) {
  const [picks, setPicks] = useState<Picks>(() => initialPicks(section));
  const [copied, setCopied] = useState(false);

  const chosen = useMemo(() => {
    const out: { item: WeddingItem; n: number; k: string }[] = [];
    section.groups.forEach((g, gi) =>
      g.items.forEach((item, ii) => {
        const k = key(gi, ii);
        const n = picks[k] ?? 0;
        if (n > 0) out.push({ item, n, k });
      }),
    );
    return out;
  }, [picks, section.groups]);

  const total = chosen.reduce((s, c) => s + c.item.price * c.n, 0);
  const hasFrom = chosen.some((c) => c.item.from);
  const count = chosen.reduce((s, c) => s + c.n, 0);

  const toggle = (k: string) => setPicks((p) => ({ ...p, [k]: p[k] ? 0 : 1 }));
  const step = (k: string, d: number, max: number) => setPicks((p) => ({ ...p, [k]: Math.max(0, Math.min(max, (p[k] ?? 0) + d)) }));

  async function copyList() {
    const lines = chosen.map((c) => `- ${c.item.name}${c.n > 1 ? ` x ${c.n}` : ""}: ${plain(formatPrice(c.item.price * c.n, c.item.from))}`);
    const text = [section.draft, ...lines, `Сумма по прайсу: ${plain(formatPrice(total, hasFrom))}`, "Дата свадьбы: "].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  return { picks, chosen, total, hasFrom, count, copied, toggle, step, copyList };
}

type Builder = ReturnType<typeof useBuilder>;

/** Группы позиций с отметками и счётчиками. */
function Groups({ section, b }: { section: WeddingSection; b: Builder }) {
  return (
    <div className="flex flex-col gap-10">
      {section.groups.map((g, gi) => (
        <fieldset key={`${g.title}-${gi}`}>
          <legend className="flex items-center gap-3 text-small font-semibold text-ink-3">
            <span aria-hidden className="gold-rule w-6" />
            {g.title}
          </legend>
          <ul className="mt-2">
            {g.items.map((it, ii) => {
              const k = key(gi, ii);
              const n = b.picks[k] ?? 0;
              const on = n > 0;
              return (
                <li key={k} className="border-b border-line">
                  {it.qty ? (
                    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[1fr_auto_auto]">
                      <span>
                        <span className={`block font-medium transition-colors ${on ? "text-ink" : "text-ink-2"}`}>{it.name}</span>
                        {it.note ? <span className="mt-0.5 block text-small text-ink-3">{it.note}</span> : null}
                      </span>
                      <span className="text-right font-display text-[1.15em] font-medium whitespace-nowrap tabular-nums sm:order-last sm:min-w-24">
                        {formatPrice(it.price, it.from)}
                        {n > 1 ? <span className="block text-small font-normal text-ink-3">× {n}</span> : null}
                      </span>
                      <span className="col-span-2 flex items-center gap-2 sm:col-span-1" role="group" aria-label={`${it.name}: количество`}>
                        <button
                          type="button"
                          onClick={() => b.step(k, -1, it.qty ?? 1)}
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
                          onClick={() => b.step(k, 1, it.qty ?? 1)}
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
                      <input type="checkbox" className="peer sr-only" checked={on} onChange={() => b.toggle(k)} />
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
                      <span className={`font-display text-[1.15em] font-medium whitespace-nowrap tabular-nums transition-colors ${on ? "text-ink" : "text-ink-3"}`}>{formatPrice(it.price, it.from)}</span>
                    </label>
                  )}
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );
}

const fmtSum = (v: number) => Math.round(v).toLocaleString("ru-RU").replace(/\s/g, " ");

/** Сумма: докручивается к новому значению (без движения — сразу). */
function Sum({ total, hasFrom, className = "" }: { total: number; hasFrom: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const sumRef = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const el = sumRef.current;
    if (!el) return;
    if (reduce || shown.current === null) {
      el.textContent = fmtSum(total);
      shown.current = total;
      return;
    }
    const controls = animate(shown.current, total, {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = fmtSum(v);
        shown.current = v;
      },
    });
    return () => controls.stop();
  }, [total, reduce]);

  return (
    <p className={`font-display leading-[0.9] tracking-[-0.02em] whitespace-nowrap tabular-nums ${className}`}>
      {hasFrom ? <span className="mr-3 align-baseline text-[0.4em] opacity-75">от</span> : null}
      <span ref={sumRef}>{fmtSum(total)}</span>
      <span className="ml-2 text-[0.55em]">₽</span>
    </p>
  );
}

function CopyButton({ b, className = "" }: { b: Builder; className?: string }) {
  return (
    <button
      type="button"
      onClick={b.copyList}
      disabled={b.count === 0}
      className={`inline-flex min-h-11 items-center gap-2 text-small font-medium underline underline-offset-4 transition-colors disabled:opacity-40 ${className}`}
    >
      {b.copied ? <Check aria-hidden className="size-4" strokeWidth={1.75} /> : <Copy aria-hidden className="size-4" strokeWidth={1.75} />}
      <span aria-live="polite">{b.copied ? "Список скопирован, вставьте его в сообщение" : "Скопировать список для VK"}</span>
    </button>
  );
}

const counter = (n: number) => (n > 0 ? `выбрано: ${n} ${plural(n)}` : "отметьте, что нужно");

/**
 * Свадебный конструктор из реальных позиций прайса с живой суммой. Никаких пакетных скидок: сумма = сложение цен.
 * builder — глава на главной: арка с невестой, список, сумма, ссылка на страницу свадьбы.
 * receipt — центр страницы /svadba: слева позиции, справа тёмная «смета» дня, которая заполняется по мере выбора.
 * Бизнес-задача: продать свадьбу как продукт (самый высокий чек образа), снять страх пробным образом.
 */
export function Wedding({ section }: { section: WeddingSection }) {
  const b = useBuilder(section);
  return section.variant === "receipt" ? <Receipt section={section} b={b} /> : <Chapter section={section} b={b} />;
}

function Chapter({ section, b }: { section: WeddingSection; b: Builder }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="bg-card py-20 md:py-32">
      <div className="mx-auto grid grid-cols-1 max-w-[1440px] gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <div className="md:col-span-5 lg:col-span-5">
          <div className="md:sticky md:top-24">
            {section.photo ? (
              <ArchReveal className="aspect-[4/5] w-full bg-tint md:aspect-[3/4]">
                <Shot photo={section.photo} sizes="(min-width: 1024px) 520px, (min-width: 768px) 40vw, 100vw" />
              </ArchReveal>
            ) : null}
            {section.quote ? (
              <figure className="mt-8 hidden md:block">
                <blockquote className="max-w-[34ch] font-display text-[1.375rem] leading-[1.3]">«{section.quote.text}»</blockquote>
                <figcaption className="mt-3 text-small text-ink-3">
                  {section.quote.author}, {section.quote.date}
                </figcaption>
              </figure>
            ) : null}
          </div>
        </div>

        <div className="md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
          <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em]">
            {section.title}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lead text-ink-2">{section.text}</p>

          <div className="mt-12">
            <Groups section={section} b={b} />
          </div>

          <div className="mt-12 border-t border-ink/70 pt-6">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <p className="text-small text-ink-2">
                Сумма по прайсу
                <br />
                <span className="text-ink-3" aria-live="polite">
                  {counter(b.count).replace(/^./, (ch) => ch.toUpperCase())}
                </span>
              </p>
              <Sum total={b.total} hasFrom={b.hasFrom} className="text-[clamp(3rem,7vw,5.5rem)]" />
            </div>
            <p className="mt-4 max-w-[52ch] text-small text-ink-3">{section.note}</p>

            <CtaRow ctas={section.ctas} className="mt-8" />
            <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-1">
              <CopyButton b={b} className="text-accent decoration-accent/30 hover:decoration-accent" />
              {section.link ? <MoreLink href={section.link.href} label={section.link.label} className="text-small" /> : null}
            </div>
          </div>

          {section.quote ? (
            <figure className="mt-14 md:hidden">
              <blockquote className="font-display text-[1.375rem] leading-[1.3]">«{section.quote.text}»</blockquote>
              <figcaption className="mt-3 text-small text-ink-3">
                {section.quote.author}, {section.quote.date}
              </figcaption>
            </figure>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Receipt({ section, b }: { section: WeddingSection; b: Builder }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="bg-card py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-10">
          <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em] md:col-span-7">
            {section.title}
          </h2>
          <p className="max-w-[40ch] text-lead text-ink-2 md:col-span-5">{section.text}</p>
        </div>

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6">
            <Groups section={section} b={b} />
          </div>

          <div className="md:col-span-6 lg:col-span-5 lg:col-start-8">
            <div className="on-night relative overflow-hidden rounded-[var(--radius-soft)] px-6 pt-8 pb-7 shadow-[0_30px_60px_-30px_rgb(var(--shadow-tint)/0.55)] md:sticky md:top-24 md:px-9 md:pt-10">
              <p aria-hidden className="pointer-events-none absolute -top-8 -right-3 font-display text-[9rem] leading-none tracking-[-0.2em] text-gold/15 select-none">
                BC
              </p>
              <p className="relative flex items-center gap-3 text-small font-semibold text-on-night-2">
                <span aria-hidden className="gold-rule w-6" />
                Ваш свадебный день
              </p>
              <ul className="relative mt-6 min-h-24" aria-live="polite">
                {b.chosen.length === 0 ? <li className="py-2 text-on-night-2">Отметьте, что нужно</li> : null}
                {b.chosen.map((c) => (
                  <li key={c.k} className="receipt-line flex items-baseline gap-3 py-2">
                    <span className="min-w-0">
                      {c.item.name}
                      {c.n > 1 ? <span className="text-on-night-2"> × {c.n}</span> : null}
                    </span>
                    <span aria-hidden className="min-w-6 flex-1 -translate-y-[0.3em] border-b border-dotted border-on-night/35" />
                    <span className="font-display text-[1.15em] font-medium whitespace-nowrap tabular-nums">{formatPrice(c.item.price * c.n, c.item.from)}</span>
                  </li>
                ))}
              </ul>
              <div className="relative mt-6 border-t border-line pt-6">
                <p className="text-small text-on-night-2">Сумма по прайсу, {counter(b.count)}</p>
                <Sum total={b.total} hasFrom={b.hasFrom} className="mt-3 text-[clamp(3.25rem,6vw,5rem)] text-gold" />
                {section.example ? <p className="mt-5 text-small text-on-night-2">{section.example}</p> : null}
                <p className="mt-2 text-small text-on-night-2">{section.note}</p>
                <CtaRow ctas={section.ctas} tone="night" className="mt-7" />
                <CopyButton b={b} className="mt-4 text-on-night decoration-on-night/30 hover:decoration-on-night" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
