import { Phone } from "lucide-react";
import { actions, business, nav, sections } from "@/content/site";
import { telLink } from "@/lib/links";
import { Monogram } from "./Monogram";

/** Шапка первого экрана. Не липкая: на десктопе после первого экрана появляется StickyBar, на мобиле запись держит нижний док. */
export function SiteHeader() {
  const visibleIds = new Set(sections.filter((s) => !s.hidden).map((s) => s.id));
  const items = nav.filter((n) => visibleIds.has(n.href.replace(/^#/, "")));
  const price = items.find((n) => n.href === "#ceny");

  return (
    <header className="relative z-20 text-ink">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 md:h-20 lg:px-10">
        <a href="#top" aria-label={`${business.name}, в начало`} className="shrink-0">
          <Monogram />
        </a>
        <nav aria-label="Разделы" className="hidden xl:block">
          <ul className="flex items-center gap-7 text-small font-medium">
            {items.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="whitespace-nowrap underline decoration-transparent underline-offset-8 transition-colors duration-300 hover:decoration-gold">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          {price ? (
            <a href={price.href} className="inline-flex min-h-11 items-center px-3 text-small font-medium xl:hidden">
              {price.label}
            </a>
          ) : null}
          <a
            href={telLink}
            aria-label={`${actions.call}: ${business.phoneDisplay}`}
            className="inline-flex size-11 items-center justify-center rounded-full border border-ink/20 md:hidden"
          >
            <Phone aria-hidden className="size-[18px]" strokeWidth={1.5} />
          </a>
          <a href={telLink} className="hidden text-small font-medium whitespace-nowrap tabular-nums md:inline">
            {business.phoneDisplay}
          </a>
        </div>
      </div>
    </header>
  );
}
