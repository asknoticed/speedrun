import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** @type {import("eslint").Linter.Config[]} */
const config = [
  {
    ignores: [".next/**", "node_modules/**", "next-env.d.ts"],
  },
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    rules: {
      "@next/next/no-html-link-for-pages": ["error", "app"],
      // Mirror the monorepo's @noticed/eslint-config posture: this app's
      // effects intentionally seed state synchronously (shortlist hydration,
      // loading-quip reset). Shipped under this rule disabled.
      "react-hooks/set-state-in-effect": "off",
      // Allow intentionally-ignored identifiers via the `_` prefix
      // (e.g. accepted-but-unused props like `filterCount: _filterCount`).
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
];

export default config;
