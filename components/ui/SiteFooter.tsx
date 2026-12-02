import { business, pages } from "@/content/site";
import { telLink } from "@/lib/links";

/** Подвал: контакты, ссылки на страницы сайта. */
export function SiteFooter({ path = "/" }: { path?: string }) {
  return (
    <footer className="border-t border-line pb-28 md:pb-0">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 md:py-20 lg:px-10">
        <div className="md:col-span-7">
          <p aria-hidden className="font-display text-[clamp(5rem,16vw,12rem)] leading-[0.8] font-light tracking-[-0.2em] text-ink">
            BC
          </p>
          <p className="mt-6 text-small text-ink-3">
            {business.name} · {business.nameLatin}
            <br />
            {business.kind}, {business.city}
          </p>
        </div>
        <ul className="flex flex-col gap-3 text-small md:col-span-4 md:col-start-9 md:self-end">
          <li className="mb-3 flex flex-wrap gap-x-5 gap-y-2">
            {path !== "/" ? (
              <a href="/" className="hover:text-accent">
                Главная
              </a>
            ) : null}
            {Object.entries(pages).map(([slug, p]) =>
              `/${slug}` === path ? null : (
                <a key={slug} href={`/${slug}`} className="hover:text-accent">
                  {p.label}
                </a>
              ),
            )}
          </li>
          <li>
            <a href={telLink} data-goal="call" className="tabular-nums hover:text-accent">
              {business.phoneDisplay}
            </a>
          </li>
          <li>
            <a href={business.vk} data-goal="vk" target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              Группа во ВКонтакте
            </a>
          </li>
          <li>
            <a href={business.yandexReviews} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              Отзывы на Яндекс Картах
            </a>
          </li>
          <li className="text-ink-3">
            {business.addressFull}
            <br />
            {business.hours}
          </li>
        </ul>
      </div>
    </footer>
  );
}
