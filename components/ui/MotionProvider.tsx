"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Уважение к prefers-reduced-motion для всех motion-анимаций сайта: сдвиги и масштаб отключаются. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
