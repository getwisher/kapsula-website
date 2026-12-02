import { ArrowUpRight, CalendarCheck, MapPin, MessageCircle, Phone } from "lucide-react";
import { actions, business, type Cta } from "@/content/site";
import { telLink } from "@/lib/links";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 text-body font-medium transition-[transform,background-color,color,border-color] duration-300 ease-soft active:scale-[0.98]";

export type Tone = "paper" | "photo" | "forest" | "night";

const outline: Record<Tone, string> = {
  paper: "border border-ink/20 text-ink hover:border-ink/50",
  photo: "border border-on-photo/40 text-on-photo hover:border-on-photo/80",
  forest: "border border-on-forest/30 text-on-forest hover:border-on-forest/70",
  night: "border border-on-night/30 text-on-night hover:border-on-night/70",
};

/** Сплошная (главная) кнопка на своём фоне. */
const solid: Record<Tone, string> = {
  paper: "bg-accent text-on-accent hover:bg-accent-deep",
  photo: "bg-accent text-on-accent hover:bg-accent-deep",
  forest: "bg-on-forest text-forest hover:bg-on-forest/90",
  night: "bg-on-night text-night hover:bg-on-night/90",
};

/** Главное действие сайта: онлайн-запись на Яндекс Картах. label — уточнение («Записаться на пробу»), ссылка та же. */
export function BookButton({
  className = "",
  compact = false,
  label,
  tone = "paper",
  ghost = false,
}: {
  className?: string;
  compact?: boolean;
  label?: string;
  tone?: Tone;
  ghost?: boolean;
}) {
  // compact — для закреплённой шапки: ниже и уже, тот же цвет
  const size = compact ? base.replace("min-h-12", "min-h-11").replace("px-6", "px-5").replace("text-body", "text-small") : base;
  return (
    <a
      href={business.booking}
      target="_blank"
      rel="noopener noreferrer"
      data-goal="book"
      className={`${size} ${ghost ? outline[tone] : solid[tone]} ${className}`}
    >
      <CalendarCheck aria-hidden className={compact ? "size-4" : "size-5"} strokeWidth={1.5} />
      {label || actions.book}
    </a>
  );
}

export function CallButton({ tone = "paper", showNumber = false, className = "", label }: { tone?: Tone; showNumber?: boolean; className?: string; label?: string }) {
  return (
    <a href={telLink} data-goal="call" aria-label={`${label || actions.call}: ${business.phoneDisplay}`} className={`${base} ${outline[tone]} ${className}`}>
      <Phone aria-hidden className="size-5" strokeWidth={1.5} />
      {showNumber ? business.phoneDisplay : label || actions.call}
    </a>
  );
}

export function VkButton({ tone = "paper", solid: isSolid = false, className = "", label }: { tone?: Tone; solid?: boolean; className?: string; label?: string }) {
  return (
    <a href={business.vk} target="_blank" rel="noopener noreferrer" data-goal="vk" className={`${base} ${isSolid ? solid[tone] : outline[tone]} ${className}`}>
      <MessageCircle aria-hidden className="size-5" strokeWidth={1.5} />
      {label || actions.vk}
    </a>
  );
}

export function RouteButton({ tone = "paper", className = "", label }: { tone?: Tone; className?: string; label?: string }) {
  return (
    <a href={business.yandexRoute} target="_blank" rel="noopener noreferrer" data-goal="route" className={`${base} ${outline[tone]} ${className}`}>
      <MapPin aria-hidden className="size-5" strokeWidth={1.5} />
      {label || actions.route}
    </a>
  );
}

/**
 * Ряд кнопок из данных секции (`ctas`). Первая кнопка главная (сплошная), остальные контурные.
 * showNumber — у кнопки звонка показать номер вместо слова.
 */
export function CtaRow({ ctas, tone = "paper", className = "", showNumber = false }: { ctas: Cta[]; tone?: Tone; className?: string; showNumber?: boolean }) {
  if (ctas.length === 0) return null;
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap ${className}`}>
      {ctas.map((c, i) => {
        const key = `${c.action}-${i}`;
        const primary = i === 0;
        switch (c.action) {
          case "book":
            return <BookButton key={key} label={c.label} tone={tone} ghost={!primary} />;
          case "call":
            return <CallButton key={key} label={c.label} tone={tone} showNumber={showNumber} />;
          case "vk":
            return <VkButton key={key} label={c.label} tone={tone} solid={primary} />;
          case "route":
            return <RouteButton key={key} label={c.label} tone={tone} />;
        }
      })}
    </div>
  );
}

/** Ссылка-переход на другую страницу или главу: «Всё о свадебном дне». */
export function MoreLink({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  return (
    <a
      href={href}
      className={`group inline-flex min-h-11 items-center gap-2 font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent ${className}`}
    >
      {label}
      <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.75} />
    </a>
  );
}
