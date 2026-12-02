import { createElement, type ComponentType } from "react";
import type { Section } from "@/content/site";
import { Hero } from "./Hero";
import { Trust } from "./Trust";
import { Look } from "./Look";
import { Lookbook } from "./Lookbook";
import { Wedding } from "./Wedding";
import { Proof } from "./Proof";
import { Care } from "./Care";
import { Family } from "./Family";
import { Directions } from "./Directions";
import { Price } from "./Price";
import { Reviews } from "./Reviews";
import { Atmosphere } from "./Atmosphere";
import { Team } from "./Team";
import { School } from "./School";
import { Gift } from "./Gift";
import { Visit } from "./Visit";

/** Реестр: type секции → компонент. Новый тип секции = добавить сюда и в union `Section`. */
type Registry = { [K in Section["type"]]: ComponentType<{ section: Extract<Section, { type: K }> }> };

export const registry: Registry = {
  hero: Hero,
  trust: Trust,
  look: Look,
  lookbook: Lookbook,
  wedding: Wedding,
  proof: Proof,
  care: Care,
  family: Family,
  directions: Directions,
  price: Price,
  reviews: Reviews,
  atmosphere: Atmosphere,
  team: Team,
  school: School,
  gift: Gift,
  visit: Visit,
};

export function SectionRenderer({ section }: { section: Section }) {
  const Component = registry[section.type] as ComponentType<{ section: Section }>;
  return createElement(Component, { section });
}
