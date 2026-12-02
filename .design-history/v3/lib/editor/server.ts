import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

/**
 * Серверная часть редактора /edit. Работает ТОЛЬКО в dev (`next dev`):
 * пишет прямо в исходники проекта — content/site.ts и app/theme.css.
 *
 * Сохранение атомарно по смыслу: бэкап → запись → tsc --noEmit.
 * Если типы не сошлись (например, удалили обязательное поле), файлы откатываются из бэкапа.
 */

const root = process.cwd();
const FILES = {
  content: path.join(/*turbopackIgnore: true*/ root, "content", "site.ts"),
  theme: path.join(/*turbopackIgnore: true*/ root, "app", "theme.css"),
  log: path.join(/*turbopackIgnore: true*/ root, "DESIGN-LOG.md"),
  photos: path.join(/*turbopackIgnore: true*/ root, "public", "photos"),
  history: path.join(/*turbopackIgnore: true*/ root, ".editor-history"),
};

export const editorEnabled = process.env.NODE_ENV === "development";

export type ThemeVars = Record<string, string>;
export type Theme = { light: ThemeVars; dark: ThemeVars };

export type ContentData = {
  business: unknown;
  actions: unknown;
  sections: unknown[];
  nav: unknown[];
  /** Необязательно: ИИ-помощник (есть не у всех сайтов). */
  assistant?: unknown;
};

/* ---------------------------- тема ---------------------------- */

function parseVars(block: string): ThemeVars {
  const vars: ThemeVars = {};
  for (const m of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  return vars;
}

export async function readTheme(): Promise<Theme> {
  const css = await fs.readFile(FILES.theme, "utf8");
  const darkStart = css.indexOf("@media (prefers-color-scheme: dark)");
  const lightPart = darkStart === -1 ? css : css.slice(0, darkStart);
  const darkPart = darkStart === -1 ? "" : css.slice(darkStart);
  return { light: parseVars(lightPart), dark: parseVars(darkPart) };
}

const cssValue = /^[#\w\s.,()%-]+$/;

function renderTheme(theme: Theme): string {
  const block = (vars: ThemeVars, indent: string) =>
    Object.entries(vars)
      .map(([k, v]) => {
        if (!/^[\w-]+$/.test(k) || !cssValue.test(v)) throw new Error(`Недопустимое значение цвета: --${k}: ${v}`);
        return `${indent}--${k}: ${v};`;
      })
      .join("\n");
  return [
    "/* Цвета сайта. Файл перезаписывает редактор /edit — можно править и руками.",
    "   Светлая тема — :root, тёмная — блок prefers-color-scheme: dark. */",
    "",
    ":root {",
    block(theme.light, "  "),
    "}",
    "",
    "@media (prefers-color-scheme: dark) {",
    "  :root {",
    block(theme.dark, "    "),
    "  }",
    "}",
    "",
  ].join("\n");
}

/* --------------------------- контент --------------------------- */

function renderContent(data: ContentData, header: string): string {
  const json = (v: unknown) => JSON.stringify(v, null, 2);
  return [
    header.trimEnd(),
    "",
    `import type { Actions, ${data.assistant !== undefined ? "Assistant, " : ""}Business, NavItem, Section } from "./types";`,
    "",
    'export * from "./types";',
    "",
    `export const business: Business = ${json(data.business)};`,
    "",
    "/** Подписи кнопок: одна подпись на одно действие по всему сайту. */",
    `export const actions: Actions = ${json(data.actions)};`,
    "",
    `export const sections: Section[] = ${json(data.sections)};`,
    "",
    "/** Навигация верхней строки: только якоря существующих секций. */",
    `export const nav: NavItem[] = ${json(data.nav)};`,
    "",
    ...(data.assistant !== undefined
      ? [
          "/** ИИ-помощник: приветствие, быстрые вопросы и доп. правила. Выключить: enabled: false. */",
          `export const assistant: Assistant = ${json(data.assistant)};`,
          "",
        ]
      : []),
  ].join("\n");
}

async function contentHeader(): Promise<string> {
  const src = await fs.readFile(FILES.content, "utf8");
  const m = src.match(/^\/\*\*[\s\S]*?\*\//);
  return m ? m[0] + "\n" : "";
}

/** Базовая проверка до записи: чтобы не записать заведомо сломанную структуру. */
function validate(data: ContentData) {
  if (!Array.isArray(data.sections) || data.sections.length === 0) throw new Error("На странице должна остаться хотя бы одна секция.");
  if (data.assistant !== undefined) {
    const a = data.assistant as { quickQuestions?: unknown; greeting?: unknown };
    if (!Array.isArray(a.quickQuestions) || a.quickQuestions.some((q) => typeof q !== "string" || !q.trim() || q.length > 120)) {
      throw new Error("Быстрые вопросы помощника: каждый должен быть непустым и короче 120 символов.");
    }
    if (typeof a.greeting !== "string" || !a.greeting.trim()) throw new Error("У помощника должно быть приветствие.");
  }
  const ids = new Set<string>();
  for (const s of data.sections as { id?: unknown; type?: unknown }[]) {
    if (typeof s.id !== "string" || !/^[a-z0-9-]+$/.test(s.id)) throw new Error(`Некорректный id секции: ${String(s.id)}`);
    if (ids.has(s.id)) throw new Error(`Два блока с одинаковым id «${s.id}».`);
    ids.add(s.id);
    if (typeof s.type !== "string") throw new Error(`У секции ${s.id} нет типа.`);
  }
}

/* --------------------------- история --------------------------- */

async function backup(label: string): Promise<string> {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = path.join(/*turbopackIgnore: true*/ FILES.history, `${stamp}-${label}`);
  await fs.mkdir(dir, { recursive: true });
  await fs.copyFile(FILES.content, path.join(/*turbopackIgnore: true*/ dir, "site.ts"));
  await fs.copyFile(FILES.theme, path.join(/*turbopackIgnore: true*/ dir, "theme.css"));
  return dir;
}

async function restore(dir: string) {
  await fs.copyFile(path.join(/*turbopackIgnore: true*/ dir, "site.ts"), FILES.content);
  await fs.copyFile(path.join(/*turbopackIgnore: true*/ dir, "theme.css"), FILES.theme);
}

async function backups(): Promise<string[]> {
  try {
    const all = await fs.readdir(FILES.history);
    // только бэкапы редактора (в них есть site.ts и theme.css)
    const ok: string[] = [];
    for (const d of all.sort()) {
      try {
        await fs.access(path.join(/*turbopackIgnore: true*/ FILES.history, d, "theme.css"));
        ok.push(d);
      } catch {}
    }
    return ok;
  } catch {
    return [];
  }
}

export async function historyCount() {
  return (await backups()).length;
}

/* ------------------------- проверка типов ------------------------- */

const exec = promisify(execFile);

async function typecheck(): Promise<string | null> {
  const tsc = path.join(/*turbopackIgnore: true*/ root, "node_modules", "typescript", "bin", "tsc");
  try {
    await exec(process.execPath, [tsc, "--noEmit", "-p", root], { cwd: root, timeout: 120_000 });
    return null;
  } catch (e) {
    const out = (e as { stdout?: string }).stdout ?? String(e);
    return out
      .split("\n")
      .filter((l) => l.includes("error TS"))
      .slice(0, 6)
      .join("\n") || out.slice(0, 1200);
  }
}

/** Перевод ошибки TypeScript на человеческий для панели редактора. */
function humanize(errors: string): string {
  const tuple = errors.match(/not assignable to type '\[(\w+(?:, \w+)*)\]'/);
  if (tuple) return `в этом блоке должно быть ровно ${tuple[1].split(",").length} фото — не больше и не меньше.`;
  if (/is missing the following properties|Property '(\w+)' is missing/.test(errors)) {
    const prop = errors.match(/Property '(\w+)' is missing/)?.[1];
    return prop ? `не заполнено обязательное поле «${prop}».` : "не заполнены обязательные поля.";
  }
  if (/Type 'string' is not assignable to type 'number'|Type 'number' is not assignable to type 'string'/.test(errors)) return "в поле с числом стоит текст (или наоборот).";
  return "такие данные ломают сайт. Верните поле как было или нажмите «Отменить правки».";
}

async function log(line: string) {
  const date = new Date().toLocaleDateString("ru-RU");
  try {
    await fs.appendFile(FILES.log, `\n- ${date} · редактор /edit · ${line}\n`, "utf8");
  } catch {}
}

/* ----------------------------- API ----------------------------- */

export async function save(data: ContentData, theme: Theme, summary: string) {
  validate(data);
  const header = await contentHeader();
  const nextContent = renderContent(data, header);
  const nextTheme = renderTheme(theme);

  const dir = await backup("save");
  await fs.writeFile(FILES.content, nextContent, "utf8");
  await fs.writeFile(FILES.theme, nextTheme, "utf8");

  const errors = await typecheck();
  if (errors) {
    await restore(dir);
    await fs.rm(dir, { recursive: true, force: true });
    return { ok: false as const, error: `Сохранение отменено: ${humanize(errors)}\n\nТехнически: ${errors}` };
  }
  await log(summary || "правка");
  return { ok: true as const };
}

export async function undo() {
  const list = await backups();
  const last = list.at(-1);
  if (!last) return { ok: false as const, error: "Откатывать нечего." };
  const dir = path.join(/*turbopackIgnore: true*/ FILES.history, last);
  await restore(dir);
  await fs.rm(dir, { recursive: true, force: true });
  await log("откат последнего сохранения");
  return { ok: true as const };
}

export async function listPhotos(): Promise<string[]> {
  const files = await fs.readdir(FILES.photos);
  return files.filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).map((f) => `/photos/${f}`);
}

export async function savePhoto(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error("Нужна картинка JPG, PNG, WebP или AVIF.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Файл больше 8 МБ — уменьшите фото.");
  const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "photo";
  let name = `${base}.${ext}`;
  for (let i = 2; ; i++) {
    try {
      await fs.access(path.join(/*turbopackIgnore: true*/ FILES.photos, name));
      name = `${base}-${i}.${ext}`;
    } catch {
      break;
    }
  }
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ FILES.photos, name), Buffer.from(await file.arrayBuffer()));
  return `/photos/${name}`;
}
