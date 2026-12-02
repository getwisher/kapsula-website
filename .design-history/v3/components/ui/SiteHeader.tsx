import { Phone } from "lucide-react";
import { actions, business, nav, sections } from "@/content/site";
import { telLink } from "@/lib/links";
import { Monogram } from "./Monogram";

/** Шапка поверх первого экрана. Не липкая: на мобиле запись держит нижний док. */
export function SiteHeader() {
  const visibleIds = new Set(sections.filter((s) => !s.hidden).map((s) => s.id));
  const items = nav.filter((n) => visibleIds.has(n.href.replace(/^#/, "")));
  const price = items.find((n) => n.href === "#ceny");

  return (
    <header className="absolute inset-x-0 top-0 z-20 text-on-photo md:text-ink">
      <div className="mx-auto flex h-18 max-w-[1400px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <a href="#top" aria-label={`${business.name}, в начало`} className="shrink-0">
          <Monogram />
        </a>
        <nav aria-label="Разделы" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-small font-medium">
            {items.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="transition-opacity duration-300 hover:opacity-60">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          {price ? (
            <a href={price.href} className="inline-flex min-h-11 items-center px-3 text-small font-medium lg:hidden">
              {price.label}
            </a>
          ) : null}
          <a
            href={telLink}
            aria-label={`${actions.call}: ${business.phoneDisplay}`}
            className="inline-flex size-11 items-center justify-center rounded-full border border-current/30 md:hidden"
          >
            <Phone aria-hidden className="size-[18px]" strokeWidth={1.5} />
          </a>
          <a href={telLink} className="hidden text-small font-medium tabular-nums md:inline">
            {business.phoneDisplay}
          </a>
        </div>
      </div>
    </header>
  );
}
