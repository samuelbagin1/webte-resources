import type { CodeVersions } from "../code/line-marks"
import type { DomBlock } from "../dom/types"

import { ScenarioError } from "./errors"
import type { StepMeta } from "./types"
import { checkPredict, STEP_ID } from "./validate"

/** Krok JavaScriptu a pomenované čítania po jeho vykonaní. */
export type DomStep = Pick<StepMeta, "id" | "title" | "explain" | "predict"> & {
  code: string
  /** Meno premennej alebo popis výrazu → výraz čítaný v iframe. */
  inspect?: Record<string, string>
  /** Mená premenných sledovaných až do konca scény. */
  bindings?: string[]
  /** Ktoré pomenované čítanie označí aktuálny uzol alebo zhody. */
  focus?: string
}

/** Jeden ďalší úsek vstupu HTML parsera. */
export type DomParserStep = Pick<DomStep, "id" | "title" | "explain" | "predict"> & {
  html: string
  /** Voliteľné hranice tokenov. Spojené časti tvoria presné html kroku. */
  tokens?: string[]
  implied?: string[]
  stack: string[]
  target?: string
}

type Options = {
  html: string
  css?: string
  steps: DomStep[]
  formatted?: string
  navigation?: { goal: string }
}

type ParserOptions = {
  prefix?: string
  steps: DomParserStep[]
}

type Shared = { kind: "dom"; steps: StepMeta[]; code: CodeVersions }

export type DomScenario = Shared & (
  | { mode: "js"; html: string; css: string; blocks: DomBlock[]; formatted?: string; navigation?: Options["navigation"] }
  | { mode: "parser"; prefix: string; frames: DomParserStep[] }
)

function check(steps: readonly StepMeta[]) {
  if (!steps.length) throw new ScenarioError("DOM scenár nemá kroky.")
  const seen = new Set<string>()
  for (const step of steps) {
    if (!STEP_ID.test(step.id) || seen.has(step.id)) throw new ScenarioError(`Neplatné alebo duplicitné id „${step.id}“.`)
    if (!step.title.trim() || !step.explain.trim()) throw new ScenarioError(`Krok „${step.id}“ potrebuje title a explain.`)
    if (step.predict) checkPredict(step.predict, step.id)
    seen.add(step.id)
  }
}

function codeVersions(chunks: string[]): CodeVersions {
  const lines = chunks.flatMap((chunk) => chunk.split("\n"))
  const introducedAt = chunks.flatMap((chunk, step) => chunk.split("\n").map(() => step))
  return { lines, introducedAt }
}

/** Vytvorí scenár, ktorého krok prehrá kompletné bloky JavaScriptu od začiatku. */
export function domScenario({ html, css = "", steps, formatted, navigation }: Options): DomScenario {
  check(steps)
  if (!html.trim()) throw new ScenarioError("DOM scenár potrebuje html.")
  const retained: Record<string, string> = {}
  const blocks = steps.map((step) => buildBlock(step, retained))
  return { kind: "dom", mode: "js", html, css, steps, blocks, formatted, navigation, code: codeVersions(blocks.map((b) => b.code)) }
}

function buildBlock({ code, inspect = {}, bindings = [], focus, id }: DomStep, retained: Record<string, string>) {
  if (!code.trim()) throw new ScenarioError(`Krok „${id}“ potrebuje kód.`)
  for (const name of bindings) retained[name] = name
  const values = { ...retained, ...inspect }
  if (focus && !Object.hasOwn(values, focus)) throw new ScenarioError(`Krok „${id}“ potrebuje čítanie pre „${focus}“.`)
  return { code, inspect: values, focus }
}

/** Vytvorí kroky parsera z postupne pridávaných častí zdroja HTML. */
export function domParserScenario({ prefix = "", steps }: ParserOptions): DomScenario {
  check(steps)
  const chunks = steps.map((step) => {
    if (step.tokens && step.tokens.join("") !== step.html) {
      throw new ScenarioError(`Tokeny kroku „${step.id}“ sa musia zhodovať s html.`)
    }
    return step.html
  })
  chunks[0] = prefix + chunks[0]
  return { kind: "dom", mode: "parser", prefix, steps, frames: steps, code: codeVersions(chunks) }
}

/** Celý HTML vstup parsera po určenú hranicu (pred prvým krokom iba prefix). */
export function parserSource(scenario: Extract<DomScenario, { mode: "parser" }>, index: number, token?: number) {
  const frames = scenario.frames.slice(0, index + 1)
  const chunks = frames.map((frame, i) => i === index && token !== undefined && frame.tokens
    ? frame.tokens.slice(0, token).join("")
    : frame.html)
  return scenario.prefix + chunks.join("\n")
}
