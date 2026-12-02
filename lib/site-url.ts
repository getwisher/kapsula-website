/**
 * Адрес сайта для canonical, og:url, sitemap и разметки.
 * На хостинге задайте NEXT_PUBLIC_SITE_URL (например https://kapsula-kurgan.ru).
 * Без неё: адрес Vercel (VERCEL_PROJECT_PRODUCTION_URL), иначе localhost. С localhost поисковики сайт не проиндексируют.
 */
const raw =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3101";

export const SITE_URL = raw.replace(/\/+$/, "");

export const SITE_URL_IS_FALLBACK = !process.env.NEXT_PUBLIC_SITE_URL;

/** Абсолютный адрес по пути: abs("/svadba") → https://…/svadba */
export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
