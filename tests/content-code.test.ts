import { describe, expect, it } from "vitest"

import { copyTextAt } from "@/lib/code/line-marks"
import { parseCss } from "@/lib/scenario/css-parse"
import type { CssScenario } from "@/lib/scenario/css"

/** Panel kódu musí v každom kroku ukazovať presne to, čo náhľad dostane. */
const modules = import.meta.glob<Record<string, unknown>>(
  "../content/**/*.ts",
  { eager: true }
)

const scenarios = Object.entries(modules).flatMap(([file, mod]) =>
  Object.entries(mod)
    .filter(([, v]) => (v as CssScenario)?.kind === "css")
    .map(([name, v]) => [`${file} ${name}`, v as CssScenario] as const)
)

const declarations = (css: string) =>
  parseCss(css, "test")
    .flatMap((r) =>
      r.declarations.map((d) => `${r.selector} ${d.prop}: ${d.value}`)
    )
    .sort()

/** Triedy v `class="…"` rozpísané po riadkoch, ako ich vypisuje záložka. */
const tailwindClasses = (code: string) =>
  [...code.matchAll(/class="\n([\s\S]*?)\n\s*"/g)]
    .flatMap((m) => m[1].split("\n").map((s) => s.trim()))
    .filter(Boolean)
    .sort()

describe.each(scenarios)("%s", (_, scenario) => {
  it("CSS záložka ukazuje hodnoty platné v kroku", () => {
    scenario.css.forEach((css, step) => {
      expect(declarations(copyTextAt(scenario.code.css, step))).toEqual(
        declarations(css)
      )
    })
  })
  it("Tailwind záložka obsahuje všetky triedy kroku", () => {
    scenario.classes.forEach((classes, step) => {
      const shown = tailwindClasses(
        copyTextAt(scenario.code.tailwind, step)
      )
      for (const cls of Object.values(classes).flatMap((c) => c.split(" "))) {
        expect(shown).toContain(cls)
      }
    })
  })
})
