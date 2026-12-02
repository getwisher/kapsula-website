import { guard } from "@/lib/editor/guard";
import { addRequest, deleteRequest, listRequests } from "@/lib/editor/requests";

export const dynamic = "force-dynamic";

/** Очередь правок для дизайнера (EDIT-REQUESTS.md). Только dev и только localhost — как весь редактор. */
export async function GET(request: Request) {
  const denied = guard(request);
  if (denied) return denied;
  return Response.json({ requests: await listRequests() });
}

type Body =
  | { action: "add"; page?: string; sectionId: string; sectionType: string; field?: string; element?: string; device?: string; text: string }
  | { action: "delete"; id: string };

export async function POST(request: Request) {
  const denied = guard(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as Body;
    if (body.action === "add") return Response.json({ ok: true, request: await addRequest(body) });
    if (body.action === "delete" && typeof body.id === "string") {
      await deleteRequest(body.id);
      return Response.json({ ok: true });
    }
    return Response.json({ ok: false, error: "Некорректный запрос." }, { status: 400 });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 400 });
  }
}
