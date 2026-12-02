import type { Metadata, Viewport } from "next";
import { Onest, Playfair } from "next/font/google";
import { business, meta } from "@/content/site";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { Metrika } from "@/components/ui/Metrika";
import { SITE_URL, SITE_URL_IS_FALLBACK } from "@/lib/site-url";
import { og } from "@/lib/seo";
import "./globals.css";

/* Дисплей: Playfair с оптическим размером. На крупном кегле волосяные линии тончают, как в модном журнале,
   и перекликаются с контрастной засечной монограммой BC. Текст: Onest, спокойный гротеск с хорошей кириллицей. */
const playfair = Playfair({
  variable: "--font-playfair",
  subsets: ["cyrillic", "latin"],
  weight: "variable",
  axes: ["opsz"],
  style: "normal",
  display: "swap",
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["cyrillic", "latin"],
  weight: "variable",
  display: "swap",
});

if (SITE_URL_IS_FALLBACK && process.env.NODE_ENV === "production") {
  console.warn(`[kapsula] NEXT_PUBLIC_SITE_URL не задан: canonical, sitemap и og:url указывают на ${SITE_URL}. Задайте адрес сайта на хостинге.`);
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: meta.title,
  description: meta.description,
  applicationName: business.name,
  openGraph: og(meta.title, meta.description, "/"),
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6e3de" },
    { media: "(prefers-color-scheme: dark)", color: "#131714" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${playfair.variable} ${onest.variable}`} suppressHydrationWarning>
      <head>
        {/* Появление блоков включается, только если JS работает: без JS весь текст виден сразу */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <SmoothScroll />
        <RevealObserver />
        <Metrika />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
