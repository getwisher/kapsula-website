import type { LookSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { BookButton } from "@/components/ui/Buttons";
import { Gallery } from "@/components/ui/Gallery";
import { Reveal } from "@/components/ui/Reveal";

/** Ядро студии: образ в четыре руки. Текст и цены сверху, лента образов во всю ширину, цитата гостьи. */
export function Look({ section }: { section: LookSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="bg-card py-20 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <Reveal className="md:col-span-6">
          <h2 id={`${section.id}-title`} className="font-display text-title font-medium tracking-[-0.01em]">
            {section.title}
          </h2>
          <p className="mt-6 max-w-[44ch] text-lead text-ink-2">{section.text}</p>
          <p className="mt-6 max-w-[44ch] text-ink-3">{section.events}</p>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-5 md:col-start-8 md:self-end">
          <ul className="flex flex-col gap-6">
            {section.offers.map((o) => (
              <li key={o.name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-t border-line pt-5">
                <span className="text-lead font-medium">{o.name}</span>
                <span className="font-display text-[2.25rem] leading-none font-medium tabular-nums">{formatPrice(o.price)}</span>
                <span className="col-span-2 mt-2 text-small text-ink-3">{o.note}</span>
              </li>
            ))}
          </ul>
          <BookButton className="mt-8" />
        </Reveal>
      </div>

      <div className="mt-16 md:mt-24">
        <Gallery photos={section.photos} label="Образы, сделанные в студии" />
      </div>

      <div className="mx-auto mt-16 max-w-[1400px] px-4 sm:px-6 md:mt-24 lg:px-10">
        <Reveal as="figure" className="md:ml-[calc(100%/12*3)] md:max-w-[36ch]">
          <blockquote className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.15] font-medium italic">
            «{section.quote.text}»
          </blockquote>
          <figcaption className="mt-5 text-small text-ink-3">
            {section.quote.author}, отзыв на Яндекс Картах, {section.quote.date}
          </figcaption>
        </Reveal>
      </div>
    </section>
  );
}
