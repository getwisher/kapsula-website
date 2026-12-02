import { ArrowUpRight, Star } from "lucide-react";
import { business, type TeamSection } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";

const ratingsWord = (n: number) =>
  n % 10 === 1 && n % 100 !== 11 ? "оценка" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "оценки" : "оценок";

/**
 * Мастера с портретами, должностями и рейтингами из онлайн-записи студии.
 * Первый в списке (руководитель) крупно, как главная фотография разворота; остальные сеткой.
 * Бизнес-задача: доверие к конкретным людям и переход к записи с выбором мастера.
 */
export function Team({ section }: { section: TeamSection }) {
  const [lead, ...rest] = section.people;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 border-t border-line pt-10 md:grid-cols-12 md:items-end md:gap-10 md:pt-14">
          <h2 id={`${section.id}-title`} className="font-display text-title font-normal tracking-[-0.02em] md:col-span-7">
            {section.title}
          </h2>
          <div className="md:col-span-5">
            <p className="max-w-[40ch] text-ink-2">{section.text}</p>
            <a
              href={business.bookingMaster}
              target="_blank"
              rel="noopener noreferrer"
              data-goal="book"
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
            >
              {section.pickLabel}
              <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
            </a>
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-16 md:grid-cols-4 md:gap-x-6 md:gap-y-12">
          {lead ? (
            <Reveal as="li" className="col-span-2 md:row-span-2">
              <Person p={lead} big />
            </Reveal>
          ) : null}
          {rest.map((p, i) => (
            <Reveal as="li" key={`${p.name}-${i}`} delay={(i % 4) * 0.05}>
              <Person p={p} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Person({ p, big = false }: { p: TeamSection["people"][number]; big?: boolean }) {
  return (
    <figure className="flex h-full flex-col">
      <div className={`relative overflow-hidden rounded-[var(--radius-soft)] bg-tint ${big ? "aspect-[4/5] md:aspect-auto md:min-h-0 md:flex-1" : "aspect-[4/5]"}`}>
        <Shot photo={p.photo} sizes={big ? "(min-width: 768px) 46vw, 100vw" : "(min-width: 768px) 22vw, 50vw"} />
      </div>
      <figcaption className="mt-4">
        <span className={`block font-display leading-tight ${big ? "text-[clamp(1.75rem,3vw,2.5rem)]" : "text-[1.375rem]"}`}>{p.name}</span>
        <span className="mt-1 block text-small text-ink-2">{p.role}</span>
        <span className="mt-2 flex items-center gap-1.5 text-small text-ink-3 tabular-nums">
          <Star aria-hidden className="size-3.5 fill-current text-gold" strokeWidth={0} />
          <span className="font-medium text-ink">{p.rating}</span>
          <span>
            · {p.ratings} {ratingsWord(p.ratings)} в онлайн-записи
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
