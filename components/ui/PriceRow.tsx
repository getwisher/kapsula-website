import { formatPrice } from "@/lib/links";

type Tone = "paper" | "forest";

const tones: Record<Tone, { line: string; note: string }> = {
  paper: { line: "border-line", note: "text-ink-3" },
  forest: { line: "border-on-forest/15", note: "text-on-forest-2" },
};

/**
 * Одна строка прайса «услуга · цена» для всего сайта (прайс салона и школа).
 * Одинаковые линия снизу и отступ py-4. Выделенная позиция — пудровая плашка того же размера.
 * Крупные ценники блока «Образ» — отдельный осознанный формат, не эта строка.
 */
export function PriceRow({
  name,
  note,
  price,
  from,
  accent,
  time,
  tone = "paper",
}: {
  name: string;
  note?: string;
  price: number;
  from?: boolean;
  accent?: boolean;
  time?: string;
  tone?: Tone;
}) {
  const t = tones[tone];
  return (
    <li
      className={`grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-b py-4 ${
        accent ? "-mx-3 rounded-[var(--radius-soft)] border-transparent bg-tint px-3 md:-mx-4 md:px-4" : t.line
      }`}
    >
      <span className="font-medium">{name}</span>
      <span className="font-display text-[1.15em] font-medium whitespace-nowrap tabular-nums">
        {time ? <span className={`mr-3 text-small font-normal ${t.note}`}>{time}</span> : null}
        {formatPrice(price, from)}
      </span>
      {note ? <span className={`col-span-2 mt-1 max-w-[52ch] text-small ${t.note}`}>{note}</span> : null}
    </li>
  );
}
