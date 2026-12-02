import { pages } from "@/content/site";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Капсула красоты, Курган";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

/** Картинка страницы: h1 и фото первого экрана посадочной. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = pages[slug];
  if (!p) return new Response("Not found", { status: 404 });
  const hero = p.sections.find((s) => s.type === "landing");
  return renderOg({
    title: hero && hero.type === "landing" ? hero.title : p.label,
    kicker: `Капсула красоты · ${p.label}`,
    photo: hero && hero.type === "landing" ? hero.photo.src : "/photos/look-waves-1.jpg",
    focus: hero && hero.type === "landing" ? hero.photo.focus : undefined,
    forest: hero?.type === "landing" && hero.variant === "atelier",
  });
}
