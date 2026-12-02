import type { AtmosphereSection } from "@/content/site";
import { Shot } from "@/components/ui/Shot";
import { ArchReveal } from "@/components/fx/ArchReveal";
import { RiseLines } from "@/components/fx/RiseLines";

/**
 * Атмосфера, второй вечерний блок: слоган студии крупно, неоновая стена в арке, которая раскрывается по скроллу,
 * три кадра интерьера и отзывы тех, кто возвращается.
 * Бизнес-задача: лояльность («приходят однажды, остаются навсегда») и снятие барьера «ехать в Заозёрный».
 */
export function Atmosphere({ section }: { section: AtmosphereSection }) {
  const [main, ...rest] = section.photos;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="on-night overflow-hidden py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <h2 id={`${section.id}-title`} className="font-display text-[clamp(2.75rem,8.4vw,8.5rem)] leading-[0.92] font-normal tracking-[-0.035em]">
          <RiseLines lines={section.slogan} />
        </h2>

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <ArchReveal className="aspect-[1024/915] w-full bg-night-2">
              <Shot photo={main} sizes="(min-width: 1024px) 760px, (min-width: 768px) 58vw, 100vw" />
            </ArchReveal>
          </div>
          <div className="flex flex-col justify-between gap-12 md:col-span-4 md:col-start-9">
            <p className="max-w-[34ch] text-lead text-on-night-2">{section.text}</p>
            <ul className="flex flex-col gap-8">
              {section.loyalty.map((q, i) => (
                <li key={`${q.author}-${i}`}>
                  <figure className="border-t border-line pt-5">
                    <blockquote className="font-display text-[1.25rem] leading-[1.35]">«{q.text}»</blockquote>
                    <figcaption className="mt-3 text-small text-on-night-2">
                      {q.author}, {q.date}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-3 gap-3 sm:gap-4 md:mt-20 md:grid-cols-12 md:gap-10">
          {rest.map((p, i) => (
            <li key={p.src} className={["md:col-span-3", "md:col-span-3 md:mt-20", "md:col-span-4 md:col-start-9 md:-mt-10"][i] ?? "md:col-span-3"}>
              <div className="relative aspect-[9/16] overflow-hidden rounded-[var(--radius-soft)] bg-night-2 md:aspect-[3/4]">
                <Shot photo={p} sizes="(min-width: 768px) 30vw, 33vw" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
