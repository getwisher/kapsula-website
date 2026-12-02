"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  Laptop,
  Loader2,
  RefreshCw,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
} from "lucide-react";
import { COLOR_LABELS, CONTRAST_PAIRS, SECTION_LABELS } from "@/lib/editor/labels";
import { ArrayEditor, ObjectEditor, type Json } from "./Fields";
import { RequestsPanel, usePreviewPicker, type Pick } from "./Requests";

type Obj = { [k: string]: Json };
type Section = Obj & { type: string; id: string; hidden?: boolean };
type Theme = { light: Record<string, string>; dark: Record<string, string> };
type Data = { business: Obj; actions: Obj; sections: Section[]; nav: Json[]; assistant?: Obj };
type State = { data: Data; theme: Theme };

const TABS = [
  { id: "blocks", label: "Блоки" },
  { id: "contacts", label: "Контакты" },
  { id: "colors", label: "Цвета" },
  { id: "menu", label: "Меню" },
  // очередь правок для дизайнера (EDIT-REQUESTS.md)
  { id: "requests", label: "Правки" },
  // вкладка видна, только если у сайта есть экспорт assistant (ИИ-помощник)
  { id: "assistant", label: "Помощник" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const DEVICES = [
  { id: "phone", label: "Телефон", width: 390, Icon: Smartphone },
  { id: "tablet", label: "Планшет", width: 820, Icon: Tablet },
  { id: "desktop", label: "Компьютер", width: 0, Icon: Laptop },
] as const;

const sectionName = (s: Section) => {
  const base = SECTION_LABELS[s.type] ?? s.type;
  const title = typeof s.title === "string" ? s.title : typeof s.wordmark === "string" ? s.wordmark : "";
  return title && title !== base ? `${base} · ${title}` : base;
};

/* ---------------------------- контраст ---------------------------- */

function luminance(hex: string): number | null {
  const m = hex.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number | null {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return null;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/* ----------------------------- редактор ----------------------------- */

export function Editor() {
  const [saved, setSaved] = useState<State | null>(null);
  const [draft, setDraft] = useState<State | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [history, setHistory] = useState(0);
  const [tab, setTab] = useState<Tab>("blocks");
  const [openId, setOpenId] = useState<string | null>(null);
  const [device, setDevice] = useState<(typeof DEVICES)[number]["id"]>("phone");
  const [busy, setBusy] = useState<"save" | "undo" | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [frameKey, setFrameKey] = useState(0);
  const [picking, setPicking] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/editor", { cache: "no-store" });
    if (!res.ok) {
      setMessage({ kind: "error", text: (await res.json().catch(() => null))?.error ?? "Редактор недоступен." });
      return;
    }
    const json = await res.json();
    const state: State = { data: json.data, theme: json.theme };
    setSaved(state);
    setDraft(structuredClone(state));
    setPhotos(json.photos);
    setHistory(json.history);
  }, []);

  useEffect(() => {
    // первичная загрузка данных редактора
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setData = (fn: (d: Data) => Data) => setDraft((s) => (s ? { ...s, data: fn(s.data) } : s));
  const setSections = (fn: (s: Section[]) => Section[]) => setData((d) => ({ ...d, sections: fn(d.sections) }));

  const summary = () => {
    if (!saved || !draft) return "";
    const parts: string[] = [];
    const before = new Map(saved.data.sections.map((s) => [s.id, JSON.stringify(s)]));
    const orderChanged = saved.data.sections.map((s) => s.id).join() !== draft.data.sections.map((s) => s.id).join();
    for (const s of draft.data.sections) {
      if (!before.has(s.id)) parts.push(`добавлен блок «${sectionName(s)}»`);
      else if (before.get(s.id) !== JSON.stringify(s)) parts.push(`изменён блок «${sectionName(s)}»`);
    }
    for (const s of saved.data.sections) if (!draft.data.sections.some((x) => x.id === s.id)) parts.push(`удалён блок «${sectionName(s)}»`);
    if (orderChanged) parts.push("изменён порядок блоков");
    if (JSON.stringify(saved.data.business) !== JSON.stringify(draft.data.business) || JSON.stringify(saved.data.actions) !== JSON.stringify(draft.data.actions)) parts.push("контакты");
    if (JSON.stringify(saved.data.nav) !== JSON.stringify(draft.data.nav)) parts.push("меню");
    if (JSON.stringify(saved.data.assistant) !== JSON.stringify(draft.data.assistant)) parts.push("помощник");
    if (JSON.stringify(saved.theme) !== JSON.stringify(draft.theme)) parts.push("цвета");
    return parts.join("; ");
  };

  const post = async (body: object) => {
    const res = await fetch("/api/editor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return (await res.json().catch(() => ({ ok: false, error: "Сервер не ответил." }))) as { ok: boolean; error?: string };
  };

  const save = async () => {
    if (!draft) return;
    setBusy("save");
    setMessage(null);
    const res = await post({ action: "save", data: draft.data, theme: draft.theme, summary: summary() });
    setBusy(null);
    if (!res.ok) return setMessage({ kind: "error", text: res.error ?? "Не сохранилось." });
    setSaved(structuredClone(draft));
    setHistory((h) => h + 1);
    setMessage({ kind: "ok", text: "Сохранено. Сайт обновился." });
    setTimeout(() => setFrameKey((k) => k + 1), 600);
  };

  const undo = async () => {
    if (dirty && !confirm("Несохранённые правки пропадут. Откатить последнее сохранение?")) return;
    setBusy("undo");
    const res = await post({ action: "undo" });
    setBusy(null);
    if (!res.ok) return setMessage({ kind: "error", text: res.error ?? "Не получилось откатить." });
    // даём dev-серверу пересобрать модуль контента
    await new Promise((r) => setTimeout(r, 900));
    await load();
    setFrameKey((k) => k + 1);
    setMessage({ kind: "ok", text: "Откатила последнее сохранение." });
  };

  const upload = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/editor/upload", { method: "POST", body: form });
    const json = await res.json().catch(() => ({ ok: false, error: "Сервер не ответил." }));
    if (!json.ok) {
      setMessage({ kind: "error", text: json.error });
      return null;
    }
    setPhotos((p) => [...p, json.src].sort());
    return json.src as string;
  };

  const scrollPreviewTo = (id: string) => {
    const win = frame.current?.contentWindow;
    win?.document.getElementById(id)?.scrollIntoView({ block: "start" });
  };

  const sectionIds = useMemo(() => draft?.data.sections.map((s) => s.id) ?? [], [draft?.data.sections]);
  const onPick = useCallback((p: Pick) => {
    setPick(p);
    setPicking(false);
    setTab("requests");
  }, []);
  const onPickCancel = useCallback(() => setPicking(false), []);
  usePreviewPicker(frame, picking, sectionIds, onPick, onPickCancel, frameKey);

  if (!draft) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-100 font-sans text-zinc-600">
        {message ? message.text : <Loader2 className="size-5 animate-spin" />}
      </div>
    );
  }

  const ctx = { photos, onUpload: upload };
  const width = DEVICES.find((d) => d.id === device)!.width;

  return (
    <div data-lenis-prevent className="fixed inset-0 z-[100] flex flex-col bg-zinc-100 font-sans text-zinc-900 antialiased">
      {/* верхняя панель */}
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="font-semibold">Редактор сайта</span>
          <span className="truncate text-[13px] text-zinc-500">{String(draft.data.business.name ?? "")}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {message && (
            <span className={`hidden max-w-md truncate text-[13px] md:inline ${message.kind === "ok" ? "text-emerald-700" : "text-red-700"}`} title={message.text}>
              {message.text.split("\n")[0]}
            </span>
          )}
          {dirty && !message && <span className="hidden text-[13px] text-amber-700 md:inline">Есть несохранённые правки</span>}
          <button
            type="button"
            onClick={undo}
            disabled={busy !== null || history === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[14px] text-zinc-700 hover:bg-zinc-100 disabled:opacity-40"
            title="Вернуть сайт к состоянию до последнего сохранения"
          >
            {busy === "undo" ? <Loader2 className="size-4 animate-spin" /> : <Undo2 className="size-4" />}
            Откатить{history ? ` (${history})` : ""}
          </button>
          {dirty && (
            <button type="button" onClick={() => setDraft(structuredClone(saved))} disabled={busy !== null} className="h-9 rounded-md px-3 text-[14px] text-zinc-700 hover:bg-zinc-100">
              Отменить правки
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={!dirty || busy !== null}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 px-4 text-[14px] font-medium text-white hover:bg-zinc-700 disabled:bg-zinc-300"
          >
            {busy === "save" && <Loader2 className="size-4 animate-spin" />}
            {busy === "save" ? "Проверяю и сохраняю…" : "Сохранить"}
          </button>
        </div>
      </div>

      {message?.kind === "error" && message.text.includes("\n") && (
        <pre className="shrink-0 overflow-x-auto border-b border-red-200 bg-red-50 px-4 py-2 text-[12px] whitespace-pre-wrap text-red-800">{message.text}</pre>
      )}

      <div className="flex min-h-0 flex-1">
        {/* панель слева */}
        <aside className="flex w-[460px] shrink-0 flex-col border-r border-zinc-200 bg-white">
          <div className="flex shrink-0 gap-1 border-b border-zinc-200 px-3 pt-2">
            {TABS.filter((t) => t.id !== "assistant" || draft.data.assistant).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`-mb-px border-b-2 px-3 py-2 text-[14px] ${tab === t.id ? "border-zinc-900 font-medium text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800"}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4" data-lenis-prevent>
            {tab === "blocks" && (
              <BlocksPanel
                sections={draft.data.sections}
                setSections={setSections}
                openId={openId}
                setOpenId={(id) => {
                  setOpenId(id);
                  if (id) scrollPreviewTo(id);
                }}
                onRequest={(id) => {
                  setPick({ sectionId: id });
                  setTab("requests");
                }}
                ctx={ctx}
              />
            )}

            {tab === "contacts" && (
              <div className="flex flex-col gap-6">
                <Group title="Салон и контакты">
                  <ObjectEditor value={draft.data.business} onChange={(v) => setData((d) => ({ ...d, business: v }))} ctx={ctx} />
                </Group>
                <Group title="Подписи кнопок">
                  <ObjectEditor value={draft.data.actions} onChange={(v) => setData((d) => ({ ...d, actions: v }))} ctx={ctx} />
                </Group>
              </div>
            )}

            {tab === "colors" && <ColorsPanel theme={draft.theme} onChange={(theme) => setDraft((s) => (s ? { ...s, theme } : s))} />}

            {tab === "menu" && (
              <Group title="Пункты меню в шапке" hint="Ссылка — это # и id блока (id видно во вкладке «Блоки»). Пункты скрытых блоков не показываются.">
                <ArrayEditor k="nav" value={draft.data.nav} onChange={(v) => setData((d) => ({ ...d, nav: v }))} ctx={ctx} />
              </Group>
            )}

            {tab === "requests" && (
              <RequestsPanel
                sections={draft.data.sections}
                pick={pick}
                setPick={setPick}
                picking={picking}
                setPicking={setPicking}
                device={DEVICES.find((d) => d.id === device)!.label}
              />
            )}

            {tab === "assistant" && draft.data.assistant && (
              <Group
                title="ИИ-помощник на сайте"
                hint="Помощник отвечает по данным сайта: прайс, школа, отзывы, адрес и график берутся из блоков автоматически. Сюда — только то, чего на сайте нет (например, «по воскресеньям школа не работает»). Ключ модели задаётся в файле .env.local, не здесь."
              >
                <ObjectEditor value={draft.data.assistant} onChange={(v) => setData((d) => ({ ...d, assistant: v }))} ctx={ctx} />
              </Group>
            )}
          </div>
        </aside>

        {/* превью */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-11 shrink-0 items-center gap-1 border-b border-zinc-200 bg-zinc-50 px-3">
            {DEVICES.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setDevice(id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] ${device === id ? "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200" : "text-zinc-500 hover:text-zinc-800"}`}
              >
                <Icon className="size-4" strokeWidth={1.75} /> {label}
              </button>
            ))}
            <span className="ml-3 hidden text-[12px] text-zinc-500 lg:inline">Превью показывает сохранённую версию</span>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPicking((v) => !v)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] ${picking ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300" : "text-zinc-600 hover:bg-zinc-200"}`}
                title="Кликните место на сайте, чтобы оставить правку дизайнеру"
              >
                <Flag className="size-4" /> {picking ? "Кликните место… (Esc)" : "Правка по месту"}
              </button>
              <button type="button" onClick={() => setFrameKey((k) => k + 1)} className="inline-flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-200" aria-label="Обновить превью">
                <RefreshCw className="size-4" />
              </button>
              <a href="/" target="_blank" className="inline-flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-200" aria-label="Открыть сайт в новой вкладке">
                <ExternalLink className="size-4" />
              </a>
            </div>
          </div>
          <div className="flex min-h-0 flex-1 justify-center overflow-auto p-4">
            <iframe
              key={frameKey}
              ref={frame}
              src="/"
              title="Превью сайта"
              className="h-full rounded-lg border border-zinc-300 bg-white shadow-sm"
              style={{ width: width ? `${width}px` : "100%" }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------ блоки ------------------------------ */

function BlocksPanel({
  sections,
  setSections,
  openId,
  setOpenId,
  onRequest,
  ctx,
}: {
  sections: Section[];
  setSections: (fn: (s: Section[]) => Section[]) => void;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  onRequest: (id: string) => void;
  ctx: { photos: string[]; onUpload: (f: File) => Promise<string | null> };
}) {
  const move = (i: number, d: number) =>
    setSections((s) => {
      const j = i + d;
      if (j < 0 || j >= s.length) return s;
      const next = [...s];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const duplicate = (i: number) =>
    setSections((s) => {
      const src = s[i];
      let n = 2;
      while (s.some((x) => x.id === `${src.id}-${n}`)) n++;
      const copy = { ...structuredClone(src), id: `${src.id}-${n}` } as Section;
      return [...s.slice(0, i + 1), copy, ...s.slice(i + 1)];
    });

  const btn = "inline-flex size-7 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30";

  return (
    <div className="flex flex-col gap-2">
      <p className="mb-1 text-[13px] leading-snug text-zinc-500">
        Порядок здесь = порядок на сайте. Скрытый блок не удаляется — его можно вернуть. Нажмите на блок, чтобы править тексты, цены и фото.
      </p>
      {sections.map((s, i) => {
        const open = openId === s.id;
        return (
          <div key={s.id} className={`rounded-xl border ${open ? "border-zinc-900" : "border-zinc-200"} ${s.hidden ? "bg-zinc-50" : "bg-white"}`}>
            <div className="flex items-center gap-1 py-1 pr-1.5 pl-3">
              <button type="button" onClick={() => setOpenId(open ? null : s.id)} className="flex min-w-0 flex-1 flex-col items-start py-1.5 text-left">
                <span className={`max-w-full truncate text-[14px] font-medium ${s.hidden ? "text-zinc-400 line-through" : ""}`}>{sectionName(s)}</span>
                <span className="text-[12px] text-zinc-400">#{s.id}</span>
              </button>
              <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Выше">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className={btn} disabled={i === sections.length - 1} onClick={() => move(i, 1)} aria-label="Ниже">
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                className={btn}
                onClick={() => setSections((all) => all.map((x) => (x.id === s.id ? ({ ...x, hidden: x.hidden ? undefined : true } as Section) : x)))}
                aria-label={s.hidden ? "Показать" : "Скрыть"}
                title={s.hidden ? "Показать на сайте" : "Скрыть с сайта"}
              >
                {s.hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button type="button" className={btn} onClick={() => onRequest(s.id)} aria-label="Правка дизайнеру" title="Оставить правку дизайнеру по этому блоку">
                <Flag className="size-4" />
              </button>
              <button type="button" className={btn} onClick={() => duplicate(i)} aria-label="Дублировать" title="Дублировать блок">
                <Copy className="size-4" />
              </button>
              <button
                type="button"
                className={`${btn} hover:!text-red-600`}
                onClick={() => {
                  if (confirm(`Удалить блок «${sectionName(s)}»? (Можно не удалять, а скрыть.)`)) setSections((all) => all.filter((x) => x.id !== s.id));
                }}
                aria-label="Удалить"
                title="Удалить блок"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            {open && (
              <div className="border-t border-zinc-200 p-3">
                <ObjectEditor
                  value={s}
                  skip={["hidden"]}
                  onChange={(v) => setSections((all) => all.map((x) => (x.id === s.id ? (v as Section) : x)))}
                  ctx={ctx}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------ цвета ------------------------------ */

function ColorsPanel({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  const keys = Object.keys(theme.light);
  const set = (mode: "light" | "dark", k: string, v: string) => onChange({ ...theme, [mode]: { ...theme[mode], [k]: v } });

  return (
    <div className="flex flex-col gap-6">
      <Group title="Палитра" hint="Слева — светлая тема, справа — тёмная (включается по настройкам телефона).">
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-2">
          <span />
          <span className="text-center text-[12px] text-zinc-500">Светлая</span>
          <span className="text-center text-[12px] text-zinc-500">Тёмная</span>
          {keys.map((k) => (
            <ColorRow key={k} k={k} light={theme.light[k]} dark={theme.dark[k]} onChange={set} />
          ))}
        </div>
      </Group>

      <Group title="Проверка читаемости" hint="Текст должен быть контрастнее 4.5 : 1, иначе его плохо видно на телефоне на улице.">
        <div className="flex flex-col gap-1.5">
          {CONTRAST_PAIRS.map(([fg, bg, label]) =>
            (["light", "dark"] as const).map((mode) => {
              const c = contrast(theme[mode][fg] ?? "", theme[mode][bg] ?? "");
              if (c === null) return null;
              const ok = c >= 4.5;
              return (
                <div key={`${fg}-${bg}-${mode}`} className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-9 items-center justify-center rounded text-[11px] font-semibold" style={{ background: theme[mode][bg], color: theme[mode][fg] }}>
                      Аа
                    </span>
                    {label} <span className="text-zinc-400">· {mode === "light" ? "светлая" : "тёмная"}</span>
                  </span>
                  <span className={`tabular-nums ${ok ? "text-emerald-700" : "font-medium text-red-700"}`}>
                    {c.toFixed(1)} {ok ? "✓" : "— мало"}
                  </span>
                </div>
              );
            }),
          )}
        </div>
      </Group>
    </div>
  );
}

function ColorRow({ k, light, dark, onChange }: { k: string; light: string; dark?: string; onChange: (mode: "light" | "dark", k: string, v: string) => void }) {
  const cell = (mode: "light" | "dark", v: string | undefined) => {
    if (v === undefined) return <span />;
    const hex = /^#[0-9a-f]{6}$/i.test(v);
    return hex ? (
      <label className="flex items-center gap-1.5">
        <input type="color" value={v} onChange={(e) => onChange(mode, k, e.target.value)} className="size-8 cursor-pointer rounded border border-zinc-300 bg-white p-0.5" />
        <input value={v} onChange={(e) => onChange(mode, k, e.target.value)} className="w-[76px] rounded border border-zinc-300 px-1.5 py-1 font-mono text-[12px]" />
      </label>
    ) : (
      <input value={v} onChange={(e) => onChange(mode, k, e.target.value)} className="w-[118px] rounded border border-zinc-300 px-1.5 py-1 font-mono text-[12px]" />
    );
  };
  return (
    <>
      <span className="text-[13px] leading-tight text-zinc-700">{COLOR_LABELS[k] ?? k}</span>
      {cell("light", light)}
      {cell("dark", dark)}
    </>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {hint && <p className="mt-0.5 text-[13px] leading-snug text-zinc-500">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
