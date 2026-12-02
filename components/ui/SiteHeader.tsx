import { Phone } from "lucide-react";
import { actions, business } from "@/content/site";
import { telLink } from "@/lib/links";
import { resolveNav } from "@/lib/nav";
import { Monogram } from "./Monogram";

/**
 * Шапка первого экрана. Не липкая: на десктопе после первого экрана появляется StickyBar, на мобиле запись держит нижний док.
 * tone="forest" — на зелёном первом экране школы.
 */
export function SiteHeader({ path = "/", tone = "paper" }: { path?: string; tone?: "paper" | "forest" }) {
  const items = resolveNav(path);
  const price = items.find((n) => n.anchor === "ceny" || n.href.endsWith("#ceny"));
  const onHome = path === "/";
  const ring = tone === "forest" ? "border-on-forest/25" : "border-ink/20";

  return (
    <header className={`relative z-20 ${tone === "forest" ? "text-on-forest" : "text-ink"}`}>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 md:h-20 lg:px-10">
        <a href={onHome ? "#top" : "/"} aria-label={onHome ? `${business.name}, в начало` : `${business.name}, на главную`} className="shrink-0">
          <Monogram />
        </a>
        <nav aria-label="Разделы" className="hidden xl:block">
          <ul className="flex items-center gap-7 text-small font-medium">
            {items.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  aria-current={n.current ? "page" : undefined}
                  className={`whitespace-nowrap underline underline-offset-8 transition-colors duration-300 hover:decoration-gold ${n.current ? "decoration-gold" : "decoration-transparent"}`}
                >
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
          <a href={telLink} data-goal="call" aria-label={`${actions.call}: ${business.phoneDisplay}`} className={`inline-flex size-11 items-center justify-center rounded-full border ${ring} md:hidden`}>
            <Phone aria-hidden className="size-[18px]" strokeWidth={1.5} />
          </a>
          <a href={telLink} data-goal="call" className="hidden text-small font-medium whitespace-nowrap tabular-nums md:inline">
            {business.phoneDisplay}
          </a>
        </div>
      </div>
    </header>
  );
}
