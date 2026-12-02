import type { CSSProperties, ReactNode } from "react";

/**
 * Мягкое появление блока при входе в экран. Без JS-библиотеки: атрибут data-reveal,
 * класс ставит один общий наблюдатель (components/ui/RevealObserver.tsx), анимация на CSS (app/globals.css).
 * Секция не обязана быть гидрирована, чтобы проявиться. При reduced-motion блок сразу на месте.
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
  const Tag = as;
  return (
    // data-shown ставит наблюдатель ещё до гидрации: это ожидаемое расхождение атрибутов
    <Tag data-reveal="" suppressHydrationWarning className={className} style={{ "--reveal-delay": `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}
