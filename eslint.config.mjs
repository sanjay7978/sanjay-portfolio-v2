import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Only src/webgl may import three.js and its React bindings (docs/ARCHITECTURE.md,
// "Boundary rule"). The root layout mounts the WebGL layer through next/dynamic.
const webglOnly = {
  paths: [
    { name: "three", message: "Only src/webgl may import three. Talk to WebGL through src/state." },
    { name: "@react-three/fiber", message: "Only src/webgl may import @react-three/fiber." },
  ],
  patterns: [
    { group: ["three/*", "@react-three/*"], message: "Only src/webgl may import three.js code." },
    { group: ["@/webgl/*", "**/webgl/*"], message: "Mount WebGL only from src/app/layout.tsx via next/dynamic." },
  ],
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/webgl/**", "src/app/layout.tsx"],
    rules: { "no-restricted-imports": ["error", webglOnly] },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
