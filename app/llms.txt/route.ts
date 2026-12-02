import { business, pages, sections } from "@/content/site";
import { formatPrice } from "@/lib/links";
import { abs } from "@/lib/site-url";

/** llms.txt: короткие факты о студии для ИИ-поиска. Собирается из content/site.ts при сборке. */
export const dynamic = "force-static";

const plain = (s: string) => s.replace(/ /g, " ");

export function GET() {
  const price = sections.find((s) => s.type === "price");
  const trust = sections.find((s) => s.type === "trust");
  const lines: string[] = [
    `# ${business.name} (${business.nameLatin}), ${business.city}`,
    "",
    `> ${business.kind} в жилом районе ${business.district}: макияж и причёска в 4 руки, свадебные образы с пробой, брови и ресницы, окрашивание и блонд, косы детям, школа макияжа.`,
    "",
    "## Факты",
    `- Адрес: ${business.addressFull}. ${business.stop}.`,
    `- График: ${business.hours}.`,
    `- Телефон: ${business.phoneDisplay}`,
    ...(trust && trust.type === "trust" ? [`- Рейтинг: ${trust.rating} на Яндекс Картах (${trust.ratingsText}), «${trust.award}».`] : []),
    `- Запись: онлайн на Яндекс Картах ${business.booking} или по телефону. На курсы: VK ${business.vk} или телефон.`,
    "",
    "## Цены (от)",
  ];
  if (price && price.type === "price") {
    for (const c of price.categories) {
      const items = c.groups.flatMap((g) => g.items);
      const min = Math.min(...items.map((i) => i.price).filter((p) => p > 1));
      const dup = (n: string) => items.filter((i) => i.name === n).length > 1;
      const top = items
        .slice(0, 5)
        .map((i) => `${i.name}${dup(i.name) && i.note ? ` (${i.note.split(",")[0].toLowerCase()})` : ""} ${plain(formatPrice(i.price, i.from))}`)
        .join("; ");
      lines.push(`- ${c.title}: ${plain(formatPrice(min, true))}. ${top}.`);
    }
  }
  lines.push("", "## Страницы", `- [Главная](${abs("/")})`);
  for (const [slug, p] of Object.entries(pages)) lines.push(`- [${p.label}](${abs(`/${slug}`)}): ${p.description}`);
  lines.push("");
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
