import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pages } from "@/content/site";
import { PageView } from "@/components/PageView";
import { og } from "@/lib/seo";
import { pageGraph } from "@/lib/jsonld";

/** Посадочные страницы из `pages` в content/site.ts (/svadba, /shkola) собираются при сборке. Другие адреса: notFound() → 404. */

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = pages[slug];
  if (!p) return {};
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: `/${slug}` },
    openGraph: og(p.title, p.description, `/${slug}`),
  };
}

export default async function LandingPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const p = pages[slug];
  if (!p) notFound();
  return <PageView sections={p.sections} page={{ path: `/${slug}`, label: p.label }} jsonLd={pageGraph(slug)} />;
}
