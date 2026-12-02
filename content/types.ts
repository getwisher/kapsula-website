/**
 * Типы контента сайта «Капсула красоты». Данные — в `content/site.ts` (его перезаписывает редактор /edit).
 * Новый тип секции = добавить сюда в union `Section`, в реестр `components/sections/index.ts`,
 * в подписи `lib/editor/labels.ts` и в сборку промпта помощника `lib/assistant/prompt.ts`.
 *
 * Страницы: главная = экспорт `sections` (+ мета `meta`), посадочные = экспорт `pages`
 * (ключ — адрес страницы без слеша: `svadba` → /svadba). Роут `app/[slug]/page.tsx` строит их сам.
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
  /** Сколько длится, как в онлайн-записи студии: «60 мин». */
  time?: string;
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
  /** Фото направления (показывается рядом со списком). */
  photo?: Photo;
};

/**
 * Кнопка действия. action: book — онлайн-запись, call — звонок, vk — сообщение в VK, route — маршрут.
 * label — своя подпись (например, «Записаться на пробу»); пусто — общая подпись из `actions`.
 */
export type Cta = { action: "book" | "call" | "vk" | "route"; label?: string };

/** Ссылка на другую страницу или главу: «Всё о свадебном дне →». */
export type LinkTo = { label: string; href: string };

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
  /** Куда ведёт: #id главы на главной или адрес страницы (/shkola). */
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
  /** Заголовок h1 крупно. */
  title: string;
  /** Город: продолжает h1 мелким кеглем («…в Заозёрном, Курган»). */
  place: string;
  /** Вопрос над списком поводов. */
  question: string;
  occasions: Occasion[];
};

/** Первый экран посадочной страницы: хлебные крошки, h1, цены-якоря, кнопки. */
export type LandingSection = Base & {
  type: "landing";
  /** bridal — светлая страница свадьбы с аркой; atelier — зелёный мир школы с развилкой путей. */
  variant: "bridal" | "atelier";
  title: string;
  lead: string;
  /** Строка доверия под подводкой. */
  trust: string;
  /** Цены-якоря (свадьба) или пути (школа). href — куда ведёт плашка (#id секции). */
  prices: { name: string; note?: string; price: number; from?: boolean; href?: string }[];
  ctas: Cta[];
  /** Мелкая строка под кнопками. */
  note?: string;
  photo: Photo;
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
  offers: { name: string; note: string; price: number; from?: boolean }[];
  /** Подпись над списком поводов. */
  eventsLabel: string;
  /** Поводы, под которые собирают образ. */
  events: string[];
  quote: Quote;
  photo: Photo;
  ctas: Cta[];
};

export type LookbookSection = Base & {
  type: "lookbook";
  /** pan — лента едет от скролла (главная); grid — журнальная раскладка (посадочные). */
  variant: "pan" | "grid";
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
  /** builder — глава на главной (арка + список); receipt — центр страницы /svadba: список и «смета» рядом. */
  variant: "builder" | "receipt";
  title: string;
  text: string;
  groups: { title: string; items: WeddingItem[] }[];
  /** Пояснение под суммой. */
  note: string;
  /** Пример суммы одной строкой (необязательно). */
  example?: string;
  /** Первая строка сообщения, которое копируется для VK. */
  draft: string;
  /** Отзыв и фото: в главе на главной (на /svadba не выводятся). */
  quote?: Quote;
  photo?: Photo;
  ctas: Cta[];
  /** Ссылка на страницу свадьбы (с главной). */
  link?: LinkTo;
};

/** Главы посадочной страницы по порядку дня: проба → день → близкие. */
export type ChaptersSection = Base & {
  type: "chapters";
  variant: "timeline";
  /** Название блока для экранного диктора (на странице не выводится). */
  title: string;
  items: {
    id: string;
    /** Короткая метка главы на линии времени: «Заранее», «Утро свадьбы». */
    kicker: string;
    title: string;
    text: string;
    items: PriceItem[];
    quote?: Quote;
    /** Подпись к цитате вместо даты (например, «Отзыв с семейной фотосессии»). */
    quoteNote?: string;
    photo?: Photo;
    ctas?: Cta[];
  }[];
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
  /** Надзаголовок: связь с поводом на первом экране («Хочу обновиться»). */
  kicker?: string;
  title: string;
  text: string;
  cases: CompareCase[];
};

/** Срок держится: подпись и диапазон в неделях (из описаний прайса студии). */
export type Term = { label: string; from: number; to: number };

export type CareSection = Base & {
  type: "care";
  variant: "cycle";
  title: string;
  brows: {
    title: string;
    text: string;
    quote: Quote;
    items: PriceItem[];
  };
  /** «Когда возвращаться»: сколько держится каждая услуга, по словам студии. */
  termsTitle: string;
  terms: Term[];
  /** Действующая акция студии (пусто — блок не показывается). */
  promo?: { title: string; text: string; items: { name: string; price: number; was: number }[] };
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
  /** Урок для мамы из школы: ведёт на страницу школы. */
  lesson: { name: string; note: string; price: number; label: string; href: string };
};

/* -------------------------------- школа -------------------------------- */

export type SchoolItem = { name: string; note?: string; price: number };

/** Глава школы на главной: короткий вход, полный текст — на странице /shkola. */
export type SchoolSection = Base & {
  type: "school";
  variant: "atelier";
  /** Крупное слово-знак главы (декор). */
  kicker: string;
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
  /** Курсы плетения: на главной одной строкой. */
  ladder: { title: string; items: { name: string; lessons: number; price: number }[] };
  note: string;
  link: LinkTo;
  ctas: Cta[];
};

/** Набор предложений: карточки (уроки для себя) или список (для мастеров). */
export type OffersSection = Base & {
  type: "offers";
  variant: "cards" | "list";
  title: string;
  lead: string;
  items: { name: string; note?: string; price?: number; from?: boolean }[];
  /** Строка под карточками (например, «Программу расскажем в VK»). */
  note?: string;
  photo?: Photo;
  ctas: Cta[];
};

/** Курс по шагам: дни теории и практики клетками, экзамен в конце. */
export type CourseSection = Base & {
  type: "course";
  variant: "steps";
  title: string;
  lead: string;
  teacher: string;
  /** Шаги курса. days — сколько дней-клеток показать (0 — отметка без дней, например экзамен). */
  steps: { title: string; text: string; days: number }[];
  price: number;
  /** «Почему курс идёт внутри студии»: только факты. */
  reasonsTitle: string;
  reasons: { title: string; text: string }[];
  note: string;
  photo: Photo;
  ctas: Cta[];
};

/** Лестница курсов: ступень выше — больше уроков. */
export type LadderSection = Base & {
  type: "ladder";
  variant: "stairs";
  title: string;
  lead: string;
  /** Что входит в каждый уровень. */
  includes: string;
  /** Уровни: adds — что добавляется на этом уровне. */
  items: { name: string; lessons: number; price: number; adds: string; photo?: Photo }[];
  note: string;
  ctas: Cta[];
};

/* ------------------------------- остальное ------------------------------- */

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
  variant: "portraits";
  title: string;
  text: string;
  /** Подпись ссылки «выбрать мастера» (ведёт в онлайн-запись на выбор мастера). */
  pickLabel: string;
  /** rating и ratings — рейтинг и число оценок мастера в онлайн-записи. */
  people: { name: string; role: string; rating: string; ratings: number; photo: Photo }[];
};

/** Вопросы и ответы. Тот же текст уходит в разметку FAQPage для поиска. */
export type FaqSection = Base & {
  type: "faq";
  variant: "accordion";
  title: string;
  lead: string;
  items: { q: string; a: string }[];
};

export type GiftSection = Base & {
  type: "gift";
  variant: "note";
  title: string;
  text: string;
  photo: Photo;
  ctas: Cta[];
};

export type VisitSection = Base & {
  type: "visit";
  variant: "final";
  title: string;
  text: string;
  facts: { title: string; text: string }[];
  photo: Photo;
  ctas: Cta[];
};

export type Section =
  | HeroSection
  | LandingSection
  | TrustSection
  | LookSection
  | LookbookSection
  | WeddingSection
  | ChaptersSection
  | ProofSection
  | CareSection
  | FamilySection
  | SchoolSection
  | OffersSection
  | CourseSection
  | LadderSection
  | PriceSection
  | ReviewsSection
  | AtmosphereSection
  | TeamSection
  | FaqSection
  | GiftSection
  | VisitSection;

export type Business = {
  name: string;
  nameLatin: string;
  kind: string;
  city: string;
  /** Область: для адреса в разметке поиска. */
  region: string;
  district: string;
  address: string;
  addressFull: string;
  stop: string;
  hours: string;
  hoursShort: string;
  /** Часы работы для разметки поиска, «08:00» и «20:00». */
  opens: string;
  closes: string;
  phoneDisplay: string;
  phoneE164: string;
  vk: string;
  /** Онлайн-запись: окно записи сразу на выборе услуг. */
  booking: string;
  /** Онлайн-запись на выбор мастера. */
  bookingMaster: string;
  /** Карточка студии на Яндекс Картах. */
  card: string;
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

/** Мета-теги страницы: title до 60 символов, description до 160. */
export type PageMeta = { title: string; description: string };

/** Посадочная страница: подпись (меню, хлебные крошки, редактор), мета и свои секции. */
export type SitePage = PageMeta & { label: string; sections: Section[] };

export type NavItem = { href: string; label: string };

/** ИИ-помощник на сайте (виджет чата). Знания берёт из всего контента сайта на каждый запрос. */
export type Assistant = {
  /** false — виджет не показывается, /api/chat отвечает запасным вариантом. */
  enabled: boolean;
  /** Первое сообщение помощника. */
  greeting: string;
  /** Быстрые вопросы-кнопки под приветствием (лучше 4). */
  quickQuestions: string[];
  /** Подсказка в поле ввода. */
  placeholder: string;
  /** Доп. факты и правила от владельца: идут в инструкцию помощника как есть. */
  extraInstructions: string;
};
