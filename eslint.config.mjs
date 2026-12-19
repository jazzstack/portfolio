import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // R3F drives animation imperatively: useFrame mutates the camera and
  // instance buffers and effects update texture objects in place. Those are
  // the intended Three.js APIs, which react-hooks/immutability cannot model.
  {
    files: ["components/three/**/*.{ts,tsx}", "components/lab/FieldScene.tsx"],
    rules: {
      "react-hooks/immutability": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local QA artifacts (screenshots / Playwright scripts).
    ".qa/**",
  ]),
]);

export default eslintConfig;
