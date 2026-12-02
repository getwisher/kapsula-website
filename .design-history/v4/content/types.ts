/**
 * Типы контента сайта «Капсула красоты». Данные — в `content/site.ts` (его перезаписывает редактор /edit).
 * Новый тип секции = добавить сюда в union `Section`, в реестр `components/sections/index.ts`,
 * в подписи `lib/editor/labels.ts` и в сборку промпта помощника `lib/assistant/prompt.ts`.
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

/* ------------------------------ первый экран ------------------------------ */

/** Повод посетителя на первом экране: ведёт в свою главу сайта. */
export type Occasion = {
  title: string;
  /** Что входит, одной строкой. */
  hint: string;
  /** Куда ведёт: #id секции. */
  anchor: string;
  /** Цена-ориентир из прайса. */
  offer: { name: string; price: number; from?: boolean };
  /** Фото в «зеркале», пока выбран этот повод. */
  photo: Photo;
};

export type HeroSection = Base & {
  type: "hero";
  variant: "mirror";
  /** Строка под заголовком: главный аргумент (рейтинг и награда). */
  eyebrow: string;
  title: string;
  /** Вопрос над списком поводов. */
  question: string;
  occasions: Occasion[];
};

/* ------------------------------- доверие -------------------------------- */

export type TrustSection = Base & {
  type: "trust";
  variant: "ribbon";
  rating: string;
  ratingsText: string;
  award: string;
  awardText: string;
  topicsTitle: string;
  topics: { label: string; count: number }[];
  topicsNote: string;
  /** Короткие дословные фразы из отзывов для бегущей строки. */
  quotes: { text: string; author: string }[];
};

/* ------------------------------ событие ------------------------------- */

export type LookSection = Base & {
  type: "look";
  variant: "evening";
  title: string;
  text: string;
  offers: { name: string; note: string; price: number }[];
  /** Поводы, под которые собирают образ. */
  events: string[];
  quote: Quote;
  photo: Photo;
};

export type LookbookSection = Base & {
  type: "lookbook";
  variant: "pan";
  title: string;
  text: string;
  photos: Photo[];
};

/** Позиция свадебного конструктора. qty — позиция со счётчиком (например, образ для мамы), это максимум. */
export type WeddingItem = {
  name: string;
  note?: string;
  price: number;
  from?: boolean;
  /** Включена по умолчанию. */
  on: boolean;
  /** Если задано — позицию можно взять несколько раз, до qty. */
  qty?: number;
};

export type WeddingSection = Base & {
  type: "wedding";
  variant: "builder";
  title: string;
  text: string;
  groups: { title: string; items: WeddingItem[] }[];
  /** Пояснение под суммой. */
  note: string;
  quote: Quote;
  photo: Photo;
};

/* ------------------------------ обновиться ------------------------------ */

/** Пара до/после: две отдельные фотографии одного кадра. */
export type CompareCase = {
  title: string;
  /** Услуга из прайса. */
  service: string;
  price: number;
  from?: boolean;
  /** id вкладки прайса, куда ведёт ссылка. */
  priceTab: string;
  before: Photo;
  after: Photo;
  /** Пропорция кадра, например "1/2" или "3/2" (ширина/высота). */
  aspect: string;
};

export type ProofSection = Base & {
  type: "proof";
  variant: "compare";
  title: string;
  text: string;
  cases: CompareCase[];
};

export type CareSection = Base & {
  type: "care";
  variant: "cycle";
  title: string;
  brows: {
    title: string;
    text: string;
    /** Сколько недель держится укладка: от и до. */
    weeksFrom: number;
    weeksTo: number;
    quote: Quote;
    items: PriceItem[];
  };
  color: {
    title: string;
    text: string;
    items: PriceItem[];
    note: string;
  };
};

/* ------------------------------ для дочки ------------------------------- */

export type FamilySection = Base & {
  type: "family";
  variant: "warm";
  title: string;
  text: string;
  quote: Quote;
  photos: [Photo, Photo, Photo];
  items: PriceItem[];
  /** Урок для мамы из школы. */
  lesson: { name: string; note: string; price: number };
};

/* ------------------------------- остальное ------------------------------- */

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
  variant: "editorial";
  title: string;
  /** Отзыв крупно. */
  featured: Quote;
  reviews: Quote[];
};

export type AtmosphereSection = Base & {
  type: "atmosphere";
  variant: "night";
  /** Слоган студии, по строке. */
  slogan: [string, string];
  text: string;
  photos: [Photo, Photo, Photo, Photo];
  /** Отзывы о том, что возвращаются. */
  loyalty: Quote[];
};

export type TeamSection = Base & {
  type: "team";
  variant: "list";
  title: string;
  text: string;
  people: { name: string; role: string }[];
};

export type SchoolItem = { name: string; note?: string; price: number };

export type SchoolSection = Base & {
  type: "school";
  variant: "atelier";
  title: string;
  lead: string;
  /** Два пути: «Для себя» и «Профессия». */
  tracks: { id: string; title: string; lead: string; items: SchoolItem[]; photo: Photo }[];
  /** Главный курс профессии. */
  program: {
    title: string;
    teacher: string;
    steps: { title: string; text: string }[];
    price: number;
  };
  /** Лестница курсов плетения. */
  ladder: { title: string; items: { name: string; lessons: number; price: number }[] };
  note: string;
};

export type GiftSection = Base & {
  type: "gift";
  variant: "note";
  title: string;
  text: string;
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
  | LookbookSection
  | WeddingSection
  | ProofSection
  | CareSection
  | FamilySection
  | DirectionsSection
  | PriceSection
  | ReviewsSection
  | AtmosphereSection
  | TeamSection
  | SchoolSection
  | GiftSection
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
