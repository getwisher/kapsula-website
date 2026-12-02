import type { SchoolSection } from "@/content/site";
import { CallButton, VkButton } from "@/components/ui/Buttons";
import { PriceRow } from "@/components/ui/PriceRow";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";

/**
 * Школа — отдельный вход, не смешан с прайсом салона: единственный цветной блок на странице
 * (цвет зелёной стены студии). Запись на курсы через VK или звонок.
 * Зелёная карточка работает как цветной фон секции (как «Образ» и «Отзывы»): внутри py-20/md:py-32,
 * снаружи зазор задают соседние секции.
 */
export function School({ section }: { section: SchoolSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="px-2 sm:px-4">
      <div className="mx-auto max-w-[1440px] rounded-[var(--radius-soft)] bg-forest py-20 text-on-forest md:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-4 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-10">
          <Reveal className="md:col-span-6">
            <h2 id={`${section.id}-title`} className="font-display text-display font-light tracking-[-0.02em]">
              {section.title}
            </h2>
            <p className="mt-6 max-w-[34ch] text-lead text-on-forest-2">{section.lead}</p>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-5 md:col-start-8">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-soft)]">
              <Shot photo={section.photo} sizes="(min-width: 768px) 40vw, 100vw" />
            </div>
          </Reveal>

          <div className="grid gap-12 md:col-span-12 md:mt-8 md:grid-cols-2 md:gap-10">
            {section.groups.map((g, gi) => (
              <Reveal key={g.title} delay={gi * 0.08}>
                <h3 className="flex items-center gap-3 text-small font-semibold text-on-forest-2">
                  <span aria-hidden className="gold-rule w-6" />
                  {g.title}
                </h3>
                <ul className="mt-3 flex flex-col">
                  {g.items.map((it, i) => (
                    <PriceRow key={`${it.name}-${i}`} {...it} tone="forest" />
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>

          <Reveal className="md:col-span-12">
            <p className="max-w-[60ch] text-on-forest-2">{section.note}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <VkButton tone="forest" solid />
              <CallButton tone="forest" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
