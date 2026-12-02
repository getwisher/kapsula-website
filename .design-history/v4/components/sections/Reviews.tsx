import { ArrowUpRight } from "lucide-react";
import { actions, business, type ReviewsSection } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";
import { ReviewCard } from "@/components/ui/ReviewCard";

/**
 * Отзывы редакционно: один крупной цитатой во всю ширину, остальные двумя колонками.
 * Бизнес-задача: доверие перед записью, ведёт ко всем отзывам на Яндекс Картах.
 */
export function Reviews({ section }: { section: ReviewsSection }) {
  const f = section.featured;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <h2 id={`${section.id}-title`} className="text-small font-medium text-ink-2">
          {section.title}
        </h2>
        <Reveal as="figure" className="mt-6 md:mt-10">
          <blockquote className="max-w-[32ch] font-display text-[clamp(1.75rem,3.4vw,3.125rem)] leading-[1.12] tracking-[-0.02em]">«{f.text}»</blockquote>
          <figcaption className="mt-6 text-small">
            <span className="font-medium">{f.author}</span>
            <span className="text-ink-3">, отзыв на Яндекс Картах, {f.date}</span>
          </figcaption>
        </Reveal>

        <ul className="mt-16 grid gap-x-10 gap-y-10 md:mt-24 md:grid-cols-12">
          {section.reviews.map((r, i) => (
            <Reveal as="li" key={`${r.author}-${i}`} delay={(i % 2) * 0.06} className={i % 2 === 0 ? "md:col-span-5" : "md:col-span-5 md:col-start-7"}>
              <ReviewCard {...r} />
            </Reveal>
          ))}
        </ul>

        <a
          href={business.yandexReviews}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-14 inline-flex min-h-11 items-center gap-2 font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
        >
          {actions.reviews}
          <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
        </a>
      </div>
    </section>
  );
}
