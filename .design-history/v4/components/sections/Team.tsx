import type { TeamSection } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";

/** Мастера без портретов: имя и специализация. Тихий блок: тонкая линия сверху вместо фона, внешний шаг как у всех секций. */
export function Team({ section }: { section: TeamSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 border-t border-line pt-10 md:grid-cols-12 md:pt-14">
        <Reveal className="md:col-span-4">
          <h2 id={`${section.id}-title`} className="font-display text-title font-medium tracking-[-0.01em]">
            {section.title}
          </h2>
          <p className="mt-4 max-w-[32ch] text-ink-2">{section.text}</p>
        </Reveal>
        <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2 md:col-span-8">
          {section.people.map((p, i) => (
            <Reveal as="li" key={`${p.name}-${i}`} delay={(i % 2) * 0.05}>
              <p className="font-display text-[1.75rem] leading-tight font-medium">{p.name}</p>
              <p className="mt-1 text-small text-ink-3">{p.role}</p>
            </Reveal>
          ))}
        </ul>
        </div>
      </div>
    </section>
  );
}
