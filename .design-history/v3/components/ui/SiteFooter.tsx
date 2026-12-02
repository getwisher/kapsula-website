import { business } from "@/content/site";
import { telLink } from "@/lib/links";

export function SiteFooter() {
  return (
    <footer className="border-t border-line pb-28 md:pb-0">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 md:py-20 lg:px-10">
        <div className="md:col-span-7">
          <p aria-hidden className="font-display text-[clamp(5rem,16vw,12rem)] leading-[0.8] font-light tracking-[-0.12em] text-ink">
            B<span className="italic">C</span>
          </p>
          <p className="mt-6 text-small text-ink-3">
            {business.name} · {business.nameLatin}
            <br />
            {business.kind}, {business.city}
          </p>
        </div>
        <ul className="flex flex-col gap-3 text-small md:col-span-4 md:col-start-9 md:self-end">
          <li>
            <a href={telLink} className="tabular-nums hover:text-accent">
              {business.phoneDisplay}
            </a>
          </li>
          <li>
            <a href={business.vk} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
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
