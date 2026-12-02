import type { Metadata } from "next";
import { meta, sections } from "@/content/site";
import { PageView } from "@/components/PageView";
import { og } from "@/lib/seo";
import { homeGraph } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: { absolute: meta.title },
  description: meta.description,
  alternates: { canonical: "/" },
  openGraph: og(meta.title, meta.description, "/"),
};

export default function Page() {
  return <PageView sections={sections} page={{ path: "/", label: "Главная" }} jsonLd={homeGraph()} />;
}
