import { business, meta, pages, sections, type Section } from "@/content/site";
import { abs, SITE_URL } from "@/lib/site-url";

/**
 * Разметка schema.org для поиска и ИИ-поиска. Всё собирается из content/site.ts, поэтому цены в разметке
 * совпадают с ценами на странице. Каждая страница отдаёт один @graph (app/page.tsx, app/[slug]/page.tsx).
 */

type Json = Record<string, unknown>;

const SALON_ID = `${SITE_URL}/#salon`;
const RUB = "RUB";

function offer(name: string, price: number, from?: boolean): Json {
  return {
    "@type": "Offer",
    itemOffered: { "@type": "Service", name },
    priceCurrency: RUB,
    ...(from ? { priceSpecification: { "@type": "PriceSpecification", minPrice: price, priceCurrency: RUB } } : { price }),
  };
}

/** Салон: адрес без индекса (индекс в источниках студии не указан). */
function salon(): Json {
  const price = sections.find((s) => s.type === "price");
  const trust = sections.find((s) => s.type === "trust");
  const catalog =
    price && price.type === "price"
      ? {
          "@type": "OfferCatalog",
          name: price.title,
          itemListElement: price.categories.map((c) => ({
            "@type": "OfferCatalog",
            name: c.title,
            itemListElement: c.groups.flatMap((g) => g.items.map((it) => offer(it.note ? `${it.name} (${it.note})` : it.name, it.price, it.from))),
          })),
        }
      : undefined;
  const amounts = price && price.type === "price" ? price.categories.flatMap((c) => c.groups.flatMap((g) => g.items.map((i) => i.price))).filter((p) => p > 1) : [];
  const fmt = (n: number) => n.toLocaleString("ru-RU").replace(/\s/g, " ");
  const counts = trust && trust.type === "trust" ? trust.ratingsText.match(/\d+/g)?.map(Number) : undefined;

  return {
    "@type": "BeautySalon",
    "@id": SALON_ID,
    name: business.name,
    alternateName: business.nameLatin,
    url: abs("/"),
    image: [abs("/photos/sign-logo-wall.jpg"), abs("/photos/interior-neon-slogan.jpg"), abs("/photos/interior-mirrors.jpg")],
    logo: abs("/photos/logo-bc.jpg"),
    telephone: business.phoneE164,
    ...(amounts.length ? { priceRange: `${fmt(Math.min(...amounts))}-${fmt(Math.max(...amounts))} ₽` } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: `жилой район ${business.district}, ${business.address}`,
      addressLocality: business.city,
      addressRegion: business.region,
      addressCountry: "RU",
    },
    geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
    hasMap: business.card,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: business.opens,
        closes: business.closes,
      },
    ],
    paymentAccepted: "Наличные, банковская карта, кредитная карта, банковский перевод, СБП",
    ...(trust && trust.type === "trust" && counts && counts.length >= 2
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: trust.rating.replace(",", "."), ratingCount: counts[0], reviewCount: counts[1], bestRating: "5" } }
      : {}),
    sameAs: [business.card, business.vk],
    ...(catalog ? { hasOfferCatalog: catalog } : {}),
  };
}

function faq(list: Section[]): Json[] {
  return list
    .filter((s): s is Extract<Section, { type: "faq" }> => s.type === "faq" && !s.hidden)
    .map((s) => ({
      "@type": "FAQPage",
      mainEntity: s.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
    }));
}

function webpage(path: string, name: string, description: string): Json {
  return { "@type": "WebPage", "@id": `${abs(path)}#page`, url: abs(path), name, description, inLanguage: "ru", isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: abs("/"), name: business.name }, about: { "@id": SALON_ID } };
}

/** Посадочная: услуги с ценами (свадьба) и курсы (школа). */
function pageSpecific(list: Section[]): Json[] {
  const out: Json[] = [];
  for (const s of list) {
    if (s.hidden) continue;
    if (s.type === "wedding") {
      const items = s.groups.flatMap((g) => g.items);
      out.push({
        "@type": "Service",
        name: "Свадебный макияж и причёска",
        serviceType: "Свадебный образ",
        provider: { "@id": SALON_ID },
        areaServed: business.city,
        offers: items.map((it) => offer(it.name, it.price, it.from)),
      });
    }
    const course = (name: string, description: string, price: number, from?: boolean): Json => ({
      "@type": "Course",
      name,
      description,
      inLanguage: "ru",
      provider: { "@id": SALON_ID },
      offers: { "@type": "Offer", category: "Paid", priceCurrency: RUB, ...(from ? { priceSpecification: { "@type": "PriceSpecification", minPrice: price, priceCurrency: RUB } } : { price }) },
    });
    if (s.type === "course") out.push(course(s.title.replace(/^Курс\s+/, ""), `${s.lead} Ведёт ${s.teacher}.`, s.price));
    if (s.type === "ladder") for (const l of s.items) out.push(course(`Курс плетения кос ${l.name}`, `${l.lessons} уроков. ${l.adds}. ${s.includes}`, l.price));
    if (s.type === "offers") for (const it of s.items) if (it.price) out.push(course(it.name.match(/урок/i) ? `${s.title}: ${it.name}` : it.name, it.note ?? s.lead, it.price, it.from));
  }
  return out;
}

export function homeGraph(): Json {
  return {
    "@context": "https://schema.org",
    "@graph": [salon(), webpage("/", meta.title, meta.description), ...faq(sections)],
  };
}

export function pageGraph(slug: string): Json | null {
  const p = pages[slug];
  if (!p) return null;
  const path = `/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      salon(),
      webpage(path, p.title, p.description),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Главная", item: abs("/") },
          { "@type": "ListItem", position: 2, name: p.label, item: abs(path) },
        ],
      },
      ...pageSpecific(p.sections),
      ...faq(p.sections),
    ],
  };
}

/** JSON для <script type="application/ld+json">: экранируем «<», чтобы текст не закрыл тег. */
export const ldString = (data: Json) => JSON.stringify(data).replace(/</g, "\\u003c");
