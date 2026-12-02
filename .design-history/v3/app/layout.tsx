import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { business } from "@/content/site";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { MotionProvider } from "@/components/ui/MotionProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["cyrillic", "latin"],
  weight: ["300", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3101";
const description =
  "Капсула красоты (Beauty Capsula) в Заозёрном, Курган: образ в 4 руки за час, свадебные образы, брови и ресницы, окрашивание, косы и школа макияжа. Рейтинг 5,0 на Яндекс Картах, «Хорошее место 2026».";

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
    <html lang="ru" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SmoothScroll />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
