import type { AtmosphereSection } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";

/**
 * Атмосфера: слоган студии крупным засечным шрифтом, главное фото интерьера в арке
 * и три кадра студии уступом.
 */
export function Atmosphere({ section }: { section: AtmosphereSection }) {
  const [main, ...rest] = section.photos;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="overflow-hidden py-20 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
        <Reveal className="md:col-span-6 md:self-center">
          <h2 id={`${section.id}-title`} className="font-display text-display font-light tracking-[-0.02em]">
            <span className="block">{section.slogan[0]}</span>
            <span className="block italic">{section.slogan[1]}</span>
          </h2>
          <div className="gold-rule mt-10 w-16" />
          <p className="mt-6 max-w-[40ch] text-lead text-ink-2">{section.text}</p>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-6">
          <div className="arch relative aspect-[1024/915]" style={{ ["--arch-v" as string]: "56%" }}>
            <Shot photo={main} sizes="(min-width: 1024px) 640px, (min-width: 768px) 50vw, 100vw" />
          </div>
        </Reveal>
      </div>

      <ul className="mx-auto mt-12 grid max-w-[1400px] grid-cols-3 gap-3 px-4 sm:gap-4 sm:px-6 md:mt-20 md:grid-cols-12 md:gap-10 lg:px-10">
        {rest.map((p, i) => (
          <Reveal
            as="li"
            key={p.src}
            delay={i * 0.08}
            className={["md:col-span-3 md:col-start-2", "md:col-span-3 md:mt-24", "md:col-span-4 md:-mt-10"][i] ?? "md:col-span-3"}
          >
            <div className="relative aspect-[9/16] overflow-hidden rounded-[var(--radius-soft)] bg-tint md:aspect-[3/4]">
              <Shot photo={p} sizes="(min-width: 768px) 30vw, 33vw" />
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
