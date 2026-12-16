import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // One-off theme/migration scripts (not app code):
    "add_hero_css.js",
    "apply_theme.js",
    "better_clone.js",
    "fix_attrs.js",
    "replace_departments.js",
    "replace_hero.js",
    "update_css.js",
  ]),
]);

export default eslintConfig;
