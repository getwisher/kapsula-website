import type { GiftSection } from "@/content/site";
import { CallButton, VkButton } from "@/components/ui/Buttons";
import { Shot } from "@/components/ui/Shot";

/**
 * Подарочный сертификат: короткий блок без цифр (номиналы студия называет сама), монограмма как печать.
 * Бизнес-задача: подарочный спрос, ведёт на звонок и VK.
 */
export function Gift({ section }: { section: GiftSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="px-2 pb-20 sm:px-4 md:pb-32">
      <div className="relative mx-auto grid max-w-[1440px] overflow-hidden rounded-[var(--radius-soft)] bg-card md:grid-cols-12">
        <div className="relative aspect-[16/10] md:col-span-5 md:aspect-auto md:min-h-[26rem]">
          <Shot photo={section.photo} sizes="(min-width: 768px) 40vw, 100vw" />
        </div>
        <div className="relative px-5 py-10 sm:px-8 md:col-span-7 md:px-12 md:py-16 lg:px-16">
          <p aria-hidden className="pointer-events-none absolute -top-6 right-4 font-display text-[clamp(8rem,18vw,16rem)] leading-none tracking-[-0.2em] text-gold/15 select-none md:right-10">
            BC
          </p>
          <h2 id={`${section.id}-title`} className="relative max-w-[14ch] font-display text-title font-normal tracking-[-0.02em]">
            {section.title}
          </h2>
          <p className="relative mt-5 max-w-[42ch] text-lead text-ink-2">{section.text}</p>
          <div className="relative mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <CallButton />
            <VkButton />
          </div>
        </div>
      </div>
    </section>
  );
}
