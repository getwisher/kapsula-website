import { ArrowDownRight } from "lucide-react";
import type { FamilySection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { BookButton, CallButton } from "@/components/ui/Buttons";
import { PriceRow } from "@/components/ui/PriceRow";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";
import { Parallax } from "@/components/fx/Parallax";

/**
 * Глава «Для дочки»: тёплый пудровый блок. Мозаика из семейной съёмки и кос, отзыв Ульяны о сборах
 * трёх поколений, детские услуги и урок «Косички для дочки» для мамы.
 * Бизнес-задача: семейный сегмент (дети, мамы, бабушки) и переход в школу.
 */
export function Family({ section }: { section: FamilySection }) {
  const [family, braids, process] = section.photos;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="bg-tint py-20 md:py-32">
      <div className="mx-auto grid grid-cols-1 max-w-[1440px] gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        {/* Мозаика */}
        <div className="grid grid-cols-6 gap-3 md:col-span-6 md:gap-4">
          <div className="relative col-span-6 aspect-[4/5] overflow-hidden rounded-[var(--radius-soft)] bg-card md:col-span-4 md:row-span-2 md:aspect-auto md:min-h-[36rem]">
            <Parallax amount={5}>
              <Shot photo={family} sizes="(min-width: 768px) 32vw, 100vw" />
            </Parallax>
          </div>
          <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-[var(--radius-soft)] bg-card md:col-span-2 md:aspect-auto">
            <Shot photo={braids} sizes="(min-width: 768px) 16vw, 50vw" />
          </div>
          <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-[var(--radius-soft)] bg-card md:col-span-2 md:aspect-auto">
            <Shot photo={process} sizes="(min-width: 768px) 16vw, 50vw" />
          </div>
        </div>

        {/* Текст */}
        <div className="md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
          <Reveal>
            <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em]">
              {section.title}
            </h2>
            <p className="mt-6 max-w-[42ch] text-lead text-ink-2">{section.text}</p>
          </Reveal>

          <figure className="mt-10 border-l border-gold pl-5">
            <blockquote className="font-display text-[1.25rem] leading-[1.35] md:text-[1.375rem]">«{section.quote.text}»</blockquote>
            <figcaption className="mt-3 text-small text-ink-2">
              {section.quote.author}, семейная фотосессия, {section.quote.date}
            </figcaption>
          </figure>

          <ul className="mt-10">
            {section.items.map((it, i) => (
              <PriceRow key={`${it.name}-${i}`} {...it} />
            ))}
          </ul>

          {section.lesson.href ? (
            <a
              href={section.lesson.href}
              className="group mt-8 flex items-center justify-between gap-6 rounded-[var(--radius-soft)] bg-card px-5 py-4 transition-colors hover:bg-paper"
            >
              <span>
                <span className="block font-medium">Урок {section.lesson.name}</span>
                <span className="mt-0.5 block text-small text-ink-3">{section.lesson.note}</span>
                <span className="mt-2 block text-small font-medium text-accent">{section.lesson.label}</span>
              </span>
              <span className="flex items-center gap-3 font-display text-[1.15em] font-medium whitespace-nowrap tabular-nums">
                {formatPrice(section.lesson.price)}
                <ArrowDownRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" strokeWidth={1.75} />
              </span>
            </a>
          ) : null}

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <BookButton />
            <CallButton />
          </div>
        </div>
      </div>
    </section>
  );
}
