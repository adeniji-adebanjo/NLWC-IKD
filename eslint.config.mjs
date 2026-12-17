import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// eslint-config-next 16 ships native flat configs (no FlatCompat shim).
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // console.error / console.warn are how server errors reach the host's
      // logs; console.log is debugging left behind (use lib/devLog).
      "no-console": ["warn", { allow: ["warn", "error", "info", "debug"] }],
      // `({ secret: _, ...rest }) => rest` is how a field is left out.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { ignoreRestSiblings: true },
      ],
      // New in eslint-config-next 16. Older code predates it, so it warns
      // rather than fails; CI's --max-warnings stops the count from growing.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    // Scripts and tests print on purpose.
    files: ["scripts/**", "src/__tests__/**", "**/*.test.{ts,tsx}"],
    rules: { "no-console": "off" },
  },
  globalIgnores([
    "node_modules/**",
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // React Native app: has its own toolchain in mobile/ (expo lint)
    "mobile/**",
  ]),
]);
