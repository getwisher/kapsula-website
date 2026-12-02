import type { HeroSection } from "@/content/site";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { HeroStage } from "@/components/ui/HeroStage";

/**
 * Первый экран — «зеркало». Крупный заголовок, вопрос «Какой у вас повод?» и четыре пути по сайту.
 * Справа (на мобиле сверху) арка-зеркало: в ней кадр выбранного повода.
 * Бизнес-задача: сразу развести посетителя по намерению (событие, обновиться, для дочки, научиться) и дать запись.
 */
export function Hero({ section }: { section: HeroSection }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="relative isolate">
      <SiteHeader />
      <HeroStage section={section} />
    </section>
  );
}
