import { ArrowUpRight } from "lucide-react";
import { actions, business, type ReviewsSection } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";
import { MoreReviews } from "@/components/ui/MoreReviews";
import { ReviewCard } from "@/components/ui/ReviewCard";

/** Отзывы: один крупно с фото семейной съёмки, остальные колонками. На мобиле сначала 4, остальные по кнопке. */
export function Reviews({ section }: { section: ReviewsSection }) {
  const f = section.featured;
  const first = section.reviews.slice(0, 4);
  const rest = section.reviews.slice(4);

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="bg-card py-20 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <div className="md:col-span-5">
          <Reveal>
            <h2 id={`${section.id}-title`} className="font-display text-title font-medium tracking-[-0.01em]">
              {section.title}
            </h2>
          </Reveal>
          <Reveal as="figure" delay={0.05} className="mt-10 md:sticky md:top-24">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-soft)] bg-tint">
              <Shot photo={f.photo} sizes="(min-width: 1024px) 520px, (min-width: 768px) 40vw, 100vw" />
            </div>
            <blockquote className="mt-6 font-display text-[1.75rem] leading-[1.2] font-medium italic">«{f.text}»</blockquote>
            <figcaption className="mt-4 text-small text-ink-3">
              {f.author}, {f.date}
            </figcaption>
          </Reveal>
        </div>

        <div className="md:col-span-6 md:col-start-7 md:pt-4">
          <ul className="grid gap-x-10 gap-y-10 lg:grid-cols-2">
            {first.map((r, i) => (
              <Reveal as="li" key={`${r.author}-${i}`} delay={(i % 2) * 0.06}>
                <ReviewCard {...r} />
              </Reveal>
            ))}
            <MoreReviews reviews={rest} />
          </ul>
          <a
            href={business.yandexReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-12 inline-flex min-h-11 items-center gap-2 font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
          >
            {actions.reviews}
            <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
          </a>
        </div>
      </div>
    </section>
  );
}
