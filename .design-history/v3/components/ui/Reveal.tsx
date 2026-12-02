"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Мягкое появление блока при входе в экран: заголовок секции приходит первым, детали следом.
 * При prefers-reduced-motion сдвиг отключает MotionConfig в app/layout.tsx (остаётся короткое проявление).
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "figure" | "blockquote";
}) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
