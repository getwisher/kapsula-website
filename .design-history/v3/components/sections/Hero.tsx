import { Star } from "lucide-react";
import type { HeroSection } from "@/content/site";
import { BookButton, CallButton } from "@/components/ui/Buttons";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { Shot } from "@/components/ui/Shot";

/**
 * Первый экран. Мобила: портрет во весь экран, текст на затемнении снизу.
 * Десктоп: текст слева, справа главное фото в арке (как зеркала студии) и второе фото внахлёст.
 */
export function Hero({ section }: { section: HeroSection }) {
  const [main, second] = section.photos;
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="relative isolate">
      <SiteHeader />
      <div className="relative flex min-h-[100svh] flex-col justify-end md:mx-auto md:grid md:min-h-0 md:max-w-[1400px] md:grid-cols-12 md:items-center md:gap-10 md:px-6 md:pt-28 md:pb-20 lg:px-10">
        {/* Фото */}
        <div className="absolute inset-0 -z-10 md:relative md:inset-auto md:z-0 md:col-span-6 md:col-start-7 md:row-start-1 lg:col-span-5 lg:col-start-8">
          <div className="absolute inset-0 overflow-hidden md:relative md:aspect-[3/4] md:w-full arch-md">
            <Shot photo={main} eager sizes="(min-width: 1024px) 520px, (min-width: 768px) 50vw, 100vw" className="settle" />
            <div aria-hidden className="scrim-bottom absolute inset-0 md:hidden" />
            <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[rgb(var(--scrim)/0.55)] to-transparent md:hidden" />
          </div>
          <div className="absolute -bottom-8 -left-14 hidden aspect-[3/4] w-[38%] overflow-hidden rounded-[var(--radius-soft)] border-[6px] border-paper shadow-[0_24px_48px_-24px_rgb(var(--shadow-tint)/0.5)] md:block lg:-left-20">
            <Shot photo={second} sizes="220px" />
          </div>
        </div>

        {/* Текст */}
        <div className="relative px-4 pt-40 pb-10 text-on-photo sm:px-6 md:col-span-6 md:col-start-1 md:row-start-1 md:p-0 md:text-ink">
          <p className="rise flex flex-wrap items-center gap-x-2 gap-y-1 text-small font-medium" style={{ ["--i" as string]: 0 }}>
            <span className="flex text-on-photo md:text-gold" aria-hidden>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="size-3.5 fill-current" strokeWidth={0} />
              ))}
            </span>
            {section.eyebrow}
          </p>
          <h1
            id={`${section.id}-title`}
            className="rise mt-5 max-w-[12ch] font-display text-display font-medium tracking-[-0.02em]"
            style={{ ["--i" as string]: 1 }}
          >
            {section.title}
          </h1>
          <p className="rise mt-6 max-w-[40ch] text-lead opacity-90 md:text-ink-2 md:opacity-100" style={{ ["--i" as string]: 2 }}>
            {section.lead}
          </p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ ["--i" as string]: 3 }}>
            <BookButton />
            <span className="md:hidden">
              <CallButton tone="photo" />
            </span>
            <span className="hidden md:inline-flex">
              <CallButton tone="paper" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
