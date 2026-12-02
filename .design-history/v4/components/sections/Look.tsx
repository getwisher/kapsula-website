import type { LookSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { BookButton } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";
import { Parallax } from "@/components/fx/Parallax";

/**
 * Глава «У меня событие», вечерний тёмный блок. Слева — ядро студии: образ в четыре руки, две цены крупно,
 * поводы типографским списком. Справа — вечерний портрет в полный рост блока с лёгким параллаксом.
 * Бизнес-задача: главный вход по событийному спросу, ведёт к онлайн-записи.
 */
export function Look({ section }: { section: LookSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="on-night relative overflow-hidden">
      <div className="mx-auto grid grid-cols-1 max-w-[1440px] md:grid-cols-12 md:gap-x-10">
        <div className="px-4 pt-20 pb-16 sm:px-6 md:col-span-7 md:py-32 lg:px-10">
          <Reveal>
            <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em]">
              {section.title}
            </h2>
            <p className="mt-6 max-w-[44ch] text-lead text-on-night-2">{section.text}</p>
          </Reveal>

          <ul className="mt-12 flex flex-col md:mt-16">
            {section.offers.map((o) => (
              <li key={o.name} className="grid grid-cols-[1fr_auto] items-end gap-x-6 border-t border-line py-5 md:py-7">
                <span>
                  <span className="block text-lead font-medium">{o.name}</span>
                  <span className="mt-1 block text-small text-on-night-2">{o.note}</span>
                </span>
                <span className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.9] tabular-nums">{formatPrice(o.price)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-6">
            <BookButton />
          </div>

          <p className="mt-14 text-small text-on-night-2 md:mt-20">Собираем к поводам</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
            {section.events.map((e, i) => (
              <li key={e} className="flex items-baseline gap-6">
                {e}
                {i < section.events.length - 1 ? <span aria-hidden className="inline-block h-px w-8 -translate-y-2 bg-gold" /> : null}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative md:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
            <Parallax amount={7}>
              <Shot photo={section.photo} sizes="(min-width: 768px) 42vw, 100vw" />
            </Parallax>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/85 via-transparent to-transparent md:bg-gradient-to-r md:from-night md:via-transparent" />
          </div>
          <figure className="relative -mt-40 px-4 pb-16 sm:px-6 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:px-10 md:pb-16">
            <blockquote className="max-w-[24ch] font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.2]">«{section.quote.text}»</blockquote>
            <figcaption className="mt-4 text-small text-on-night-2">
              {section.quote.author}, отзыв на Яндекс Картах, {section.quote.date}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
