import type { CodeVersions } from "../code/line-marks"
import type { DomBlock, DomLab } from "../dom/types"

import { ScenarioError } from "./errors"
import type { StepMeta } from "./types"
import { STEP_ID } from "./validate"

/** Krok JavaScriptu a pomenované čítania po jeho vykonaní. */
export type DomStep = Pick<StepMeta, "id" | "title" | "explain"> & {
  code: string
  /** Vykonateľná náhrada pre výslovne opísanú inertnú ukážku. */
  execution?: string
  /** Skryté meranie alebo obsluha náhľadu po vykonaní kroku. */
  after?: string
  /** Meno premennej alebo popis výrazu → výraz čítaný v iframe. */
  inspect?: Record<string, string>
  /** Mená premenných sledovaných až do konca scény. */
  bindings?: string[]
  /** Ktoré pomenované čítanie označí aktuálny uzol alebo zhody. */
  focus?: string
  /** Čítania pre hlavný panel v poradí. Prázdne pole ponechá iba zmeny stromu. */
  result?: string[]
}

/** Jeden ďalší úsek vstupu HTML parsera. */
export type DomParserStep = Pick<DomStep, "id" | "title" | "explain"> & {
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
  lab?: DomLab
  formatted?: string
  navigation?: { goal: string }
  /** Selektor prvku, v ktorom deti pridané používateľom na začiatok alebo na koniec ostanú aj po prechode na iný krok. */
  keep?: string
}

type ParserOptions = {
  prefix?: string
  steps: DomParserStep[]
}

type Shared = { kind: "dom"; steps: (StepMeta & { result?: string[] })[]; code: CodeVersions }

/** Zmrazené dáta DOM scény: beh JavaScriptu alebo HTML parsera. */
export type DomScenario = Shared & (
  | { mode: "js"; html: string; css: string; lab?: DomLab; blocks: DomBlock[]; formatted?: string; navigation?: Options["navigation"]; keep?: string }
  | { mode: "parser"; prefix: string; frames: DomParserStep[] }
)

function check(steps: readonly StepMeta[]) {
  if (!steps.length) throw new ScenarioError("DOM scenár nemá kroky.")
  const seen = new Set<string>()
  for (const step of steps) {
    if (!STEP_ID.test(step.id) || seen.has(step.id)) throw new ScenarioError(`Neplatné alebo duplicitné id „${step.id}“.`)
    if (!step.title.trim() || !step.explain.trim()) throw new ScenarioError(`Krok „${step.id}“ potrebuje title a explain.`)
    seen.add(step.id)
  }
}

function codeVersions(chunks: string[]): CodeVersions {
  const lines = chunks.flatMap((chunk) => chunk.split("\n"))
  const introducedAt = chunks.flatMap((chunk, step) => chunk.split("\n").map(() => step))
  return { lines, introducedAt }
}

/** Vytvorí scenár, ktorého krok prehrá kompletné bloky JavaScriptu od začiatku. */
export function domScenario({ html, css = "", steps, formatted, navigation, lab, keep }: Options): DomScenario {
  check(steps)
  if (!html.trim()) throw new ScenarioError("DOM scenár potrebuje html.")
  const retained: Record<string, string> = {}
  const blocks = steps.map((step) => buildBlock(step, retained, lab))
  return { kind: "dom", mode: "js", html, css, steps, blocks, formatted, navigation, lab, keep, code: codeVersions(steps.map((step) => step.code)) }
}

function stepSource({ code, execution, after, id }: DomStep, lab?: DomLab) {
  if (!code.trim()) throw new ScenarioError(`Krok „${id}“ potrebuje kód.`)
  if (execution !== undefined && lab !== "markup") throw new ScenarioError(`Krok „${id}“ môže prepísať vykonanie iba v scéne markup.`)
  return { code: execution ?? code, after, displayLines: execution === undefined ? undefined : code.split("\n").length }
}

function buildBlock(step: DomStep, retained: Record<string, string>, lab?: DomLab) {
  const { inspect = {}, bindings = [], focus, result, id } = step
  for (const name of bindings) retained[name] = name
  const values = { ...retained, ...inspect }
  if (focus && !Object.hasOwn(values, focus)) throw new ScenarioError(`Krok „${id}“ potrebuje čítanie pre „${focus}“.`)
  for (const name of result ?? []) {
    if (!Object.hasOwn(values, name)) throw new ScenarioError(`Krok „${id}“ potrebuje čítanie pre výsledok „${name}“.`)
  }
  return { ...stepSource(step, lab), inspect: values, focus }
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
