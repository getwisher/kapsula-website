import { editorEnabled } from "./server";

/**
 * Редактор пишет в исходники, поэтому пускаем только:
 * 1) в dev-режиме; 2) с этого же компьютера (localhost), а не из локальной сети;
 * 3) для POST — только со страницы самого редактора (same-origin).
 */
export function guard(request: Request): Response | null {
  if (!editorEnabled) return new Response("Not found", { status: 404 });

  const host = (request.headers.get("host") ?? "").split(":")[0];
  if (!["localhost", "127.0.0.1", "[::1]"].includes(host)) {
    return Response.json({ ok: false, error: "Редактор доступен только на этом компьютере (localhost)." }, { status: 403 });
  }

  if (request.method !== "GET") {
    const origin = request.headers.get("origin");
    if (!origin || new URL(origin).host !== request.headers.get("host")) {
      return Response.json({ ok: false, error: "Запрос не со страницы редактора." }, { status: 403 });
    }
  }
  return null;
}
