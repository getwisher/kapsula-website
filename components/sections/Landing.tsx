import { ArrowDownRight, Star } from "lucide-react";
import type { LandingSection } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { CtaRow } from "@/components/ui/Buttons";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { Shot } from "@/components/ui/Shot";
import type { PageCtx } from "./index";

function Crumbs({ page, forest }: { page?: PageCtx; forest: boolean }) {
  return (
    <nav aria-label="Хлебные крошки" className={`rise text-small ${forest ? "text-on-forest-2" : "text-ink-3"}`} style={{ ["--i" as string]: 0 }}>
      <ol className="flex items-center gap-2">
        <li>
          <a href="/" className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current">
            Главная
          </a>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page" className={forest ? "text-on-forest" : "text-ink"}>
          {page?.label}
        </li>
      </ol>
    </nav>
  );
}

/**
 * Первый экран посадочной страницы. bridal (/svadba): светлый, заголовок слева, невеста в золотой арке справа,
 * цены-якоря ведут к конструктору и пробе. atelier (/shkola): зелёный мир школы, развилка путей крупными плашками.
 * Бизнес-задача: сразу ответить «что, где, сколько» и дать главное действие без скролла.
 */
export function Landing({ section, page }: { section: LandingSection; page?: PageCtx }) {
  const forest = section.variant === "atelier";
  const tone = forest ? "forest" : "paper";
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className={`relative isolate ${forest ? "on-forest bg-forest text-on-forest" : ""}`}>
      <SiteHeader path={page?.path ?? "/"} tone={forest ? "forest" : "paper"} />
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 pt-4 pb-16 sm:px-6 md:min-h-[calc(100svh-5rem)] md:grid-cols-12 md:items-center md:gap-10 md:pt-0 md:pb-16 lg:px-10">
        <div className="order-2 flex flex-col md:order-none md:col-span-7">
          <Crumbs page={page} forest={forest} />
          <h1 id={`${section.id}-title`} className="mt-6 font-display text-[clamp(2.5rem,6.4vw,6rem)] leading-[0.98] font-normal tracking-[-0.03em]">
            <span className="line-mask line-up">
              <span style={{ ["--i" as string]: 0 }}>{section.title}</span>
            </span>
          </h1>
          <p className={`rise mt-6 max-w-[46ch] text-lead ${forest ? "text-on-forest-2" : "text-ink-2"}`} style={{ ["--i" as string]: 1 }}>
            {section.lead}
          </p>
          <p className={`rise mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-small font-medium ${forest ? "text-on-forest-2" : "text-ink-2"}`} style={{ ["--i" as string]: 1 }}>
            <span className="flex text-gold" aria-hidden>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="size-3.5 fill-current" strokeWidth={0} />
              ))}
            </span>
            {section.trust}
          </p>

          <ul className={`rise order-2 mt-8 grid gap-3 md:order-1 md:mt-10 ${section.prices.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`} style={{ ["--i" as string]: 2 }}>
            {section.prices.map((p) => {
              const body = (
                <>
                  <span className="block font-medium">{p.name}</span>
                  {p.note ? <span className={`mt-0.5 block text-small ${forest ? "text-on-forest-2" : "text-ink-3"}`}>{p.note}</span> : null}
                  <span className="mt-4 flex items-end justify-between gap-3">
                    <span className={`font-display text-[clamp(1.75rem,2.6vw,2.375rem)] leading-none tabular-nums ${forest ? "text-gold" : ""}`}>{formatPrice(p.price, p.from)}</span>
                    {p.href ? <ArrowDownRight aria-hidden className="size-5 shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" strokeWidth={1.5} /> : null}
                  </span>
                </>
              );
              const cls = `group flex h-full flex-col justify-between rounded-[var(--radius-soft)] border px-4 py-4 transition-colors ${
                forest ? "border-on-forest/20 hover:border-gold/70" : "border-line bg-card/60 hover:border-gold"
              }`;
              return (
                <li key={p.name}>
                  {p.href ? (
                    <a href={p.href} className={cls}>
                      {body}
                    </a>
                  ) : (
                    <div className={cls}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="rise order-1 mt-8 md:order-2 md:mt-10" style={{ ["--i" as string]: 3 }}>
            <CtaRow ctas={section.ctas} tone={tone} />
            {section.note ? <p className={`mt-4 text-small ${forest ? "text-on-forest-2" : "text-ink-3"}`}>{section.note}</p> : null}
          </div>
        </div>

        <div className="order-1 md:order-none md:col-span-5">
          <div className="relative mx-auto w-full md:w-[min(100%,calc(70svh*0.75))]">
            <div aria-hidden className="arch-frame frame-in hidden md:block" />
            <div className="mirror-open relative h-[clamp(150px,26svh,240px)] overflow-hidden rounded-[999px_999px_12px_12px] bg-tint md:aspect-[3/4] md:h-auto">
              <Shot photo={section.photo} eager sizes="(min-width: 1024px) 480px, (min-width: 768px) 40vw, 90vw" className="settle" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
