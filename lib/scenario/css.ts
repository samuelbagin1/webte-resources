/**
 * Builder CSS kumulatívneho scenára (PLAN §6.9): `cssScenario({ html, steps })`.
 *
 * Krok N znamená „pravidlá a triedy krokov 0..N, znova od nuly“. Výsledok je
 * zmrazený objekt čistých dát (bez funkcií), takže ho možno odovzdať z
 * serverového modulu lekcie do klientskych komponentov. Čítanie po kroku
 * zabezpečujú pomocníci `cssAt`, `classesAt`, `targetAt` a `watchAt`.
 *
 * Pravidlá spájania: CSS rovnakého selektora sa zlieva do jedného bloku
 * (viď `css-merge.ts`), Tailwind triedy sa pridávajú a trieda rovnakej
 * skupiny vlastností a variantu nahradí staršiu (viď `tailwind-merge.ts`).
 */

import type { CodeVersions } from "@/lib/code/line-marks"
import type { CodeTabId } from "@/lib/code/tabs"

import { attrsByStep, attrsCodeVersions } from "./attrs"
import { buildCounter, buildSwitch } from "./content"
import { cssCodeVersions, mergeRules, renderCssAt } from "./css-merge"
import { parseCss, type ParsedRule } from "./css-parse"
import { ScenarioError } from "./errors"
import { isSupportedSelector } from "./html-match"
import {
  htmlCodeVersions,
  tailwindCodeVersions,
  unmatchedSelectors,
} from "./tailwind-html"
import { classesUpTo, splitClasses, type ClassEntry } from "./tailwind-merge"
import type {
  CssScenario,
  CssScenarioOptions,
  CssStep,
  StepMeta,
  TwEntry,
  Watch,
} from "./types"
import { validateInteractions } from "./validate-interactions"
import { validateOptions } from "./validate"
import { validateViewport } from "./validate-viewport"
import { framed, reveals } from "./reveal"

export type {
  AttrsBySelector,
  Change,
  Control,
  ControlOption,
  InteractionOptions,
  NumberRange,
  TwEntry,
  CssScenario,
  CssScenarioOptions,
  CssStep,
  CounterOption,
  SwitchOption,
  ViewportOptions,
  LineRange,
  Predict,
  StepBase,
  StepMeta,
  Watch,
} from "./types"
export { ScenarioError } from "./errors"
export { OVERLAY_KINDS, type OverlayKind } from "./overlay"

function clamp(scenario: CssScenario, step: number): number {
  return Math.min(Math.max(Math.trunc(step), 0), scenario.steps.length - 1)
}

/** Kumulatívne CSS krokov 0..`step`. */
export function cssAt(scenario: CssScenario, step: number): string {
  return scenario.css[clamp(scenario, step)]
}

/** Kumulatívne Tailwind triedy po kroku `step`: `{ selektor: "p-5 w-60" }`. */
export function classesAt(
  scenario: CssScenario,
  step: number
): Record<string, string> {
  return scenario.classes[clamp(scenario, step)]
}

/** Selektor, na ktorý sa zamieri pred aplikovaním kroku `step`. */
export function targetAt(scenario: CssScenario, step: number): string {
  return scenario.targets[clamp(scenario, step)]
}

/** Sledovanie pre panel „Čo sa zmenilo“ v kroku `step`. */
export function watchAt(
  scenario: CssScenario,
  step: number
): Watch | undefined {
  return scenario.watches[clamp(scenario, step)]
}

function twHistory(steps: CssStep[]): TwEntry[] {
  return steps.flatMap((s, step) =>
    Object.entries(s.tw ?? {}).map(([selector, value]) => ({
      step,
      selector,
      classes: splitClasses(value),
    }))
  )
}

function classesByStep(history: TwEntry[], count: number) {
  const selectors = [...new Set(history.map((h) => h.selector))]
  return Array.from({ length: count }, (_, step) => {
    const map: Record<string, string> = {}
    for (const selector of selectors) {
      const entries: ClassEntry[] = history.filter(
        (h) => h.selector === selector
      )
      const value = classesUpTo(entries, step)
      if (value) map[selector] = value
    }
    return map
  })
}

/** Selektor, na ktorý sa zamieri, keď ho autor nezadá: pravidlá, inak prvky s atribútmi. */
function stepTarget(step: CssStep, rules: ParsedRule[]): string {
  const fromCss = rules.map((r) => r.selector)
  const fromHtml = step.add ? [step.add] : Object.keys(step.attrs ?? {})
  const selectors = [...new Set(fromCss.length ? fromCss : fromHtml)]
  return step.target ?? selectors.join(", ")
}

function stepMeta(step: CssStep): StepMeta {
  const { id, title, explain, math, predict, changes, width } = step
  return { id, title, explain, math, predict, changes, width }
}

/** Ručné zvýraznenie z `focus` krokov premení na `focusAt[n]`. */
function withFocus(
  code: CodeVersions,
  steps: CssStep[],
  tab: CodeTabId
): CodeVersions {
  if (!steps.some((s) => s.focus?.[tab])) return code
  const focusAt = steps.map((s) => {
    const range = s.focus?.[tab]
    if (!range) return []
    const [from, to] = range
    return Array.from({ length: to - from + 1 }, (_, i) => from + i)
  })
  return { ...code, focusAt }
}

/** Skryté prvky počítadiel a prepínačov nesmie zobraziť `display` z lekcie. */
function withHidden(options: CssScenarioOptions): string | undefined {
  const hides =
    options.switches?.length ||
    options.counters?.length ||
    options.steps.some((s) => s.add)
  if (!hides) return options.base
  const rule = "@layer base { [hidden] { display: none !important; } }"
  return options.base ? `${options.base}\n${rule}` : rule
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value)
    Object.values(value).forEach(deepFreeze)
  }
  return value
}

function checkTailwindSelectors(html: string, history: TwEntry[]): void {
  const bad = history.find((h) => !isSupportedSelector(h.selector))
  if (bad) {
    throw new ScenarioError(
      `tw: nepodporovaný selektor „${bad.selector}“ (použi značku, .triedu, #id a kombinátory ' ' alebo '>').`
    )
  }
  const [missing] = unmatchedSelectors(html, history)
  if (missing) {
    throw new ScenarioError(
      `tw: selektor „${missing}“ nenašiel v html žiadny prvok.`
    )
  }
}

/** Krok bez CSS musí meniť HTML (`attrs`, `add`) alebo mať ručné `changes`. */
function checkRules(steps: CssStep[], parsed: ParsedRule[][]): void {
  parsed.forEach((rules, i) => {
    const { id, attrs, add, changes } = steps[i]
    if (rules.length === 0 && !attrs && !add && !changes) {
      throw new ScenarioError(
        `krok „${id}“: css neobsahuje žiadnu deklaráciu.`
      )
    }
  })
}

/** Zostaví CSS scenár; pri chybnom vstupe vyhodí `ScenarioError`. */
export function cssScenario(options: CssScenarioOptions): CssScenario {
  validateOptions(options)
  const { html, overlay, steps } = options
  const parsed = steps.map((s) => parseCss(s.css ?? "", `krok „${s.id}“`))
  checkRules(steps, parsed)
  const rules = mergeRules(parsed)
  const history = twHistory(steps)
  checkTailwindSelectors(html, history)

  const attrs = steps.map((s) => s.attrs)
  const reveal = reveals(html, steps)
  const css = steps.map((_, n) => renderCssAt(rules, n))
  validateInteractions(options, css)
  validateViewport(options, parsed)

  return deepFreeze({
    kind: "css" as const,
    html,
    base: withHidden(options),
    overlay,
    steps: steps.map(stepMeta),
    css,
    attrs: attrsByStep(html, attrs).map((own, n) => ({
      ...own,
      ...reveal.attrs[n],
    })),
    added: reveal.paths,
    tw: history,
    controls: options.controls ?? [],
    numbers: options.numbers ?? [],
    toggles: options.toggles ?? false,
    container: options.container,
    switches: (options.switches ?? []).map((s) => buildSwitch(html, s)),
    counters: (options.counters ?? []).map((c) => buildCounter(html, c)),
    viewport: options.viewport,
    classes: classesByStep(history, steps.length),
    targets: steps.map((s, n) => stepTarget(s, parsed[n])),
    watches: steps.map((s) => s.watch ?? options.watch),
    code: {
      css: withFocus(cssCodeVersions(rules), steps, "css"),
      tailwind: withFocus(
        tailwindCodeVersions(html, history),
        steps,
        "tailwind"
      ),
      html: withFocus(
        attrs.some(Boolean)
          ? attrsCodeVersions(html, attrs)
          : framed(reveal.code(htmlCodeVersions(html)), options.frame),
        steps,
        "html"
      ),
    },
    hasTailwind: history.length > 0,
  })
}
