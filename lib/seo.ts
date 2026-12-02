import type { Metadata } from "next";
import { business } from "@/content/site";

/** Open Graph страницы: title/description/url свои, остальное общее (картинку добавляет opengraph-image рядом с роутом). */
export function og(title: string, description: string, url: string): Metadata["openGraph"] {
  return { title, description, url, siteName: business.name, locale: "ru_RU", type: "website" };
}
