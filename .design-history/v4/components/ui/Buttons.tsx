import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { actions, business } from "@/content/site";
import { telLink } from "@/lib/links";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 text-body font-medium transition-[transform,background-color,color,border-color] duration-300 ease-soft active:scale-[0.98]";

type Tone = "paper" | "photo" | "forest";

const outline: Record<Tone, string> = {
  paper: "border border-ink/20 text-ink hover:border-ink/50",
  photo: "border border-on-photo/40 text-on-photo hover:border-on-photo/80",
  forest: "border border-on-forest/30 text-on-forest hover:border-on-forest/70",
};

/** Главное действие сайта: онлайн-запись на Яндекс Картах. Одна подпись на всём сайте. */
export function BookButton({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  // compact — для закреплённой шапки: ниже и уже, та же подпись и тот же цвет
  const size = compact ? base.replace("min-h-12", "min-h-11").replace("px-6", "px-5").replace("text-body", "text-small") : base;
  return (
    <a
      href={business.booking}
      target="_blank"
      rel="noopener noreferrer"
      className={`${size} bg-accent text-on-accent hover:bg-accent-deep ${className}`}
    >
      <CalendarCheck aria-hidden className={compact ? "size-4" : "size-5"} strokeWidth={1.5} />
      {actions.book}
    </a>
  );
}

export function CallButton({ tone = "paper", showNumber = false, className = "" }: { tone?: Tone; showNumber?: boolean; className?: string }) {
  return (
    <a href={telLink} aria-label={`${actions.call}: ${business.phoneDisplay}`} className={`${base} ${outline[tone]} ${className}`}>
      <Phone aria-hidden className="size-5" strokeWidth={1.5} />
      {showNumber ? business.phoneDisplay : actions.call}
    </a>
  );
}

export function VkButton({ tone = "paper", solid = false, className = "" }: { tone?: Tone; solid?: boolean; className?: string }) {
  const look = solid && tone === "forest" ? "bg-on-forest text-forest hover:bg-on-forest/90" : outline[tone];
  return (
    <a href={business.vk} target="_blank" rel="noopener noreferrer" className={`${base} ${look} ${className}`}>
      <MessageCircle aria-hidden className="size-5" strokeWidth={1.5} />
      {actions.vk}
    </a>
  );
}
