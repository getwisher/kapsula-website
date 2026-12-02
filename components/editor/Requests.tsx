"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Crosshair, Loader2, Trash2, X } from "lucide-react";
import { FIELD_LABELS, READONLY_FIELDS, SECTION_LABELS } from "@/lib/editor/labels";

/**
 * Вкладка «Правки»: очередь задач для дизайнера с точным адресом —
 * блок (+ файл компонента), поле, элемент, экран. Claude выполняет только её,
 * поэтому не нужно искать «что именно имелось в виду» по всему сайту.
 */

export type EditRequest = {
  id: string;
  done: boolean;
  date: string;
  page?: string;
  sectionId: string;
  sectionType: string;
  component: string;
  field?: string;
  element?: string;
  device?: string;
  text: string;
  result?: string;
};

export type Pick = { sectionId: string; element?: string };

type SectionLite = { id: string; type: string; hidden?: boolean; [k: string]: unknown };

const input =
  "w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-[14px] text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10";

export function RequestsPanel({
  page,
  sections,
  pick,
  setPick,
  picking,
  setPicking,
  device,
}: {
  /** Страница, где оставляют правку ("/svadba"). У одностраничного сайта не передаётся. */
  page?: string;
  sections: SectionLite[];
  pick: Pick | null;
  setPick: (p: Pick | null) => void;
  picking: boolean;
  setPicking: (v: boolean) => void;
  device: string;
}) {
  const [list, setList] = useState<EditRequest[] | null>(null);
  const [sectionId, setSectionId] = useState(pick?.sectionId ?? sections[0]?.id ?? "");
  const [field, setField] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/editor/requests", { cache: "no-store" });
    const json = await res.json().catch(() => ({ requests: [] }));
    setList(json.requests ?? []);
  };

  useEffect(() => {
    // первичная загрузка очереди
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  // выбор блока кликом в превью подставляет блок в форму
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (pick?.sectionId) setSectionId(pick.sectionId);
  }, [pick]);

  // сменили страницу: блок из списка этой страницы
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!sections.some((s) => s.id === sectionId)) setSectionId(sections[0]?.id ?? "");
  }, [sections, sectionId]);

  const section = sections.find((s) => s.id === sectionId);
  const fields = section ? Object.keys(section).filter((k) => !READONLY_FIELDS.has(k) && k !== "hidden") : [];

  const add = async () => {
    if (!section) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/editor/requests", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "add",
        page,
        sectionId: section.id,
        sectionType: section.type,
        field: field ? `${field} (${FIELD_LABELS[field] ?? field})` : undefined,
        element: pick?.sectionId === section.id ? pick.element : undefined,
        device,
        text,
      }),
    });
    const json = await res.json().catch(() => ({ ok: false, error: "Сервер не ответил." }));
    setBusy(false);
    if (!json.ok) return setError(json.error);
    setText("");
    setField("");
    setPick(null);
    void load();
  };

  const remove = async (id: string) => {
    await fetch("/api/editor/requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "delete", id }) });
    void load();
  };

  const open = (list ?? []).filter((r) => !r.done);
  const done = (list ?? []).filter((r) => r.done);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Правка для дизайнера</h2>
          <p className="mt-0.5 text-[13px] leading-snug text-zinc-500">
            То, что нельзя поменять полями: «заголовок крупнее», «фото в два ряда», «другой вариант блока». Точнее всего — кликнуть место прямо в превью.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPicking(!picking)}
          className={`inline-flex w-fit items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium ${picking ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300" : "bg-zinc-900 text-white hover:bg-zinc-700"}`}
        >
          <Crosshair className="size-4" />
          {picking ? "Кликните место в превью… (Esc — отмена)" : "Указать место в превью"}
        </button>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-zinc-600">Блок{page ? ` на странице ${page}` : ""}</span>
          <select className={input} value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {(SECTION_LABELS[s.type] ?? s.type) + ` · #${s.id}` + (s.hidden ? " (скрыт)" : "")}
              </option>
            ))}
          </select>
        </label>

        {pick?.element && pick.sectionId === sectionId && (
          <div className="flex items-start gap-2 rounded-md bg-amber-50 px-2.5 py-2 text-[13px] text-amber-900">
            <span className="min-w-0 flex-1">
              Выбран элемент: <span className="font-medium">{pick.element}</span>
            </span>
            <button type="button" onClick={() => setPick(null)} aria-label="Сбросить элемент" className="text-amber-700 hover:text-amber-950">
              <X className="size-4" />
            </button>
          </div>
        )}

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-zinc-600">Поле (необязательно)</span>
          <select className={input} value={field} onChange={(e) => setField(e.target.value)}>
            <option value="">— весь блок —</option>
            {fields.map((k) => (
              <option key={k} value={k}>
                {FIELD_LABELS[k] ?? k}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-zinc-600">Что поменять</span>
          <textarea
            className={`${input} min-h-24 resize-y leading-snug`}
            value={text}
            maxLength={1000}
            placeholder="Например: на телефоне заголовок слишком крупный, переносится на 4 строки — сделать в 2–3 строки"
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <p className="text-[12px] text-zinc-500">Экран сейчас: {device}. Он запишется в правку.</p>
        {error && <p className="text-[13px] text-red-700">{error}</p>}
        <button
          type="button"
          onClick={add}
          disabled={busy || !text.trim() || !section}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-md bg-zinc-900 px-4 text-[14px] font-medium text-white hover:bg-zinc-700 disabled:bg-zinc-300"
        >
          {busy && <Loader2 className="size-4 animate-spin" />} В очередь
        </button>
      </section>

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold">Очередь · {open.length}</h2>
          <span className="text-[12px] text-zinc-500">файл EDIT-REQUESTS.md</span>
        </div>
        {open.length > 0 && (
          <p className="rounded-md bg-zinc-100 px-2.5 py-2 text-[13px] leading-snug text-zinc-700">
            Когда очередь готова, напишите Claude: <span className="font-medium">«сделай правки из очереди»</span>. Он откроет только эти места.
          </p>
        )}
        {list === null && <Loader2 className="size-4 animate-spin text-zinc-400" />}
        {list && open.length === 0 && <p className="text-[13px] text-zinc-500">Открытых правок нет.</p>}
        {open.map((r) => (
          <Item key={r.id} r={r} onDelete={() => remove(r.id)} />
        ))}
        {done.length > 0 && (
          <details className="mt-2">
            <summary className="cursor-pointer text-[13px] text-zinc-600">Выполнено · {done.length}</summary>
            <div className="mt-2 flex flex-col gap-2">
              {done
                .slice()
                .reverse()
                .map((r) => (
                  <Item key={r.id} r={r} />
                ))}
            </div>
          </details>
        )}
      </section>
    </div>
  );
}

function Item({ r, onDelete }: { r: EditRequest; onDelete?: () => void }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-2.5 text-[13px]">
      <div className="flex items-start gap-2">
        {r.done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <Circle className="mt-0.5 size-4 shrink-0 text-zinc-400" />}
        <div className="min-w-0 flex-1">
          <div className="text-zinc-900">{r.text}</div>
          <div className="mt-1 text-[12px] leading-snug text-zinc-500">
            {r.page ? `${r.page} · ` : ""}
            {SECTION_LABELS[r.sectionType] ?? r.sectionType} #{r.sectionId}
            {r.field ? ` · ${r.field}` : ""}
            {r.element ? ` · ${r.element}` : ""}
            {r.device ? ` · ${r.device}` : ""} · {r.date}
          </div>
          {r.result && <div className="mt-1 text-[12px] text-emerald-800">{r.result}</div>}
        </div>
        {onDelete && (
          <button type="button" onClick={onDelete} className="text-zinc-400 hover:text-red-600" aria-label="Удалить правку">
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Режим выбора места в превью: подсветка секции под курсором, клик = выбор.
 * Превью same-origin, поэтому слушаем документ iframe напрямую.
 */
export function usePreviewPicker(
  frame: React.RefObject<HTMLIFrameElement | null>,
  active: boolean,
  sectionIds: string[],
  onPick: (p: Pick) => void,
  onCancel: () => void,
  reloadKey: number,
) {
  useEffect(() => {
    if (!active) return;
    const doc = frame.current?.contentDocument;
    if (!doc) return;

    const box = doc.createElement("div");
    box.setAttribute("data-editor-pick", "");
    Object.assign(box.style, {
      position: "fixed",
      pointerEvents: "none",
      zIndex: "2147483647",
      border: "2px solid #f59e0b",
      background: "rgba(245,158,11,0.08)",
      borderRadius: "6px",
      transition: "all 80ms ease-out",
    } satisfies Partial<CSSStyleDeclaration>);
    const tag = doc.createElement("div");
    Object.assign(tag.style, {
      position: "absolute",
      top: "-22px",
      left: "-2px",
      background: "#f59e0b",
      color: "#111",
      font: "600 11px/1 system-ui, sans-serif",
      padding: "4px 6px",
      borderRadius: "4px",
      whiteSpace: "nowrap",
    } satisfies Partial<CSSStyleDeclaration>);
    box.appendChild(tag);
    doc.body.appendChild(box);

    const sectionOf = (el: Element | null) => {
      for (let n: Element | null = el; n; n = n.parentElement) if (n.id && sectionIds.includes(n.id)) return n as HTMLElement;
      return null;
    };
    const describe = (el: Element) => {
      const t = (el as HTMLElement).innerText?.replace(/\s+/g, " ").trim() ?? "";
      const img = el.tagName === "IMG" ? (el as HTMLImageElement).alt : "";
      const label = t ? `«${t.slice(0, 70)}${t.length > 70 ? "…" : ""}»` : img ? `фото «${img.slice(0, 60)}»` : "";
      return `<${el.tagName.toLowerCase()}> ${label}`.trim();
    };

    const move = (e: MouseEvent) => {
      const el = e.target as Element;
      const sec = sectionOf(el);
      if (!sec) return void (box.style.opacity = "0");
      const r = el.getBoundingClientRect();
      Object.assign(box.style, { opacity: "1", top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` });
      tag.textContent = `#${sec.id} · ${el.tagName.toLowerCase()}`;
    };
    const click = (e: MouseEvent) => {
      const sec = sectionOf(e.target as Element);
      if (!sec) return;
      e.preventDefault();
      e.stopPropagation();
      onPick({ sectionId: sec.id, element: describe(e.target as Element) });
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onCancel();

    doc.addEventListener("mousemove", move, true);
    doc.addEventListener("click", click, true);
    doc.addEventListener("keydown", key, true);
    window.addEventListener("keydown", key, true);
    return () => {
      doc.removeEventListener("mousemove", move, true);
      doc.removeEventListener("click", click, true);
      doc.removeEventListener("keydown", key, true);
      window.removeEventListener("keydown", key, true);
      box.remove();
    };
  }, [frame, active, sectionIds, onPick, onCancel, reloadKey]);
}
