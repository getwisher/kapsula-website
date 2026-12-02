import { nav, pages, sections } from "@/content/site";

export type ResolvedNavItem = { href: string; label: string; current: boolean; anchor: string | null };

/**
 * Пункты меню для страницы `path` ("/" или "/svadba").
 * #id — глава главной: показывается, только если такая глава есть и видна. На посадочных превращается в /#id.
 * /адрес — страница из `pages`: показывается, если страница есть.
 */
export function resolveNav(path: string): ResolvedNavItem[] {
  const onHome = path === "/";
  const visible = new Set(sections.filter((s) => !s.hidden).map((s) => s.id));
  const out: ResolvedNavItem[] = [];
  for (const n of nav) {
    if (n.href.startsWith("#")) {
      const id = n.href.slice(1);
      if (!visible.has(id)) continue;
      out.push({ href: onHome ? n.href : `/${n.href}`, label: n.label, current: false, anchor: onHome ? id : null });
    } else {
      const slug = n.href.replace(/^\/+|\/+$/g, "").split("#")[0];
      if (slug && !pages[slug]) continue;
      out.push({ href: n.href, label: n.label, current: `/${slug}` === path, anchor: null });
    }
  }
  return out;
}

/** Ссылка из данных (#id или /адрес) с учётом текущей страницы. */
export function hrefFor(href: string, path: string): string {
  return href.startsWith("#") && path !== "/" ? `/${href}` : href;
}
