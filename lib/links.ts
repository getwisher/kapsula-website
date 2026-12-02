import { business } from "@/content/site";

/** Все ссылки действий в одном месте. Сайт ничего не собирает и не отправляет. */
export const telLink = `tel:${business.phoneE164}`;

export function formatPrice(rub: number, from?: boolean): string {
  const n = rub.toLocaleString("ru-RU").replace(/\s/g, "\u00a0");
  return `${from ? "от\u00a0" : ""}${n}\u00a0₽`;
}

/** Событие «открыть вкладку прайса»: плитки направлений → прайс. */
export const PRICE_TAB_EVENT = "kapsula:price-tab";

declare global {
  interface Window {
    /** Вкладка прайса, которую попросили открыть до гидрации прайса. */
    kapsulaPriceTab?: string;
  }
}
