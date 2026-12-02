import { guard } from "@/lib/editor/guard";
import { savePhoto } from "@/lib/editor/server";

export const dynamic = "force-dynamic";

/** Загрузка фото в public/photos. Возвращает путь для поля «Файл». */
export async function POST(request: Request) {
  const denied = guard(request);
  if (denied) return denied;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("Файл не выбран.");
    return Response.json({ ok: true, src: await savePhoto(file) });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 400 });
  }
}

/** GET здесь не нужен: отвечаем 404, чтобы в production маршрут не отличался от несуществующего. */
export function GET() {
  return new Response("Not found", { status: 404 });
}
