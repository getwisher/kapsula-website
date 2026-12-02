import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { business } from "@/content/site";

/**
 * Общая картинка для соцсетей 1200×630: фото студии слева в арке, справа заголовок Playfair и строка доверия.
 * Шрифты — статичные срезы Playfair и Onest (OFL) в assets/og: генератор картинок не читает woff2 и переменные шрифты.
 */

export const OG_SIZE = { width: 1200, height: 630 };

const root = process.cwd();
const file = (...p: string[]) => path.join(/*turbopackIgnore: true*/ root, ...p);

async function fonts() {
  const [pc, pl, oc, ol] = await Promise.all(
    ["playfair-cyr.ttf", "playfair-lat.ttf", "onest-cyr.ttf", "onest-lat.ttf"].map((f) => readFile(file("assets", "og", f))),
  );
  return [
    { name: "Playfair", data: pc, weight: 400 as const, style: "normal" as const },
    { name: "Playfair", data: pl, weight: 400 as const, style: "normal" as const },
    { name: "Onest", data: oc, weight: 500 as const, style: "normal" as const },
    { name: "Onest", data: ol, weight: 500 as const, style: "normal" as const },
  ];
}

async function photoData(src: string) {
  const buf = await readFile(file("public", src.replace(/^\//, "")));
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

/** Цвета картинки = токены сайта (app/theme.css, светлая тема). Картинка статичная, CSS-переменные ей недоступны. */
const C = {
  paper: "#e6e3de",
  ink: "#1b201c",
  ink2: "#444a45",
  gold: "#957842",
  forest: "#26382b",
  onForest: "#efece5",
  onForest2: "#bfc6ba",
  goldNight: "#cdb27a",
};

export async function renderOg({ title, kicker, photo, focus = "50% 30%", forest = false }: { title: string; kicker: string; photo: string; focus?: string; forest?: boolean }) {
  const bg = forest ? C.forest : C.paper;
  const fg = forest ? C.onForest : C.ink;
  const fg2 = forest ? C.onForest2 : C.ink2;
  const gold = forest ? C.goldNight : C.gold;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: bg, color: fg, fontFamily: "Onest" }}>
        <div style={{ display: "flex", padding: "48px 0 48px 56px" }}>
          <div style={{ display: "flex", width: 400, height: 534, borderRadius: "200px 200px 14px 14px", overflow: "hidden", border: `1px solid ${gold}`, padding: 8 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={await photoData(photo)} alt="" width={384} height={518} style={{ width: 384, height: 518, objectFit: "cover", objectPosition: focus, borderRadius: "192px 192px 8px 8px" }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 64px 56px 56px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", fontFamily: "Playfair", fontSize: 46, letterSpacing: -9, lineHeight: 1 }}>BC</div>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 20, lineHeight: 1.2 }}>
              <span>{business.name}</span>
              <span style={{ color: fg2, fontSize: 16 }}>{business.nameLatin}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, color: gold, marginBottom: 18 }}>{kicker}</div>
            <div style={{ display: "flex", fontFamily: "Playfair", fontSize: title.length > 34 ? 60 : 72, lineHeight: 1.02, letterSpacing: -1.5 }}>{title}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 21, color: fg2 }}>
            <div style={{ display: "flex", width: 40, height: 1, background: gold }} />
            <span>5,0 на Яндекс Картах · Хорошее место 2026</span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
