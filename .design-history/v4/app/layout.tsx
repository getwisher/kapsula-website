import type { Metadata, Viewport } from "next";
import { Onest, Playfair } from "next/font/google";
import { business } from "@/content/site";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { MotionProvider } from "@/components/ui/MotionProvider";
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3101";
const description =
  "Капсула красоты (Beauty Capsula) в Заозёрном, Курган: образ в 4 руки за час, свадебный день с пробой, брови и ресницы, окрашивание и консультация колориста, косы для дочки, школа макияжа. Рейтинг 5,0 на Яндекс Картах, «Хорошее место 2026».";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Капсула красоты · студия образов в Заозёрном, Курган",
  description,
  openGraph: {
    title: "Капсула красоты · студия образов в Заозёрном",
    description,
    locale: "ru_RU",
    type: "website",
    images: [{ url: "/photos/look-waves-1.jpg", width: 716, height: 1024, alt: "Вечерний макияж и локоны" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6e3de" },
    { media: "(prefers-color-scheme: dark)", color: "#131714" },
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  name: business.name,
  alternateName: business.nameLatin,
  telephone: business.phoneE164,
  address: {
    "@type": "PostalAddress",
    addressLocality: business.city,
    streetAddress: `жилой район ${business.district}, ${business.address}`,
    addressCountry: "RU",
  },
  geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
  openingHours: "Mo-Su 08:00-20:00",
  paymentAccepted: "Наличные, банковская карта, кредитная карта, банковский перевод, СБП",
  aggregateRating: { "@type": "AggregateRating", ratingValue: "5.0", ratingCount: 63, reviewCount: 53, bestRating: "5" },
  sameAs: [business.booking, business.vk],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${playfair.variable} ${onest.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SmoothScroll />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
