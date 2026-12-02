import { Plus } from "lucide-react";
import type { FaqSection } from "@/content/site";

/**
 * Вопросы и ответы: нативные <details>, без JavaScript. Ответы есть в HTML целиком (для поиска и ИИ-поиска),
 * тот же текст уходит в разметку FAQPage (lib/jsonld.ts).
 * Бизнес-задача: снять вопросы, из-за которых откладывают запись (цена, сроки, проба, дети, курсы).
 */
export function Faq({ section }: { section: FaqSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-24">
            <h2 id={`${section.id}-title`} className="font-display text-title font-normal tracking-[-0.02em]">
              {section.title}
            </h2>
            <p className="mt-4 max-w-[32ch] text-ink-2">{section.lead}</p>
          </div>
        </div>
        <div className="md:col-span-8">
          {section.items.map((it, i) => (
            <details key={`${it.q}-${i}`} name={`${section.id}-faq`} className="faq group border-b border-line first:border-t">
              <summary className="flex min-h-16 cursor-pointer list-none items-start gap-5 py-5 [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="w-8 shrink-0 pt-1 font-display text-[1.125rem] leading-none text-gold tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 font-display text-[clamp(1.25rem,2vw,1.625rem)] leading-[1.2]">{it.q}</span>
                <Plus aria-hidden className="mt-1 size-5 shrink-0 text-ink-3 transition-transform duration-300 ease-soft group-open:rotate-45" strokeWidth={1.5} />
              </summary>
              <p className="faq-answer max-w-[62ch] pb-6 pl-[3.25rem] text-ink-2">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
