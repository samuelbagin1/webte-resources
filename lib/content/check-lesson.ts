/** Kontrola jednej lekcie: odkazy, importy, id scén a exporty `.steps.ts`. */

import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"

import type { CssScenario } from "@/lib/scenario/types"

import { findBraceLinks } from "./links"

/** Chyby (zastavia CI) a upozornenia (iba sa vypíšu). */
export interface Findings {
  errors: string[]
  warnings: string[]
}

/** Načíta exporty TypeScript modulu (skript ho najprv zbalí). */
export type LoadModule = (path: string) => Promise<Record<string, unknown>>

const CODE = /```[\s\S]*?```|`[^`\n]*`/g
const RELATIVE_IMPORT = /from\s+["'](\.[^"']+)["']/g
const SCENE_ID = /<(?:Scene|HtmlScene|NetworkScene)\b[^>]*?\bid="([^"]*)"/g

/** Skontroluje zdroj `.mdx`. */
export function checkMdx(path: string): string[] {
  const source = readFileSync(path, "utf8")
  const text = source.replace(CODE, "")
  const errors = findBraceLinks(source).map(
    (href) => `${path}: odkaz „${href}“ obsahuje nevyhodnotený výraz {…}`
  )
  for (const [, from] of text.matchAll(RELATIVE_IMPORT)) {
    const target = resolve(dirname(path), from)
    const found = ["", ".ts", ".tsx"].some((ext) => existsSync(target + ext))
    if (!found) errors.push(`${path}: import „${from}“ nevedie na súbor`)
  }
  const ids = [...text.matchAll(SCENE_ID)].map((m) => m[1])
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) {
    errors.push(`${path}: Scene id „${id}“ je na stránke viackrát`)
  }
  return errors
}

const isScenario = (value: unknown): value is CssScenario =>
  (value as CssScenario | null)?.kind === "css"

/** Parita Tailwind a neprázdny panel zmien v každom kroku. */
function checkScenario(name: string, s: CssScenario, out: Findings): void {
  if (!s.hasTailwind && s.css.some(Boolean)) {
    out.warnings.push(`${name}: scenár nemá Tailwind triedy (tw)`)
  }
  s.steps.forEach((_, i) => checkStep(name, s, i, out))
}

/** Krok pridáva niečo do Tailwind tried, ak nemení iba atribúty. */
function lacksTailwind(s: CssScenario, i: number): boolean {
  if (!s.hasTailwind) return false
  const same = (list: unknown[], empty: unknown) =>
    JSON.stringify(list[i]) === JSON.stringify(i === 0 ? empty : list[i - 1])
  return same(s.classes, {}) && same(s.attrs, s.attrs[i])
}

/** Ak upraviteľná scéna má jediný krok, úpravy sa sledujú aj bez `watch`. */
const editableOnly = (s: CssScenario) =>
  s.steps.length === 1 &&
  (s.toggles ||
    s.controls.length + s.numbers.length > 0 ||
    s.switches.length + s.counters.length > 0)

function checkStep(
  name: string,
  s: CssScenario,
  i: number,
  out: Findings
): void {
  const step = s.steps[i]
  // Krok bez nového CSS (napr. nový prvok v HTML) triedy pridávať nemusí.
  const changesCss = s.css[i] !== (i === 0 ? "" : s.css[i - 1])
  if (changesCss && lacksTailwind(s, i)) {
    out.errors.push(
      `${name}: krok „${step.id}“ nepridáva žiadne Tailwind triedy (tw)`
    )
  }
  if (s.overlay === "specificity" && !s.watches[i]?.props.length) {
    out.errors.push(
      `${name}: krok „${step.id}“ potrebuje watch (prvok a vlastnosti), inak tabuľa špecificity nemá čo porovnať`
    )
  }
  if (!s.watches[i] && !step.changes && !editableOnly(s)) {
    out.warnings.push(
      `${name}: krok „${step.id}“ nemá watch ani changes, panel zmien bude prázdny`
    )
  }
}

interface Question {
  question: string
  options: unknown[]
  answer: number
}

const isQuestion = (value: unknown): value is Question =>
  typeof value === "object" &&
  value !== null &&
  "question" in value &&
  "options" in value

function checkQuiz(name: string, list: unknown[], out: Findings): void {
  list.filter(isQuestion).forEach((q, i) => {
    const valid =
      q.options.length >= 2 &&
      Number.isInteger(q.answer) &&
      q.answer >= 0 &&
      q.answer < q.options.length
    if (!valid) {
      out.errors.push(
        `${name}: otázka ${i + 1} potrebuje aspoň 2 možnosti a answer v ich rozsahu`
      )
    }
  })
}

/**
 * Načíta `.steps.ts`: chybný scenár vyhodí `ScenarioError` už pri importe,
 * exportované scenáre a kvízy sa potom skontrolujú.
 */
export async function checkSteps(
  path: string,
  load: LoadModule,
  out: Findings
): Promise<void> {
  let exports: Record<string, unknown>
  try {
    exports = await load(path)
  } catch (e) {
    out.errors.push(`${path}: ${(e as Error).message}`)
    return
  }
  for (const [key, value] of Object.entries(exports)) {
    const name = `${path} (${key})`
    if (isScenario(value)) checkScenario(name, value, out)
    else if (Array.isArray(value)) checkQuiz(name, value, out)
  }
}
