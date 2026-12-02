import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Очередь правок для дизайнера: EDIT-REQUESTS.md в корне сайта.
 * Пишет редактор /edit (вкладка «Правки»), выполняет Claude/Архитектор:
 * открывает ровно указанный компонент и поле, ставит [x] и строку «сделано: …».
 * Формат человекочитаемый и простой для правки руками.
 */

const root = process.cwd();
const FILE = path.join(/*turbopackIgnore: true*/ root, "EDIT-REQUESTS.md");
const SECTIONS_DIR = path.join(/*turbopackIgnore: true*/ root, "components", "sections");

export type EditRequest = {
  id: string;
  done: boolean;
  date: string;
  /** Страница сайта: "/" или "/svadba". У одностраничных сайтов не пишется. */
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

const HEADER = `# Очередь правок сайта

Пункты добавляются из редактора /edit (вкладка «Правки»).
Как выполнять: брать только открытые пункты \`- [ ]\`, открывать ровно указанный компонент и поле,
соседние блоки не трогать. После выполнения: \`- [x]\` и строка \`  - сделано: что · файлы\`.
Непонятно — не гадать: оставить открытым и дописать \`  - вопрос: …\`.
`;

const one = (s: string) => s.replace(/\s+/g, " ").trim();

/** Файл компонента секции: по реестру components/sections/index.ts, иначе по имени типа. */
async function componentFor(type: string): Promise<string> {
  try {
    const index = await fs.readFile(path.join(/*turbopackIgnore: true*/ SECTIONS_DIR, "index.ts"), "utf8");
    const m = index.match(new RegExp(`\\b${type}\\s*:\\s*(\\w+)`));
    const name = m?.[1] ?? type.charAt(0).toUpperCase() + type.slice(1);
    const file = `${name}.tsx`;
    await fs.access(path.join(/*turbopackIgnore: true*/ SECTIONS_DIR, file));
    return `components/sections/${file}`;
  } catch {
    return "components/sections/ (компонент не найден по типу — смотри реестр index.ts)";
  }
}

function render(r: EditRequest): string {
  const lines = [`- [${r.done ? "x" : " "}] ${r.id} · ${r.date} · #${r.sectionId} (${r.sectionType}) · ${r.component}`];
  if (r.page) lines.push(`  - страница: ${r.page}`);
  if (r.field) lines.push(`  - поле: ${r.field}`);
  if (r.element) lines.push(`  - элемент: ${r.element}`);
  if (r.device) lines.push(`  - экран: ${r.device}`);
  lines.push(`  - просьба: ${r.text}`);
  if (r.result) lines.push(`  - сделано: ${r.result}`);
  return lines.join("\n");
}

function parse(md: string): EditRequest[] {
  const out: EditRequest[] = [];
  const blocks = md.split(/\n(?=- \[[ xX]\] )/).filter((b) => /^- \[[ xX]\] /.test(b.trimStart()));
  for (const b of blocks) {
    const head = b.trimStart().match(/^- \[([ xX])\] (\S+) · (.+?) · #([\w-]+) \(([\w-]+)\) · (.+)$/m);
    if (!head) continue;
    const get = (k: string) => b.match(new RegExp(`^\\s+- ${k}: (.+)$`, "m"))?.[1].trim();
    const doneNote = get("сделано");
    const question = get("вопрос");
    out.push({
      id: head[2],
      done: head[1].toLowerCase() === "x",
      date: head[3],
      page: get("страница"),
      sectionId: head[4],
      sectionType: head[5],
      component: head[6].trim(),
      field: get("поле"),
      element: get("элемент"),
      device: get("экран"),
      text: get("просьба") ?? "",
      result: doneNote ?? (question ? `вопрос: ${question}` : undefined),
    });
  }
  return out;
}

async function read(): Promise<string> {
  try {
    return await fs.readFile(FILE, "utf8");
  } catch {
    return HEADER;
  }
}

export async function listRequests(): Promise<EditRequest[]> {
  return parse(await read());
}

export async function addRequest(input: {
  page?: string;
  sectionId: string;
  sectionType: string;
  field?: string;
  element?: string;
  device?: string;
  text: string;
}): Promise<EditRequest> {
  const text = one(input.text);
  if (!text) throw new Error("Опишите, что поменять.");
  if (text.length > 1000) throw new Error("Слишком длинно: до 1000 символов.");
  if (!/^[\w-]+$/.test(input.sectionId) || !/^[\w-]+$/.test(input.sectionType)) throw new Error("Некорректный блок.");
  if (input.page !== undefined && !/^\/[a-z0-9-]*$/.test(input.page)) throw new Error("Некорректная страница.");

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const req: EditRequest = {
    id: `r${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`,
    done: false,
    date: `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
    page: input.page,
    sectionId: input.sectionId,
    sectionType: input.sectionType,
    component: await componentFor(input.sectionType),
    field: input.field ? one(input.field).slice(0, 120) : undefined,
    element: input.element ? one(input.element).slice(0, 160) : undefined,
    device: input.device ? one(input.device).slice(0, 40) : undefined,
    text,
  };
  const md = (await read()).trimEnd();
  await fs.writeFile(FILE, `${md}\n\n${render(req)}\n`, "utf8");
  return req;
}

/** Удалить можно только открытый пункт (выполненные остаются как история). */
export async function deleteRequest(id: string) {
  const md = await read();
  const blocks = md.split(/\n(?=- \[[ xX]\] )/);
  const next = blocks.filter((b) => !b.trimStart().startsWith(`- [ ] ${id} `));
  if (next.length === blocks.length) throw new Error("Пункт не найден или уже выполнен.");
  await fs.writeFile(FILE, next.join("\n").trimEnd() + "\n", "utf8");
}
