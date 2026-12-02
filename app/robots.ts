import type { MetadataRoute } from "next";
import { abs, SITE_URL } from "@/lib/site-url";

/** Индексировать всё, кроме редактора и API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/edit", "/api/"] }],
    sitemap: abs("/sitemap.xml"),
    host: SITE_URL,
  };
}
