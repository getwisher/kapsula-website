# Капсула красоты — сайт beauty-студии

![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-38BDF8?logo=tailwindcss&logoColor=white)

Многостраничный сайт студии красоты: услуги, школа макияжа, свадебные образы.
Полный цикл — от исследования аудитории и копирайтинга до SEO и аналитики.

![Главная страница — десктоп](docs/v5-home-desktop-light-fold.png)

## Возможности

- **Посадочные страницы под направления** (`app/[slug]`): школа макияжа, свадебные образы с конструктором, уход — каждая со своим контентом и OG-изображением.
- **Светлая и тёмная темы** с аккуратной дизайн-системой (`app/theme.css`, `DESIGN.md`).
- **ИИ-помощник** в чате: отвечает по контенту студии, с фолбэком без API-ключа.
- **Встроенный редактор контента** (`/edit`, только в dev-режиме) с очередью правок в `EDIT-REQUESTS.md`.
- **SEO**: JSON-LD разметка, sitemap, robots, генерация OG-изображений (`lib/og.tsx`), `llms.txt` для AI-поисковиков.
- **Аналитика**: Яндекс Метрика с целями `book`, `call`, `vk`, `route`, `ask`.
- **Типизированный контент**: весь сайт — тексты, цены, фото, страницы — в `content/site.ts`.

## Стек

Next.js 16 (App Router) · React 19 · TypeScript 5 · Tailwind CSS 4 · lucide-react

## Запуск локально

```bash
npm install
npm run dev      # сайт на http://localhost:3101, редактор — /edit
```

```bash
npm run build    # production-сборка
npm run lint     # ESLint
```

## Переменные окружения

Скопируйте `.env.local.example` в `.env.local`:

| Переменная | Назначение |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | адрес сайта для canonical, sitemap, robots, og:url |
| `NEXT_PUBLIC_YM_ID` | номер счётчика Яндекс Метрики (по желанию) |
| `AI_API_KEY` | ключ для ИИ-помощника (без него — фолбэк-ответы) |

## Документация

- `PRODUCT.md` — бизнес-логика и позиционирование
- `RESEARCH.md` — исследование аудитории
- `COPY.md` — копирайтинг
- `DESIGN.md`, `DESIGN-LOG.md` — дизайн-система и история решений
- `SEO.md` — SEO-стратегия
- `LERA-REVIEW-v5.md` — дизайн-ревью

![Главная страница — мобильная версия](docs/v5-home-mobile-light-fold.png)
