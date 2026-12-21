/**
 * Scenár, ktorého kroky menia HTML (lekcia 1.2: z `div`ov na sémantické tagy).
 * Každý krok dáva celý stav HTML s rovnakým počtom riadkov; z rozdielu
 * susedných stavov sa vyrátajú zmenené riadky kódu, zmenené značky a
 * orientačné body. Náhľad je nákres blokov, nie iframe, takže sa tu nič
 * nespúšťa. `domScenario` pre JavaScript operácie nad DOM príde vo F4.
 */

import type { CodeVersions } from "@/lib/code/line-marks"
import { domTree, nodeLabel, type DomNode } from "@/lib/css/dom-tree"
import type { ChangeRow } from "@/lib/diff/style-diff"
import { landmarks, type Landmark } from "@/lib/html/landmarks"

import { ScenarioError } from "./errors"
import type { Predict, StepMeta } from "./types"
import { STEP_ID } from "./validate"

/** Krok: celý stav HTML po kroku. */
export interface HtmlStep {
  id: string
  title: string
  explain: string
  html: string
  math?: string
  predict?: Predict
}

/** Stav po kroku. */
export interface HtmlState {
  tree: DomNode[]
  landmarks: Landmark[]
  /** Cesty prvkov, ktorým sa v kroku zmenila značka. */
  renamed: string[]
}

/** Hotový HTML scenár (čisté dáta). */
export interface HtmlScenario {
  kind: "html"
  steps: StepMeta[]
  states: HtmlState[]
  /** Riadky panelu „Čo sa zmenilo“ pre každý krok. */
  rows: ChangeRow[][]
  code: CodeVersions
}

function flatten(nodes: readonly DomNode[]): DomNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children)])
}

const row = (
  selector: string,
  label: string,
  before: string,
  after: string
): ChangeRow => ({ selector, prop: label, label, before, after, count: 1 })

function renames(before: DomNode[], after: DomNode[]) {
  const now = flatten(after)
  return flatten(before).flatMap((old, i) =>
    now[i] && now[i].tag !== old.tag ? [{ old, node: now[i] }] : []
  )
}

/** Orientačné body, ktoré pribudli alebo ubudli. */
function landmarkRows(before: Landmark[], after: Landmark[]): ChangeRow[] {
  const has = (list: Landmark[], l: Landmark) =>
    list.some((x) => x.role === l.role && x.tag === l.tag)
  return [
    ...after
      .filter((l) => !has(before, l))
      .map((l) => row(`<${l.tag}>`, "orientačný bod", "—", l.role)),
    ...before
      .filter((l) => !has(after, l))
      .map((l) => row(`<${l.tag}>`, "orientačný bod", l.role, "—")),
  ]
}

function states(steps: HtmlStep[]): HtmlState[] {
  return steps.map((step, i) => {
    const tree = domTree(step.html)
    const before = i === 0 ? tree : domTree(steps[i - 1].html)
    return {
      tree,
      landmarks: landmarks(step.html),
      renamed: renames(before, tree).map((r) => r.node.path),
    }
  })
}

function rowsOf(steps: HtmlStep[], all: HtmlState[]): ChangeRow[][] {
  return all.map((state, i) => {
    if (i === 0) return []
    const before = all[i - 1]
    const tags = renames(before.tree, state.tree).map(({ old, node }) =>
      row(nodeLabel(old), "značka", old.tag, node.tag)
    )
    return [...tags, ...landmarkRows(before.landmarks, state.landmarks)]
  })
}

function codeVersions(steps: HtmlStep[]): CodeVersions {
  const all = steps.map((s) => s.html.split("\n"))
  const last = all[all.length - 1]
  if (all.some((lines) => lines.length !== last.length)) {
    throw new ScenarioError("html krokov musí mať rovnaký počet riadkov.")
  }
  const changedAt = last.map((_, i) =>
    all.flatMap((lines, n) => (n > 0 && lines[i] !== all[n - 1][i] ? [n] : []))
  )
  return {
    lines: last,
    introducedAt: last.map(() => 0),
    changedAt,
    previous: changedAt.map((steps, i) =>
      steps.map((n) => ({ until: n, text: all[n - 1][i] }))
    ),
  }
}

function checkSteps(steps: HtmlStep[]): void {
  if (!steps.length) throw new ScenarioError("scenár nemá žiadne kroky.")
  const seen = new Set<string>()
  for (const s of steps) {
    if (!STEP_ID.test(s.id) || seen.has(s.id)) {
      throw new ScenarioError(`krok „${s.id}“: neplatné alebo duplicitné id.`)
    }
    seen.add(s.id)
    checkTexts(s)
  }
}

function checkTexts({ id, title, explain, html }: HtmlStep): void {
  if (![title, explain, html].every((t) => t?.trim())) {
    throw new ScenarioError(`krok „${id}“: chýba title, explain alebo html.`)
  }
}

/** Zostaví HTML scenár; pri chybnom vstupe vyhodí `ScenarioError`. */
export function htmlScenario(options: { steps: HtmlStep[] }): HtmlScenario {
  const { steps } = options
  checkSteps(steps)
  const all = states(steps)
  return {
    kind: "html",
    steps: steps.map(({ id, title, explain, math, predict }) => ({
      id,
      title,
      explain,
      math,
      predict,
    })),
    states: all,
    rows: rowsOf(steps, all),
    code: codeVersions(steps),
  }
}
