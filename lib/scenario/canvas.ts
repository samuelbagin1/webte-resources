/**
 * Canvas scenár (PLAN §6.9, ADR 0018): krok N je kód od začiatku po posledný
 * riadok kroku N, vykonaný na prázdnom plátne. Riadky panelu sa odvodia zo
 * zaznamenaných volaní.
 */

import { canvasRows } from "@/lib/canvas/rows"
import { runCanvas, type CanvasRun } from "@/lib/canvas/run"
import { defaultsOf, fill, slotsOf, type CanvasParam, type CanvasValues } from "@/lib/canvas/template"
import type { CanvasSize } from "@/lib/canvas/types"
import type { CodeVersions } from "@/lib/code/line-marks"

import { ScenarioError } from "./errors"
import type { Predict, StepMeta } from "./types"
import { checkPredict, STEP_ID } from "./validate"

/** Úchyt na plátne: dvojica parametrov `x`, `y`. */
export interface CanvasHandle {
  /** Úchyty rovnakej skupiny sa zobrazujú spolu; vidno naposledy zavedenú. */
  group: string
  /** Prístupný názov. */
  label: string
  /** Krátka značka na plátne, napr. `P0`. */
  mark: string
  x: string
  y: string
}

/** Vstup kroku. */
export interface CanvasStepInput {
  id: string
  title: string
  explain: string
  /** Riadky, ktoré krok pridáva, od 1. */
  lines: number[]
  predict?: Predict
}

/** Vstup buildera `canvasScenario`. */
export interface CanvasOptions {
  /** Kód so zástupkami `{{meno}}`. */
  code: string
  size?: CanvasSize
  params?: Record<string, CanvasParam>
  handles?: CanvasHandle[]
  steps: CanvasStepInput[]
}

/** Hotový scenár: čisté dáta, ktoré smú prejsť do klientskych komponentov. */
export interface CanvasScenario {
  kind: "canvas"
  size: CanvasSize
  template: string[]
  params: Record<string, CanvasParam>
  handles: CanvasHandle[]
  steps: (StepMeta & { lines: number[] })[]
}

/** Krok vyhodnotený pre dané hodnoty. */
export interface CanvasFrame {
  /** Kód po tento krok: presne to, čo sa vykonalo. */
  source: string
  code: CodeVersions
  run: CanvasRun
  rows: string[]
}

const lastLine = (scenario: CanvasScenario, step: number) =>
  step < 0 ? 0 : Math.max(...scenario.steps[step].lines)

/** Krok, ktorý riadok zavádza; prázdny riadok nepatrí žiadnemu (`-1`). */
function introducedAt(scenario: CanvasScenario): number[] {
  let previous = 0
  return scenario.template.map((line, i) => {
    if (!line.trim()) return -1
    const at = scenario.steps.findIndex((s) => s.lines.includes(i + 1))
    if (at >= 0) previous = at
    return previous
  })
}

/** Vykoná kód po krok `step` (od 0) a porovná ho s predošlým krokom. */
export function canvasFrame(
  scenario: CanvasScenario,
  step: number,
  values: CanvasValues
): CanvasFrame {
  const lines = scenario.template.map((line) => fill(line, values))
  const prefix = (n: number) => lines.slice(0, lastLine(scenario, n)).join("\n")
  const source = prefix(step)
  const run = runCanvas(source, scenario.size)
  const size = `${scenario.size.width} × ${scenario.size.height}`
  return {
    source,
    run,
    rows: canvasRows(runCanvas(prefix(step - 1), scenario.size), run, size),
    code: {
      lines,
      introducedAt: introducedAt(scenario),
      focusAt: scenario.steps.map((s) => s.lines.map((l) => l - 1)),
    },
  }
}

/** Parametre použité v kóde po krok `step`; ich ovládače už majú zmysel. */
export function activeParams(scenario: CanvasScenario, step: number): string[] {
  const used = scenario.template.slice(0, lastLine(scenario, step)).flatMap(slotsOf)
  return [...new Set(used)]
}

/** Parametre z riadkov, ktoré pridáva krok `step`. */
export function stepParams(scenario: CanvasScenario, step: number): string[] {
  const lines = scenario.steps[step]?.lines ?? []
  return [...new Set(lines.flatMap((n) => slotsOf(scenario.template[n - 1])))]
}

/** Úchyty naposledy zavedenej skupiny. */
export function activeHandles(scenario: CanvasScenario, step: number): CanvasHandle[] {
  const active = activeParams(scenario, step)
  const introduced = scenario.handles.filter((h) => active.includes(h.x) && active.includes(h.y))
  const group = introduced.sort((a, b) => active.indexOf(a.x) - active.indexOf(b.x)).at(-1)?.group
  return introduced.filter((h) => h.group === group)
}

function checkStep(step: CanvasStepInput, count: number, previous: number, seen: Set<string>) {
  const where = `krok „${step.id}“`
  if (!STEP_ID.test(step.id) || seen.has(step.id)) {
    throw new ScenarioError(`${where}: neplatné alebo duplicitné id.`)
  }
  seen.add(step.id)
  if (!step.title.trim() || !step.explain.trim()) {
    throw new ScenarioError(`${where}: chýba title alebo explain.`)
  }
  const valid = step.lines.every((l) => Number.isInteger(l) && l > previous && l <= count)
  if (!step.lines.length || !valid) {
    throw new ScenarioError(`${where}: lines musia byť riadky ${previous + 1}–${count}.`)
  }
  if (step.predict) checkPredict(step.predict, where)
}

/** Overí kroky, každý z nich vykoná a vráti scenár. */
export function canvasScenario(options: CanvasOptions): CanvasScenario {
  const template = options.code.split("\n")
  if (!options.code.trim() || !options.steps.length) {
    throw new ScenarioError("canvas scéna potrebuje kód a aspoň jeden krok.")
  }
  const seen = new Set<string>()
  options.steps.reduce((previous, step) => {
    checkStep(step, template.length, previous, seen)
    return Math.max(...step.lines)
  }, 0)
  const scenario: CanvasScenario = {
    kind: "canvas",
    size: options.size ?? { width: 300, height: 200 },
    template,
    params: options.params ?? {},
    handles: options.handles ?? [],
    steps: options.steps,
  }
  const values = defaultsOf(scenario.params)
  scenario.steps.forEach((step, i) => {
    try {
      canvasFrame(scenario, i, values)
    } catch (error) {
      throw new ScenarioError(`krok „${step.id}“: ${(error as Error).message}`)
    }
  })
  return scenario
}
