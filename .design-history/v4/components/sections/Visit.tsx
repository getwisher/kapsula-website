import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { actions, business, type VisitSection } from "@/content/site";
import { BookButton, CallButton, VkButton } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";

/** Финал: запись и дорога. Все каналы связи в одном месте, без форм. */
export function Visit({ section }: { section: VisitSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto grid grid-cols-1 max-w-[1440px] gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <div className="md:col-span-7">
          <Reveal>
            <h2 id={`${section.id}-title`} className="font-display text-display font-normal tracking-[-0.03em]">
              {section.title}
            </h2>
            <p className="mt-6 max-w-[40ch] text-lead text-ink-2">{section.text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <BookButton />
              <CallButton showNumber />
              <VkButton />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="mt-14 grid gap-8 sm:grid-cols-2">
            <div className="flex gap-4">
              <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.5} />
              <div>
                <p className="font-medium">
                  {business.city}, {business.district}
                  <br />
                  {business.address}
                </p>
                <p className="mt-1 text-small text-ink-3">{business.stop}</p>
                <a
                  href={business.yandexRoute}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
                >
                  {actions.route}
                  <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.5} />
              <p className="font-medium">{business.hours}</p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <dl className="mt-14 grid gap-x-10 gap-y-6 border-t border-line pt-8 sm:grid-cols-2">
              {section.facts.map((f) => (
                <div key={f.title}>
                  <dt className="text-small font-semibold text-ink-3">{f.title}</dt>
                  <dd className="mt-1">{f.text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="hidden md:col-span-4 md:col-start-9 md:block">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-soft)] bg-tint md:sticky md:top-24">
            <Shot photo={section.photo} sizes="(min-width: 768px) 33vw, 100vw" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
