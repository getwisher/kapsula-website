import { assistant, business } from "@/content/site";
import { buildSystemPrompt } from "@/lib/assistant/prompt";
import { CHAT_LIMITS, type ChatFallback, type ChatMessage } from "@/lib/assistant/shared";

/**
 * ИИ-помощник: OpenAI-совместимый /chat/completions через fetch (по умолчанию OpenRouter, бесплатные модели).
 * Работает и в production. Ключ только на сервере (AI_API_KEY в .env.local / переменных хостинга).
 *
 * Ответ клиенту:
 *  - text/plain поток — текст модели по мере генерации;
 *  - application/json { kind: "fallback" | "limit", message } — виджет показывает запись и звонок.
 * Содержимое переписки НЕ логируется: в консоль уходят только коды ошибок.
 */

export const dynamic = "force-dynamic";

const BASE_URL = (process.env.AI_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/+$/, "");
const MODEL = process.env.AI_MODEL || "qwen/qwen3.8-27b:free";
const FALLBACK_MODELS = (process.env.AI_FALLBACK_MODELS ?? "google/gemma-4-31b-it:free")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3101";
const IS_OPENROUTER = BASE_URL.includes("openrouter.ai");

/* ------------------------------ ответы ------------------------------ */

function fallback(reason: ChatFallback["reason"], status = 200) {
  const body: ChatFallback = {
    kind: "fallback",
    reason,
    message: `Сейчас не получается ответить. Запишитесь онлайн или позвоните ${business.phoneDisplay}, на вопросы ответят в студии.`,
  };
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

function limited(message: string) {
  const body: ChatFallback = { kind: "limit", reason: "rate_limit", message };
  return Response.json(body, { status: 429, headers: { "cache-control": "no-store" } });
}

const bad = (status: 400 | 403 | 405 | 413, error: string) => Response.json({ error }, { status });

/* ------------------------- лимит по IP (в памяти) ------------------------- */

type Bucket = { minute: number[]; day: number; dayStart: number };
const buckets = new Map<string, Bucket>();

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim() || "local";
}

/** null — можно; строка — текст отказа. */
function takeToken(ip: string): string | null {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (now - b.dayStart > 86_400_000) buckets.delete(k);
  }
  const b = buckets.get(ip) ?? { minute: [], day: 0, dayStart: now };
  if (now - b.dayStart > 86_400_000) {
    b.day = 0;
    b.dayStart = now;
  }
  b.minute = b.minute.filter((t) => now - t < 60_000);
  buckets.set(ip, b);
  if (b.day >= CHAT_LIMITS.perDay) return "На сегодня вопросов много. Запишитесь онлайн или позвоните, ответим по телефону.";
  if (b.minute.length >= CHAT_LIMITS.perMinute) return "Много сообщений подряд. Подождите минуту и спросите снова.";
  b.minute.push(now);
  b.day += 1;
  return null;
}

/* ---------------------------- проверки ---------------------------- */

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    if (new URL(origin).host !== host) return false;
  } catch {
    return false;
  }
  const site = req.headers.get("sec-fetch-site");
  return !site || site === "same-origin";
}

function parseMessages(body: unknown): ChatMessage[] | null {
  if (typeof body !== "object" || body === null) return null;
  const raw = (body as { messages?: unknown }).messages;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 40) return null;
  const out: ChatMessage[] = [];
  for (const m of raw) {
    if (typeof m !== "object" || m === null) return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim();
    if (!text) return null;
    if (role === "user" && text.length > CHAT_LIMITS.messageChars) return null;
    out.push({ role, content: text.slice(0, CHAT_LIMITS.assistantChars) });
  }
  if (out.at(-1)?.role !== "user") return null;
  return out.slice(-CHAT_LIMITS.history);
}

/* --------------------------- поток модели --------------------------- */

/** Читает SSE OpenAI-совместимого API и отдаёт куски текста. Бросает ошибку, если провайдер прислал error. */
async function* deltas(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const lineText = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!lineText.startsWith("data:")) continue; // комментарии «: OPENROUTER PROCESSING» и пустые строки
        const data = lineText.slice(5).trim();
        if (data === "[DONE]") return;
        let json: { error?: unknown; choices?: { delta?: { content?: string | null } }[] };
        try {
          json = JSON.parse(data);
        } catch {
          continue;
        }
        if (json.error) throw new Error("provider_error");
        const piece = json.choices?.[0]?.delta?.content;
        if (piece) yield piece;
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/** Вырезает блок рассуждений <think>…</think>, если модель его прислала в тексте ответа. */
function stripThinking(source: AsyncGenerator<string>): AsyncGenerator<string> {
  return (async function* () {
    let pending = "";
    let mode: "start" | "think" | "text" = "start";
    for await (const piece of source) {
      if (mode === "text") {
        yield piece;
        continue;
      }
      pending += piece;
      if (mode === "start") {
        const trimmed = pending.trimStart();
        if (trimmed.length < 7 && "<think>".startsWith(trimmed)) continue;
        if (trimmed.startsWith("<think>")) mode = "think";
        else {
          mode = "text";
          yield pending;
          pending = "";
          continue;
        }
      }
      const end = pending.indexOf("</think>");
      if (end >= 0) {
        const rest = pending.slice(end + 8).trimStart();
        pending = "";
        mode = "text";
        if (rest) yield rest;
      }
    }
    if (mode === "start" && pending.trim()) yield pending;
  })();
}

/* ------------------------------- POST ------------------------------- */

export async function POST(req: Request) {
  if (!sameOrigin(req)) return bad(403, "forbidden");

  const raw = await req.text();
  if (raw.length > 24_000) return bad(413, "too_large");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return bad(400, "bad_json");
  }
  const messages = parseMessages(body);
  if (!messages) return bad(400, "bad_messages");

  if (!assistant.enabled) return fallback("disabled");

  // Лимит считаем до проверки ключа: защищает и квоту провайдера, и сам сервер
  const denied = takeToken(clientIp(req));
  if (denied) return limited(denied);

  const key = process.env.AI_API_KEY;
  if (!key) return fallback("not_configured");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);

  let upstream: Response;
  try {
    upstream = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        ...(IS_OPENROUTER ? { "HTTP-Referer": SITE_URL, "X-Title": `${business.nameLatin} site assistant` } : {}),
      },
      body: JSON.stringify({
        model: MODEL,
        // OpenRouter сам переключится на следующую модель, если первая перегружена или недоступна
        ...(FALLBACK_MODELS.length ? { models: [MODEL, ...FALLBACK_MODELS] } : {}),
        ...(IS_OPENROUTER ? { reasoning: { exclude: true } } : {}),
        stream: true,
        temperature: 0.3,
        max_tokens: 500,
        messages: [{ role: "system", content: buildSystemPrompt() }, ...messages],
      }),
    });
  } catch {
    clearTimeout(timer);
    console.warn("[chat] upstream unreachable or timeout");
    return fallback("upstream_error");
  }

  if (!upstream.ok || !upstream.body) {
    clearTimeout(timer);
    console.warn(`[chat] upstream status ${upstream.status}`);
    return fallback(upstream.status === 429 ? "provider_limit" : "upstream_error");
  }

  // Ждём первый кусок текста: если провайдер сразу прислал ошибку или пустоту — честный fallback, а не пустой ответ
  const gen = stripThinking(deltas(upstream.body));
  let first: IteratorResult<string>;
  try {
    first = await gen.next();
  } catch {
    clearTimeout(timer);
    console.warn("[chat] provider error in stream");
    return fallback("upstream_error");
  }
  if (first.done) {
    clearTimeout(timer);
    return fallback("empty");
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      ctrl.enqueue(encoder.encode(first.value));
      try {
        for await (const piece of gen) ctrl.enqueue(encoder.encode(piece));
      } catch {
        console.warn("[chat] stream interrupted");
      } finally {
        clearTimeout(timer);
        ctrl.close();
      }
    },
    cancel() {
      clearTimeout(timer);
      controller.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

export function GET() {
  return bad(405, "method_not_allowed");
}
