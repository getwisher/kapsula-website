import { ArrowUpRight, Award, Star } from "lucide-react";
import { actions, business, type TrustSection } from "@/content/site";

/**
 * Репутация одной лентой: 5,0, награда, темы отзывов и бегущая строка дословных фраз гостей.
 * Бизнес-задача: снять риск сразу после первого экрана. Стойкость образа — главное повторяющееся доказательство.
 */
export function Trust({ section }: { section: TrustSection }) {
  const quotes = section.quotes;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="pt-16 pb-20 md:pt-24 md:pb-24">
      <h2 id={`${section.id}-title`} className="sr-only">
        Рейтинг, награда и отзывы гостей
      </h2>
      <div className="mx-auto grid grid-cols-1 max-w-[1440px] gap-10 px-4 sm:px-6 md:grid-cols-12 md:items-end md:gap-10 lg:px-10">
        <div className="flex items-end gap-5 md:col-span-5">
          <p className="font-display text-giant font-normal tracking-[-0.05em]">{section.rating}</p>
          <div className="pb-2 md:pb-4">
            <span className="flex text-gold" role="img" aria-label="Пять звёзд из пяти">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} aria-hidden className="size-5 fill-current" strokeWidth={0} />
              ))}
            </span>
            <p className="mt-3 max-w-[18ch] text-small text-ink-2">{section.ratingsText}</p>
          </div>
        </div>

        <div className="flex items-start gap-4 md:col-span-3 md:pb-4">
          <Award aria-hidden className="mt-1 size-7 shrink-0 text-gold" strokeWidth={1.25} />
          <div>
            <p className="font-display text-[1.75rem] leading-[1.05]">{section.award}</p>
            <p className="mt-2 text-small text-ink-2">{section.awardText}</p>
          </div>
        </div>

        <div className="md:col-span-4 md:pb-4">
          <p className="text-small font-medium text-ink-2">{section.topicsTitle}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {section.topics.map((t) => (
              <li key={t.label} className="flex items-baseline gap-1.5">
                <span>{t.label}</span>
                <span className="font-display text-[1.375rem] leading-none tabular-nums text-gold">{t.count}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-small text-ink-3">{section.topicsNote}</p>
          <a
            href={business.yandexReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-small font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
          >
            {actions.reviews}
            <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
          </a>
        </div>
      </div>

      {quotes.length > 0 ? (
        <div className="marquee mt-14 overflow-hidden border-y border-line py-6 md:mt-20 md:py-8">
          {/* Список для чтения, дубль — только для бесконечной ленты */}
          <div className="marquee-track flex w-max">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-baseline">
                {quotes.map((q, i) => (
                  <li key={`${copy}-${i}`} className="flex items-baseline gap-4 pr-12 md:pr-16">
                    <Star aria-hidden className="size-3 shrink-0 -translate-y-1 fill-current text-gold" strokeWidth={0} />
                    <q className="font-display text-[1.5rem] leading-none whitespace-nowrap md:text-[2.125rem]">{q.text}</q>
                    <span className="text-small whitespace-nowrap text-ink-3">{q.author}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
