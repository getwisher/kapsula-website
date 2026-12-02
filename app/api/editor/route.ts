import { EXTRA_EXPORTS } from "@/lib/editor/config";
import { guard } from "@/lib/editor/guard";
import { historyCount, listPhotos, readTheme, save, undo, type ContentData, type Theme } from "@/lib/editor/server";

export const dynamic = "force-dynamic";

/** Текущее состояние сайта для редактора. Читаем исходник заново, а не из кэша модуля. */
export async function GET(request: Request) {
  const denied = guard(request);
  if (denied) return denied;

  // Свежий импорт: после сохранения dev-сервер пересобирает модуль контента.
  const content = await import("@/content/site");
  const data: ContentData = {
    business: content.business,
    extras: Object.fromEntries(EXTRA_EXPORTS.map((e) => [e.key, (content as Record<string, unknown>)[e.key]])),
    sections: content.sections,
    nav: content.nav,
    // ИИ-помощник есть не у всех сайтов: поле появляется, только если в content/site.ts есть экспорт assistant
    ...("assistant" in content ? { assistant: (content as { assistant?: unknown }).assistant } : {}),
    // многостраничность необязательна: у одностраничных сайтов экспортов meta и pages нет
    ...("meta" in content ? { meta: (content as { meta?: unknown }).meta } : {}),
    ...("pages" in content ? { pages: (content as { pages?: Record<string, unknown> }).pages } : {}),
  };
  return Response.json({
    data,
    theme: await readTheme(),
    photos: await listPhotos(),
    history: await historyCount(),
  });
}

type Body = { action: "save"; data: ContentData; theme: Theme; summary?: string } | { action: "undo" };

export async function POST(request: Request) {
  const denied = guard(request);
  if (denied) return denied;

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ ok: false, error: "Некорректный запрос." }, { status: 400 });
  }

  try {
    const result = body.action === "undo" ? await undo() : await save(body.data, body.theme, body.summary ?? "");
    return Response.json(result, { status: result.ok ? 200 : 422 });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 400 });
  }
}
