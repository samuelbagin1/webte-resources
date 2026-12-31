import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsdoc from "eslint-plugin-jsdoc";

/**
 * Hranice vrstiev z docs/architektura.md. Pravidlo `no-restricted-imports` sa medzi
 * blokmi neskladá (vyhráva posledný zhodný blok), preto každý prísnejší blok
 * opakuje zákazy zo širších blokov.
 */
const REACT_AND_NEXT = {
  group: ["react", "react-dom", "next", "next/*"],
  message: "Vrstva lib/ je čistá logika: žiadny React ani Next (docs/architektura.md).",
};
const APP_LAYERS = {
  group: ["@/components", "@/components/**", "@/app", "@/app/**"],
  message: "lib/ nesmie závisieť od components/ ani app/ (docs/architektura.md).",
};
const LIB_PATTERNS = [REACT_AND_NEXT, APP_LAYERS];

const runtimeMsg =
  "lib/sandbox/runtime/ smie importovať iba lib/sandbox/protocol (docs/architektura.md).";
/** Alias importy z aplikácie okrem protokolu. */
const RUNTIME_ALIAS = {
  regex: "^@/(?!lib/sandbox/protocol$)",
  message: runtimeMsg,
};

const noRestricted = (patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "public/vendor/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
  ]),

  // --- Hranice vrstiev (chyby) ---
  {
    files: ["lib/**/*.{ts,tsx}"],
    rules: noRestricted(LIB_PATTERNS),
  },
  {
    // Priamo v runtime/: jediný povolený import mimo priečinka je ../protocol.
    files: ["lib/sandbox/runtime/*.ts"],
    rules: noRestricted([
      ...LIB_PATTERNS,
      RUNTIME_ALIAS,
      { regex: "^\\.\\./(?!protocol$)", message: runtimeMsg },
    ]),
  },
  {
    // V runtime/handlers/: ../../protocol je povolený, ďalšie ../ nie.
    files: ["lib/sandbox/runtime/handlers/**/*.ts"],
    rules: noRestricted([
      ...LIB_PATTERNS,
      RUNTIME_ALIAS,
      { regex: "^\\.\\./\\.\\./(?!protocol$)", message: runtimeMsg },
      { regex: "^(\\.\\./){3,}", message: runtimeMsg },
    ]),
  },
  {
    // Vizualizéry sú „hlúpe“: nepoznajú sandbox (scene, sandbox/ a hooky áno).
    files: ["components/learn/**/*.{ts,tsx}"],
    ignores: [
      "components/learn/sandbox/**",
      "components/learn/scene.tsx",
      "components/learn/**/use-*.{ts,tsx}",
    ],
    rules: noRestricted([
      {
        group: ["@/lib/sandbox", "@/lib/sandbox/**"],
        message:
          "Vizualizéry nesmú importovať lib/sandbox; stav dostanú v props (docs/architektura.md).",
      },
    ]),
  },
  {
    // Obsah lekcií smie používať iba buildery scenára a MDX komponenty.
    // MDX súbory ESLint nelintuje, pravidlo platí pre content/**/*.ts(x).
    files: ["content/**/*.{ts,tsx}"],
    rules: noRestricted([
      {
        regex: "^(?!@/lib/scenario(/|$)|@/components/mdx(/|$)).*",
        message:
          "content/ smie importovať iba @/lib/scenario/* a @/components/mdx/* (docs/architektura.md).",
      },
    ]),
  },

  // --- Veľkosť a zložitosť (varovania) ---
  {
    files: ["**/*.{ts,tsx,mjs}"],
    ignores: [
      "components/ui/**",
      "tests/**",
      "**/*.test.{ts,tsx}",
      "public/**",
    ],
    rules: {
      "max-lines": [
        "warn",
        { max: 250, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "warn",
        { max: 60, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["warn", 10],
    },
  },

  // --- TSDoc na exportoch (chyba) ---
  {
    files: ["lib/**/*.{ts,tsx}", "components/learn/**/*.{ts,tsx}"],
    plugins: { jsdoc },
    settings: { jsdoc: { mode: "typescript" } },
    rules: {
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: true,
            ClassDeclaration: true,
            ArrowFunctionExpression: true,
            FunctionExpression: true,
          },
        },
      ],
      // TSDoc značky, ktoré typescript mód nepozná.
      "jsdoc/check-tag-names": [
        "error",
        {
          definedTags: [
            "remarks",
            "packageDocumentation",
            "typeParam",
            "defaultValue",
            "sealed",
            "virtual",
            "override",
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
