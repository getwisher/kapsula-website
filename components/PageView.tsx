import { assistant, type Section } from "@/content/site";
import { SectionRenderer, type PageCtx } from "@/components/sections";
import { MobileDock } from "@/components/ui/MobileDock";
import { StickyBar } from "@/components/ui/StickyBar";
import { LazyChat } from "@/components/ui/chat/LazyChat";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { ldString } from "@/lib/jsonld";

/**
 * Каркас любой страницы сайта: закреплённая шапка, секции по порядку, подвал, мобильный док и помощник.
 * Первая секция (первый экран) гидрируется сразу, остальные лениво (components/ui/LazySection.tsx).
 */
export function PageView({ sections, page, jsonLd }: { sections: Section[]; page: PageCtx; jsonLd: Record<string, unknown> | null }) {
  const visible = sections.filter((s) => !s.hidden);
  const heroId = visible[0]?.id ?? "top";
  const visitId = visible.findLast((s) => s.type === "visit")?.id ?? heroId;
  // главная кнопка шапки и дока: как у первого экрана страницы (у школы — VK, онлайн-записи на курсы нет)
  const first = visible[0];
  const primary = first && first.type === "landing" && first.ctas[0]?.action === "vk" ? "vk" : "book";

  return (
    <>
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(jsonLd) }} /> : null}
      <StickyBar heroId={heroId} path={page.path} primary={primary} />
      <main>
        {visible.map((section, i) => (
          <SectionRenderer key={section.id} section={section} page={page} lazy={i > 0} />
        ))}
      </main>
      <SiteFooter path={page.path} />
      <MobileDock heroId={heroId} finalId={visitId} chat={assistant.enabled} primary={primary} />
      {assistant.enabled ? <LazyChat /> : null}
    </>
  );
}
