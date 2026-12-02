import type { OffersSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { CtaRow } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";

/**
 * Набор предложений школы.
 * cards — уроки «для себя»: фото слева, карточки с крупной ценой справа (низкий порог входа).
 * list — «для практикующих мастеров»: тихий список на зелёном, фото сбоку.
 */
export function Offers({ section }: { section: OffersSection }) {
  return section.variant === "list" ? <List section={section} /> : <Cards section={section} />;
}

function Cards({ section }: { section: OffersSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-20 py-20 md:py-32">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        {section.photo ? (
          <div className="md:col-span-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[999px_999px_12px_12px] bg-tint md:sticky md:top-24">
              <Shot photo={section.photo} sizes="(min-width: 768px) 30vw, 100vw" />
            </div>
          </div>
        ) : null}
        <div className={section.photo ? "md:col-span-7 md:col-start-6" : "md:col-span-12"}>
          <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em]">
            {section.title}
          </h2>
          <p className="mt-6 max-w-[48ch] text-lead text-ink-2">{section.lead}</p>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2">
            {section.items.map((it, i) => (
              <Reveal
                as="li"
                key={`${it.name}-${i}`}
                delay={i * 0.06}
                className={`flex flex-col justify-between rounded-[var(--radius-soft)] border border-line bg-card px-5 py-6 ${i === section.items.length - 1 && section.items.length % 2 === 1 ? "sm:col-span-2 sm:bg-tint sm:border-transparent" : ""}`}
              >
                <div>
                  <p className="font-display text-[1.75rem] leading-tight">{it.name}</p>
                  {it.note ? <p className="mt-2 max-w-[44ch] text-small text-ink-2">{it.note}</p> : null}
                </div>
                {it.price ? <p className="mt-8 font-display text-[clamp(2.25rem,3.4vw,3rem)] leading-none tabular-nums">{formatPrice(it.price, it.from)}</p> : null}
              </Reveal>
            ))}
          </ul>
          {section.note ? <p className="mt-6 text-small text-ink-3">{section.note}</p> : null}
          <CtaRow ctas={section.ctas} className="mt-10" />
        </div>
      </div>
    </section>
  );
}

function List({ section }: { section: OffersSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="on-forest scroll-mt-20 bg-forest py-20 text-on-forest md:py-28">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-6 md:grid-cols-12 md:items-center md:gap-10 lg:px-10">
        <div className="md:col-span-7">
          <h2 id={`${section.id}-title`} className="font-display text-title font-normal tracking-[-0.02em]">
            {section.title}
          </h2>
          <p className="mt-4 max-w-[46ch] text-on-forest-2">{section.lead}</p>
          <ul className="mt-8">
            {section.items.map((it, i) => (
              <li key={`${it.name}-${i}`} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-b border-on-forest/15 py-4">
                <span className="font-medium">{it.name}</span>
                <span className="font-display text-[1.15em] font-medium whitespace-nowrap tabular-nums">{it.price ? formatPrice(it.price, it.from) : ""}</span>
                {it.note ? <span className="col-span-2 mt-1 max-w-[52ch] text-small text-on-forest-2">{it.note}</span> : null}
              </li>
            ))}
          </ul>
          {section.note ? <p className="mt-6 text-small text-on-forest-2">{section.note}</p> : null}
          <CtaRow ctas={section.ctas} tone="forest" className="mt-8" />
        </div>
        {section.photo ? (
          <div className="md:col-span-4 md:col-start-9">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-soft)] bg-on-forest/5">
              <Shot photo={section.photo} sizes="(min-width: 768px) 30vw, 100vw" />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
