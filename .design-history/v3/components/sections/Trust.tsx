import { ArrowUpRight, Award, Star } from "lucide-react";
import { actions, business, type TrustSection } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";

/** Репутация крупно: главный аргумент студии. Слева цифра и награда, справа о чём пишут. */
export function Trust({ section }: { section: TrustSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <Reveal className="md:col-span-6 lg:col-span-5">
          <h2 id={`${section.id}-title`} className="sr-only">
            Рейтинг и награда
          </h2>
          <div className="flex items-end gap-5">
            <p className="font-display text-[clamp(7rem,22vw,13rem)] leading-[0.78] font-light tracking-[-0.05em]">{section.rating}</p>
            <div className="pb-3">
              <span className="flex text-gold" aria-label="Пять звёзд из пяти">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} aria-hidden className="size-5 fill-current" strokeWidth={0} />
                ))}
              </span>
              <p className="mt-3 max-w-[16ch] text-small text-ink-2">{section.ratingsText}</p>
            </div>
          </div>

          <div className="gold-rule mt-12 w-16" />
          <div className="mt-6 flex items-start gap-4">
            <Award aria-hidden className="mt-1 size-7 shrink-0 text-gold" strokeWidth={1.25} />
            <div>
              <p className="font-display text-title font-medium tracking-[-0.01em]">{section.award}</p>
              <p className="mt-3 max-w-[40ch] text-ink-2">{section.awardText}</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8 md:self-end">
          <h3 className="text-lead font-medium">{section.topicsTitle}</h3>
          <ul className="mt-6 border-t border-line">
            {section.topics.map((t) => (
              <li key={t.label} className="flex items-baseline justify-between gap-6 py-3">
                <span>{t.label}</span>
                <span className="font-display text-[2rem] leading-none font-medium tabular-nums">{t.count}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-small text-ink-3">{section.topicsNote}</p>
          <a
            href={business.yandexReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-11 items-center gap-2 font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
          >
            {actions.reviews}
            <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
