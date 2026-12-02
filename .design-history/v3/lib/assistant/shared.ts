/** Общие для сервера и виджета типы и лимиты ИИ-помощника. Без импортов контента: безопасно для клиента. */

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ChatFallback = {
  kind: "fallback" | "limit";
  reason: "not_configured" | "disabled" | "provider_limit" | "upstream_error" | "empty" | "rate_limit";
  message: string;
};

export const CHAT_LIMITS = {
  /** Символов в одном сообщении посетителя. */
  messageChars: 500,
  /** Символов в реплике помощника, которую виджет присылает обратно как историю. */
  assistantChars: 2000,
  /** Сколько последних реплик уходит модели. */
  history: 12,
  /** Лимит сообщений с одного IP. */
  perMinute: 8,
  perDay: 40,
} as const;

/** Событие «открыть чат»: кнопка «Спросить» в мобильном доке → виджет. */
export const CHAT_OPEN_EVENT = "kapsula:chat-open";
