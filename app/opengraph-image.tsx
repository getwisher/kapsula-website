import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Капсула красоты: студия образов в Заозёрном, Курган";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOg({ title: "Студия образов в Заозёрном", kicker: "Курган · макияж, причёски, брови, школа", photo: "/photos/look-waves-1.jpg" });
}
