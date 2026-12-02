import { ArrowDownRight } from "lucide-react";
import { sections, type CareSection } from "@/content/site";
import { BookButton } from "@/components/ui/Buttons";
import { PriceRow } from "@/components/ui/PriceRow";
import { PriceTabLink } from "@/components/ui/PriceTabLink";
import { Reveal } from "@/components/ui/Reveal";
import { WeeksLine } from "@/components/fx/WeeksLine";

/**
 * Удержание: брови по расписанию (укладка держится 4–6 недель) и цвет, который начинается
 * с консультации колориста за 1 ₽. Без абонементов и скидок: только ритм и честные условия.
 * Бизнес-задача: повторные визиты (LTV) и снижение риска перед дорогим окрашиванием.
 */
export function Care({ section }: { section: CareSection }) {
  const priceId = sections.find((s) => s.type === "price" && !s.hidden)?.id;
  const { brows, color } = section;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="pb-20 md:pb-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="border-t border-line pt-14 md:pt-20">
          <h2 id={`${section.id}-title`} className="max-w-[18ch] font-display text-title font-normal tracking-[-0.02em]">
            {section.title}
          </h2>
        </div>

        <div className="mt-12 grid gap-14 md:mt-16 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05]">{brows.title}</h3>
            <p className="mt-4 max-w-[46ch] text-ink-2">{brows.text}</p>
            <div className="mt-6 max-w-[40rem]">
              <WeeksLine from={brows.weeksFrom} to={brows.weeksTo} />
            </div>
            <figure className="mt-4 max-w-[40ch]">
              <blockquote className="font-display text-[1.375rem] leading-[1.3]">«{brows.quote.text}»</blockquote>
              <figcaption className="mt-3 text-small text-ink-3">
                {brows.quote.author}, {brows.quote.date}
              </figcaption>
            </figure>
            <ul className="mt-10 max-w-[40rem]">
              {brows.items.map((it, i) => (
                <PriceRow key={`${it.name}-${i}`} {...it} />
              ))}
            </ul>
            <BookButton className="mt-8" />
          </div>

          <Reveal className="md:col-span-5">
            <div className="rounded-[var(--radius-soft)] bg-tint px-5 py-8 md:px-8 md:py-10">
              <p aria-hidden className="font-display text-giant font-normal tracking-[-0.05em]">
                1<span className="ml-2 text-[0.5em]">₽</span>
              </p>
              <h3 className="mt-6 font-display text-[clamp(1.75rem,2.6vw,2.25rem)] leading-[1.08]">{color.title}</h3>
              <p className="mt-4 text-ink-2">{color.text}</p>
              <ul className="mt-6">
                {color.items.map((it, i) => (
                  <PriceRow key={`${it.name}-${i}`} {...it} accent={false} />
                ))}
              </ul>
              <p className="mt-6 text-small text-ink-2">{color.note}</p>
              {priceId ? (
                <PriceTabLink
                  href={`#${priceId}`}
                  tab="volosy"
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
                >
                  Все цены на волосы и цвет
                  <ArrowDownRight aria-hidden className="size-4" strokeWidth={1.75} />
                </PriceTabLink>
              ) : null}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
