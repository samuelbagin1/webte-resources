/** Kontrola jednej lekcie: odkazy, importy, id scén a exporty `.steps.ts`. */

import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"

import type { DomScenario } from "@/lib/scenario/dom"
import type { LinkedCodeData } from "@/lib/scenario/linked-code"
import type { ModelScenario } from "@/lib/scenario/model"
import type { TraceScenario } from "@/lib/scenario/trace"
import type { CssScenario } from "@/lib/scenario/types"

import { orderQuestion, type OrderQuestion } from "../scenario/order-question"
import { renderingScenario, type RenderingScenario } from "../scenario/rendering"
import { runTrace, verifyTrace } from "../trace/run-trace"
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
const SCENE_ID = /<(?:Scene|HtmlScene|NetworkScene|DomScene|RenderingScene|CanvasScene|TraceScene|TraceSnippets|ModelScene|ModelSnippets|StorageScene)\b[^>]*?\bid="([^"]*)"/g

const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/
const TABLE_RULE = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/

function gfmDelimiter(line: string, previous: string) {
  return line.includes("|") && previous.includes("|") && TABLE_RULE.test(line)
}

function gfmTableLines(source: string): number[] {
  const found: number[] = []
  let fence = ""
  let previous = ""
  source.split(/\r?\n/).forEach((line, i) => {
    const marker = FENCE.exec(line)
    if (marker && !fence) fence = marker[1]
    else if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = ""
    if (fence || marker) {
      previous = ""
      return
    }
    if (gfmDelimiter(line, previous)) found.push(i + 1)
    previous = line
  })
  return found
}

/** Skontroluje zdroj `.mdx`. */
export function checkMdx(path: string): string[] {
  const source = readFileSync(path, "utf8")
  const text = source.replace(CODE, "")
  const errors = findBraceLinks(source).map(
    (href) => `${path}: odkaz „${href}“ obsahuje nevyhodnotený výraz {…}`
  )
  for (const line of gfmTableLines(source)) {
    errors.push(`${path}:${line}: Lekcie nepodporujú GFM tabuľky. Použi JSX tabuľku s bunkami th.`)
  }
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

/** Skontroluje syntax kumulatívnych blokov a čítaní bez spustenia kódu. */
function checkDom(name: string, scenario: DomScenario, out: Findings) {
  if (scenario.mode !== "js") return
  const prefix: string[] = []
  scenario.blocks.forEach(({ code, after, inspect }, i) => {
    const display = scenario.code.lines.filter((_, line) => scenario.code.introducedAt[line] === i).join("\n")
    if (/\bdomLab\b/.test(display)) {
      out.errors.push(`${name}: krok „${scenario.steps[i].id}“: domLab patrí iba do skrytého merania.`)
    }
    prefix.push(code, ";" + (after ?? ""))
    const readers = Object.values(inspect).map((expression) => `() => (${expression})`)
    try {
      new Function(display)
      new Function(`try {
${prefix.join("\n")}
;[${readers.join(",")}];
} catch {}
`)
    } catch (error) {
      out.errors.push(`${name}: krok „${scenario.steps[i].id}“: ${(error as Error).message}`)
    }
  })
}

const isDom = (value: unknown): value is DomScenario =>
  (value as DomScenario | null)?.kind === "dom"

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
    await checkExport(`${path} (${key})`, value, out)
  }
}

/** Vyberie kontrolu podľa druhu exportu. */
async function checkExport(name: string, value: unknown, out: Findings) {
  const models = modelsOf(value)
  if (models.length) return checkModels(name, models, out)
  const traces = tracesOf(value)
  if (traces.length) checkTraces(name, value, traces, out)
  else if (isDom(value)) checkDom(name, value, out)
  else if (isScenario(value)) checkScenario(name, value, out)
  else checkByKind(name, value, out)
}

/** Scény nad modelom: samostatná alebo zoznam záložiek. */
function modelsOf(value: unknown): ModelScenario[] {
  const list = Array.isArray(value) ? value.map((item) => item?.scenario) : [value]
  return list.filter((item): item is ModelScenario => item?.kind === "model")
}

/** Scéna s `verify` spustí zobrazený kód a porovná ho s krokmi. */
async function checkModels(name: string, models: ModelScenario[], out: Findings) {
  for (const { verify, ...data } of models) {
    try {
      const problems = (await verify?.(data)) ?? []
      out.errors.push(...problems.map((problem) => `${name}: ${problem}`))
    } catch (error) {
      out.errors.push(`${name}: kód sa nevykonal: ${(error as Error).message}`)
    }
  }
}

/** Kontroly exportov rozlíšených iba podľa `kind`. */
function checkByKind(name: string, value: unknown, out: Findings) {
  const kind = (value as { kind?: string } | null)?.kind
  if (Array.isArray(value)) checkQuiz(name, value, out)
  else if (kind === "rendering") checkRendering(name, value as RenderingScenario, out)
  else if (kind === "order-question") checkOrder(name, value as OrderQuestion, out)
  else if (kind === "linked-code") checkLinked(name, value as LinkedCodeData, out)
}

/** Oba zápisy sa vykonajú a musia vypísať to isté. */
function checkLinked(name: string, value: LinkedCodeData, out: Findings) {
  const texts = (source: string) =>
    runTrace({ source } as TraceScenario, false).console.map((o) => o.text).join(" | ")
  try {
    const [left, right] = [texts(value.left.code), texts(value.right.code)]
    if (left !== right) out.errors.push(`${name}: výpisy sa líšia: [${left}] a [${right}]`)
  } catch (error) {
    out.errors.push(`${name}: ${(error as Error).message}`)
  }
}

/** Trace scenáre exportu: samostatný scenár alebo zoznam úryvkov. */
function tracesOf(value: unknown): TraceScenario[] {
  const list = Array.isArray(value) ? value.map((item) => item?.scenario) : [value]
  return list.filter((item): item is TraceScenario => item?.kind === "trace")
}

/** Trace scenáre exportu a predpovede poradia pri úryvkoch. */
function checkTraces(name: string, value: unknown, traces: TraceScenario[], out: Findings) {
  traces.forEach((trace) => checkTrace(name, trace, out))
  checkSnippetOrders(name, value, out)
}

/** Predpoveď pri úryvku musí mať poradie, ktoré dá skutočný beh. */
function checkSnippetOrders(name: string, value: unknown, out: Findings) {
  if (!Array.isArray(value)) return
  for (const { id, scenario, order } of value) {
    if (!order) continue
    const label = (key: string) =>
      (order as OrderQuestion).items.find((i) => i.id === key)?.label.replaceAll("`", "")
    const written = (order as OrderQuestion).answer.map(label).join(" ")
    const real = runTrace(scenario, false).console.map((o) => o.text).join(" ")
    if (written !== real) {
      out.errors.push(`${name}: úryvok „${id}“: poradie [${written}], beh dal [${real}]`)
    }
  }
}

/** Trace bez `verify` alebo s rozdielom oproti skutočnému behu je chyba. */
function checkTrace(name: string, trace: TraceScenario, out: Findings) {
  out.errors.push(...verifyTrace(trace).map((problem) => `${name}: ${problem}`))
}

function checkOrder(name: string, value: OrderQuestion, out: Findings) {
  try {
    orderQuestion(value)
  } catch (error) {
    out.errors.push(`${name}: ${(error as Error).message}`)
  }
}

function checkRendering(name: string, value: RenderingScenario, out: Findings) {
  try {
    renderingScenario(value)
  } catch (error) {
    out.errors.push(`${name}: ${(error as Error).message}`)
  }
}
