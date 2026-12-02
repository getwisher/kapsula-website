"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, ImagePlus, Plus, X } from "lucide-react";
import { FIELD_LABELS, LONG_FIELDS, READONLY_FIELDS } from "@/lib/editor/labels";

/**
 * Универсальная форма: строится по самим данным, без схемы.
 * Строки → поле/textarea, числа → число, массивы → список с ↑↓✕ и «добавить»,
 * объекты с `src` → выбор фото. Необязательные поля берутся из «соседей» по массиву:
 * если у одного купона есть waText, поле появится у всех.
 */

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Obj = { [k: string]: Json };

const isObj = (v: Json | undefined): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const label = (k: string) => FIELD_LABELS[k] ?? k;
/** Поля для продвинутых: прячутся под «Дополнительно», чтобы новичок видел только тексты, цены и фото. */
const ADVANCED_FIELDS = new Set(["anchor", "focus", "action", "draft"]);

/** Пустая копия по образцу: строки → "", числа → 0, массивы → []. Фото оставляем. */
export function blank(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return [];
  if (isObj(v)) {
    if ("src" in v) return { ...v, caption: "", alt: "" };
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)]));
  }
  return null;
}

const input =
  "w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-[14px] text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10";
const iconBtn =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30 disabled:hover:bg-transparent";

type Ctx = { photos: string[]; onUpload: (f: File) => Promise<string | null> };

function preview(v: Json): string {
  if (typeof v === "string") return v;
  if (isObj(v)) {
    for (const k of ["name", "title", "value", "label", "text", "caption", "alt", "src"]) {
      if (typeof v[k] === "string" && v[k]) return v[k] as string;
    }
  }
  return "";
}

/* ------------------------------ примитивы ------------------------------ */

function StringField({ k, value, onChange }: { k: string; value: string; onChange: (v: string) => void }) {
  const long = LONG_FIELDS.has(k) || value.length > 70;
  return long ? (
    <textarea className={`${input} min-h-20 resize-y leading-snug`} value={value} onChange={(e) => onChange(e.target.value)} />
  ) : (
    <input className={input} value={value} onChange={(e) => onChange(e.target.value)} />
  );
}

function NumberField({ value, onChange, optional }: { value: number | undefined; onChange: (v: number | undefined) => void; optional: boolean }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      className={`${input} max-w-40 tabular-nums`}
      value={value ?? ""}
      placeholder={optional ? "не указано" : "0"}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === "") onChange(optional ? undefined : 0);
        else onChange(Number(raw));
      }}
    />
  );
}

/* -------------------------------- фото -------------------------------- */

function PhotoField({ value, onChange, ctx }: { value: string; onChange: (v: string) => void; ctx: Ctx }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={value} alt="" className="size-20 shrink-0 rounded-md border border-zinc-200 bg-zinc-100 object-cover" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <select className={input} value={value} onChange={(e) => onChange(e.target.value)}>
          {!ctx.photos.includes(value) && <option value={value}>{value}</option>}
          {ctx.photos.map((p) => (
            <option key={p} value={p}>
              {p.replace("/photos/", "")}
            </option>
          ))}
        </select>
        <label className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-zinc-400 px-2.5 py-1 text-[13px] text-zinc-700 hover:border-zinc-900 hover:text-zinc-900">
          <ImagePlus className="size-4" strokeWidth={1.75} />
          {busy ? "Загружаю…" : "Загрузить новое"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            disabled={busy}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setBusy(true);
              const src = await ctx.onUpload(f);
              setBusy(false);
              if (src) onChange(src);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </div>
  );
}

/* ------------------------------- объект ------------------------------- */

export function ObjectEditor({
  value,
  onChange,
  ctx,
  siblings = [],
  skip = [],
}: {
  value: Obj;
  onChange: (v: Obj) => void;
  ctx: Ctx;
  siblings?: Obj[];
  skip?: string[];
}) {
  // объединение ключей с «соседями», чтобы показать необязательные поля
  const keys: string[] = [];
  for (const o of [value, ...siblings]) for (const k of Object.keys(o)) if (!keys.includes(k) && !skip.includes(k)) keys.push(k);
  const optional = (k: string) => siblings.some((s) => !(k in s)) || !(k in value);
  const template = (k: string) => (k in value ? value[k] : siblings.find((s) => k in s)?.[k]);

  const set = (k: string, v: Json | undefined) => {
    const next = { ...value };
    if (v === undefined || (v === "" && optional(k))) delete next[k];
    else next[k] = v;
    onChange(next);
  };

  // технические поля (тип, id, вариант) не показываем: их меняет только дизайнер
  const visible = keys.filter((k) => !READONLY_FIELDS.has(k));
  const basic = visible.filter((k) => !ADVANCED_FIELDS.has(k));
  const advanced = visible.filter((k) => ADVANCED_FIELDS.has(k));

  const render = (k: string) => {
        const v = value[k];

        const tpl = template(k);
        // необязательное составное поле, которого нет: кнопка «добавить»
        if (v === undefined && (isObj(tpl) || Array.isArray(tpl))) {
          return (
            <button
              key={k}
              type="button"
              onClick={() => set(k, blank(tpl!))}
              className="inline-flex w-fit items-center gap-1 text-[13px] text-zinc-600 hover:text-zinc-900"
            >
              <Plus className="size-3.5" /> {label(k)}
            </button>
          );
        }

        return (
          <Field key={k} k={k} removable={optional(k) && v !== undefined && (isObj(v) || Array.isArray(v))} onRemove={() => set(k, undefined)}>
            {k === "src" && typeof v === "string" ? (
              <PhotoField value={v} onChange={(x) => set(k, x)} ctx={ctx} />
            ) : typeof (v ?? tpl) === "number" ? (
              <NumberField value={v as number | undefined} optional={optional(k)} onChange={(x) => set(k, x)} />
            ) : typeof (v ?? tpl) === "boolean" ? (
              <input type="checkbox" className="size-4" checked={Boolean(v)} onChange={(e) => set(k, e.target.checked)} />
            ) : typeof (v ?? tpl) === "string" ? (
              <StringField k={k} value={(v as string) ?? ""} onChange={(x) => set(k, x)} />
            ) : Array.isArray(v) ? (
              <ArrayEditor k={k} value={v} onChange={(x) => set(k, x)} ctx={ctx} />
            ) : isObj(v) ? (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50/60 p-3">
                <ObjectEditor value={v} onChange={(x) => set(k, x)} ctx={ctx} siblings={siblings.map((s) => s[k]).filter(isObj)} />
              </div>
            ) : null}
          </Field>
        );
  };

  return (
    <div className="flex flex-col gap-3">
      {basic.map(render)}
      {advanced.length ? (
        <details className="group rounded-md border border-dashed border-zinc-200 px-2.5 py-1.5">
          <summary className="cursor-pointer text-[12px] text-zinc-500 select-none group-open:mb-2">Дополнительно (для продвинутых)</summary>
          <div className="flex flex-col gap-3">{advanced.map(render)}</div>
        </details>
      ) : null}
    </div>
  );
}

function Field({ k, children, removable, onRemove }: { k: string; children: React.ReactNode; removable: boolean; onRemove: () => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-zinc-600">{label(k)}</span>
        {removable && (
          <button type="button" onClick={onRemove} className="text-[12px] text-zinc-400 hover:text-red-600">
            убрать
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

/* ------------------------------- массив ------------------------------- */

function move<T>(arr: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function ArrayEditor({ k, value, onChange, ctx }: { k: string; value: Json[]; onChange: (v: Json[]) => void; ctx: Ctx }) {
  const [open, setOpen] = useState<number | null>(null);
  const objects = value.every(isObj);
  const add = () => {
    const tpl = value.at(-1);
    onChange([...value, tpl === undefined ? "" : blank(tpl)]);
    setOpen(value.length);
  };

  return (
    <div className="flex flex-col gap-1.5">
      {value.map((item, i) => {
        const controls = (
          <div className="flex shrink-0">
            <button type="button" className={iconBtn} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label="Выше" title="Выше">
              <ArrowUp className="size-3.5" />
            </button>
            <button type="button" className={iconBtn} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Ниже" title="Ниже">
              <ArrowDown className="size-3.5" />
            </button>
            <button
              type="button"
              className={`${iconBtn} hover:!text-red-600`}
              onClick={() => {
                if (isObj(item) && !confirm(`Удалить «${preview(item) || "эту позицию"}»?`)) return;
                onChange(value.filter((_, j) => j !== i));
              }}
              aria-label="Удалить"
              title="Удалить"
            >
              <X className="size-3.5" />
            </button>
          </div>
        );

        if (!objects) {
          return (
            <div key={i} className="flex items-center gap-1">
              <input className={input} value={String(item ?? "")} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
              {controls}
            </div>
          );
        }

        const obj = item as Obj;
        const isOpen = open === i;
        const title = preview(obj) || `#${i + 1}`;
        const price = typeof obj.price === "number" ? `${obj.price} ₽` : "";
        return (
          <div key={i} className="rounded-lg border border-zinc-200 bg-white">
            <div className="flex items-center gap-1 pr-1">
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 items-center gap-1.5 px-2.5 py-2 text-left">
                {isOpen ? <ChevronDown className="size-4 shrink-0 text-zinc-400" /> : <ChevronRight className="size-4 shrink-0 text-zinc-400" />}
                {typeof obj.src === "string" && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={obj.src} alt="" className="size-7 shrink-0 rounded object-cover" />
                )}
                <span className="truncate text-[14px] text-zinc-900">{title}</span>
                {price && <span className="ml-auto shrink-0 pl-2 text-[13px] text-zinc-500 tabular-nums">{price}</span>}
              </button>
              {controls}
            </div>
            {isOpen && (
              <div className="border-t border-zinc-100 p-3">
                <ObjectEditor
                  value={obj}
                  onChange={(x) => onChange(value.map((y, j) => (j === i ? x : y)))}
                  ctx={ctx}
                  siblings={value.filter((_, j) => j !== i).filter(isObj)}
                />
              </div>
            )}
          </div>
        );
      })}
      <button type="button" onClick={add} className="mt-1 inline-flex w-fit items-center gap-1 text-[13px] font-medium text-zinc-700 hover:text-zinc-950">
        <Plus className="size-3.5" /> Добавить{k === "services" ? " услугу" : k === "items" ? " позицию" : k === "photos" ? " фото" : ""}
      </button>
    </div>
  );
}
