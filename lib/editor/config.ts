/**
 * Настройки редактора под конкретный сайт. Вместе с labels.ts это единственные файлы редактора,
 * которые отличаются между сайтами. Остальные файлы набора одинаковые и обновляются из sites/_kit/editor.
 *
 * EXTRA_EXPORTS — дополнительные объекты из content/site.ts, которые правятся во вкладке «Контакты»
 * (шаблоны сообщений, подписи кнопок и т. п.). Порядок в site.ts: сразу после business.
 */

export type ExtraExport = {
  /** Имя экспорта в content/site.ts. */
  key: string;
  /** Имя типа из content/types.ts. */
  type: string;
  /** Комментарий над экспортом в site.ts. */
  comment: string;
  /** Заголовок группы в редакторе. */
  title: string;
};

export const EXTRA_EXPORTS: ExtraExport[] = [
  {
    key: "actions",
    type: "Actions",
    comment: "Подписи кнопок: одна подпись на одно действие по всему сайту.",
    title: "Подписи кнопок",
  },
];
