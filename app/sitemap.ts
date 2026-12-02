import type { MetadataRoute } from "next";
import { pages } from "@/content/site";
import { abs } from "@/lib/site-url";

/** Карта сайта: главная и посадочные из content/site.ts. Редактор и API сюда не попадают. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...Object.keys(pages).map((slug) => ({ url: abs(`/${slug}`), lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
