import { Fragment, type ReactNode } from "react";

/**
 * Безопасный рендер ответа модели: только текст, переносы строк и ссылки http(s) / tel:.
 * Никакого HTML: всё, что не ссылка, выводится как текст (React экранирует).
 * Markdown-ссылки [текст](url) превращаются в ссылки, **жирный** и # заголовки срезаются.
 */

const TOKEN =
  /\[([^\]\n]{1,80})\]\(((?:https?:\/\/|tel:)[^\s)]+)\)|(https?:\/\/[^\s<>()«»"']+[^\s<>()«»"'.,;:!?])|(tel:\+?\d{10,15})|(\+7[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2})/g;

function safeHref(href: string): string | null {
  if (/^tel:\+?\d{10,15}$/.test(href)) return href;
  try {
    const u = new URL(href);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const linkClass = "font-medium text-accent underline decoration-accent/40 underline-offset-4 break-words hover:decoration-accent";

function renderLine(text: string, labels: Record<string, string>, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    let href: string | null = null;
    let label = m[0];
    if (m[2]) {
      href = safeHref(m[2]);
      label = m[1];
    } else if (m[3]) {
      href = safeHref(m[3]);
      label = labels[m[3]] ?? labels[m[3].replace(/\/$/, "")] ?? m[3];
    } else if (m[4]) {
      href = safeHref(m[4]);
      label = m[4].replace(/^tel:/, "");
    } else if (m[5]) {
      href = safeHref(`tel:+${m[5].replace(/\D/g, "")}`);
    }
    if (href) {
      const external = href.startsWith("http");
      out.push(
        <a key={`${keyBase}-${i++}`} href={href} className={linkClass} {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}>
          {label}
        </a>,
      );
    } else out.push(m[0]);
    last = start + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function RichText({ text, labels }: { text: string; labels: Record<string, string> }) {
  const clean = text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\n{3,}/g, "\n\n");
  const lines = clean.split("\n");
  return (
    <>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {renderLine(l, labels, String(i))}
          {i < lines.length - 1 ? <br /> : null}
        </Fragment>
      ))}
    </>
  );
}
