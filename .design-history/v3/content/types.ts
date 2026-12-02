/**
 * Типы контента сайта «Капсула красоты». Данные — в `content/site.ts` (его перезаписывает редактор /edit).
 * Новый тип секции = добавить сюда в union `Section` и в реестр `components/sections/index.ts`.
 */

export type Photo = {
  src: string;
  alt: string;
  /** Короткая функциональная подпись под фото (необязательно). */
  caption?: string;
  /** Точка кадрирования для object-position, по умолчанию "50% 50%". */
  focus?: string;
};

export type Quote = { text: string; author: string; date: string };

/** Позиция прайса. */
export type PriceItem = {
  name: string;
  /** Уточнение мелким шрифтом под названием. */
  note?: string;
  /** Цена в рублях. */
  price: number;
  /** Показывать «от» перед ценой (несколько цен или цена зависит от материалов). */
  from?: boolean;
  /** Выделить позицию в прайсе. */
  accent?: boolean;
};

export type PriceGroup = {
  /** Подзаголовок группы (пусто — без подзаголовка). */
  title?: string;
  items: PriceItem[];
};

export type PriceCategory = {
  id: string;
  title: string;
  /** Одна-две строки о направлении. */
  lead: string;
  groups: PriceGroup[];
  /** Примечание под прайсом направления. */
  note?: string;
};

type Base = {
  id: string;
  /** Скрыть секцию со страницы, не удаляя данные. */
  hidden?: boolean;
};

export type HeroSection = Base & {
  type: "hero";
  variant: "portrait";
  /** Строка над заголовком: главный аргумент (рейтинг и награда). */
  eyebrow: string;
  title: string;
  lead: string;
  /** Главное фото (на мобиле во весь экран) и второе фото для десктопа. */
  photos: [Photo, Photo];
};

export type TrustSection = Base & {
  type: "trust";
  variant: "numeral";
  rating: string;
  ratingsText: string;
  award: string;
  awardText: string;
  topicsTitle: string;
  topics: { label: string; count: number }[];
  topicsNote: string;
};

export type LookSection = Base & {
  type: "look";
  variant: "gallery";
  title: string;
  text: string;
  offers: { name: string; note: string; price: number }[];
  events: string;
  quote: Quote;
  photos: Photo[];
};

export type DirectionsSection = Base & {
  type: "directions";
  variant: "bento";
  title: string;
  /** Ровно 4 направления: сетка рассчитана на 4 плитки. */
  items: [DirectionItem, DirectionItem, DirectionItem, DirectionItem];
};

export type DirectionItem = {
  title: string;
  text: string;
  /** id направления в прайсе, куда ведёт плитка. */
  priceTab: string;
  photo: Photo;
};

export type PriceSection = Base & {
  type: "price";
  variant: "tabs";
  title: string;
  note: string;
  categories: PriceCategory[];
};

export type ReviewsSection = Base & {
  type: "reviews";
  variant: "columns";
  title: string;
  /** Отзыв с фото, крупно. */
  featured: Quote & { photo: Photo };
  reviews: Quote[];
};

export type AtmosphereSection = Base & {
  type: "atmosphere";
  variant: "slogan";
  /** Слоган студии, по строке. */
  slogan: [string, string];
  text: string;
  photos: [Photo, Photo, Photo, Photo];
};

export type TeamSection = Base & {
  type: "team";
  variant: "list";
  title: string;
  text: string;
  people: { name: string; role: string }[];
};

export type SchoolSection = Base & {
  type: "school";
  variant: "forest";
  title: string;
  lead: string;
  groups: { title: string; items: { name: string; note?: string; price: number }[] }[];
  note: string;
  photo: Photo;
};

export type VisitSection = Base & {
  type: "visit";
  variant: "final";
  title: string;
  text: string;
  facts: { title: string; text: string }[];
  photo: Photo;
};

export type Section =
  | HeroSection
  | TrustSection
  | LookSection
  | DirectionsSection
  | PriceSection
  | ReviewsSection
  | AtmosphereSection
  | TeamSection
  | SchoolSection
  | VisitSection;

export type Business = {
  name: string;
  nameLatin: string;
  kind: string;
  city: string;
  district: string;
  address: string;
  addressFull: string;
  stop: string;
  hours: string;
  hoursShort: string;
  phoneDisplay: string;
  phoneE164: string;
  vk: string;
  /** Онлайн-запись: карточка на Яндекс Картах. */
  booking: string;
  yandexReviews: string;
  yandexRoute: string;
  geo: { lat: number; lng: number };
};

/** Подписи кнопок: одна подпись на одно действие по всему сайту. */
export type Actions = {
  book: string;
  call: string;
  vk: string;
  reviews: string;
  route: string;
};

export type NavItem = { href: string; label: string };

/** ИИ-помощник на сайте (виджет чата). Знания берёт из всего контента сайта на каждый запрос. */
export type Assistant = {
  /** false — виджет не показывается, /api/chat отвечает запасным вариантом. */
  enabled: boolean;
  /** Первое сообщение помощника. */
  greeting: string;
  /** Быстрые вопросы-кнопки под приветствием (лучше 4). */
  quickQuestions: string[];
  /** Доп. факты и правила от владельца: идут в инструкцию помощника как есть. */
  extraInstructions: string;
};
