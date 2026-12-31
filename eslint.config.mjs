import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const noJson = {
  group: ["**/data/*.json"],
  message: "Screens read data through lib/data and lib/story/selectors.",
};
const noHex = {
  selector: "Literal[value=/#[0-9a-fA-F]{3,8}\\b/]",
  message: "Use a colour from design/tokens.css.",
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "test-results/**", "playwright-report/**"]),
  {
    files: ["app/**", "components/**", "lib/**"],
    rules: { "no-restricted-syntax": ["error", noHex] },
  },
  {
    files: ["app/**", "components/**", "lib/story/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [noJson] }] },
  },
]);
