import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Страницы сайта намеренно открываются полной загрузкой (<a>, не <Link>): Lenis, пины ScrollTrigger
    // и ленивая гидрация глав надёжнее собираются заново, а статичные страницы грузятся быстро.
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // снимки прошлых версий дизайна
    ".design-history/**",
  ]),
]);

export default eslintConfig;
