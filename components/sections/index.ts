import { createElement, type ComponentType } from "react";
import type { Section } from "@/content/site";
import { LazySection } from "@/components/ui/LazySection";
import { Hero } from "./Hero";
import { Landing } from "./Landing";
import { Trust } from "./Trust";
import { Look } from "./Look";
import { Lookbook } from "./Lookbook";
import { Wedding } from "./Wedding";
import { Chapters } from "./Chapters";
import { Proof } from "./Proof";
import { Care } from "./Care";
import { Family } from "./Family";
import { School } from "./School";
import { Offers } from "./Offers";
import { Course } from "./Course";
import { Ladder } from "./Ladder";
import { Price } from "./Price";
import { Reviews } from "./Reviews";
import { Atmosphere } from "./Atmosphere";
import { Team } from "./Team";
import { Faq } from "./Faq";
import { Gift } from "./Gift";
import { Visit } from "./Visit";

/** Страница, на которой рендерится секция: адрес ("/" или "/svadba") и подпись для хлебных крошек. */
export type PageCtx = { path: string; label: string };

type Props<K extends Section["type"]> = { section: Extract<Section, { type: K }>; page: PageCtx };

/** Реестр: type секции → компонент. Новый тип секции = добавить сюда и в union `Section`. */
type Registry = { [K in Section["type"]]: ComponentType<Props<K>> };

export const registry: Registry = {
  hero: Hero,
  landing: Landing,
  trust: Trust,
  look: Look,
  lookbook: Lookbook,
  wedding: Wedding,
  chapters: Chapters,
  proof: Proof,
  care: Care,
  family: Family,
  school: School,
  offers: Offers,
  course: Course,
  ladder: Ladder,
  price: Price,
  reviews: Reviews,
  atmosphere: Atmosphere,
  team: Team,
  faq: Faq,
  gift: Gift,
  visit: Visit,
};

/**
 * Секция по типу. Первая секция страницы (первый экран) гидрируется сразу,
 * остальные лениво, когда подходят к экрану (components/ui/LazySection.tsx).
 */
export function SectionRenderer({ section, page, lazy = false }: { section: Section; page: PageCtx; lazy?: boolean }) {
  const Component = registry[section.type] as ComponentType<{ section: Section; page: PageCtx }>;
  const node = createElement(Component, { section, page });
  return lazy ? createElement(LazySection, { id: section.id }, node) : node;
}
