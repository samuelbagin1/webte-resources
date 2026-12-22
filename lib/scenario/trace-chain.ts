/**
 * Pohľad `chain`: články reťaze (alebo úrovne vnorených callbackov), ich stav
 * a odovzdávané hodnoty. `verifyChain` porovná vstup, výstup a preskočenie
 * článkov `then`, `catch` a `finally` so skutočným behom.
 */

import { chainDiff } from "@/lib/diff/chain-diff"

import type { RunEvent, TraceData, TraceRun, TraceView, TraceVerify } from "./trace"
import { consoleProblems } from "./trace-verify"

/** Stav článku. */
export type LinkStatus = "waiting" | "done" | "failed" | "skipped"

/** Jeden článok reťaze. */
export interface ChainLink {
  id: string
  label: string
  status: LinkStatus
  /** Riadok volania `then`, `catch` alebo `finally`; bez neho sa neoveruje. */
  line?: number
  /** Úroveň vnorenia od 0. */
  depth?: number
  /** Hodnota, ktorú callback dostal. */
  input?: string
  /** Hodnota, ktorú vrátil alebo vyhodil. */
  output?: string
}

/** Stav po kroku. */
export interface ChainState {
  links: ChainLink[]
}

/** Pohľad pre `traceScenario`. */
export const chainView: TraceView<ChainState> = { kind: "chain", empty: { links: [] }, diff: chainDiff }

/** Text stavu článku. */
export const STATUS_TEXT: Record<LinkStatus, string> = {
  waiting: "čaká",
  done: "vykonaný",
  failed: "vyhodil chybu",
  skipped: "preskočený",
}

/** Textová podoba diagramu pre čítače obrazovky. */
export function describeChain({ links }: ChainState): string[] {
  return links.map((link) => {
    const input = link.input ? `, dostal ${link.input}` : ""
    const output = link.output ? `, ${link.status === "failed" ? "vyhodil" : "vrátil"} ${link.output}` : ""
    return `${link.label}: ${STATUS_TEXT[link.status]}${input}${output}.`
  })
}

type End = Extract<RunEvent, { type: "end" }>

/** `finally` nedostáva hodnotu a `undefined` sa v diagrame neuvádza. */
function linkProblem(link: ChainLink, runs: End[]): string | undefined {
  const [run, ...more] = runs.filter((r) => r.line === link.line)
  if (link.status === "skipped" || link.status === "waiting") {
    return run ? `${link.label}: v behu sa vykonal` : undefined
  }
  if (!run || more.length) return `${link.label}: v behu sa nevykonal práve raz`
  const written = [link.status === "failed", link.input ?? "undefined", link.output ?? "undefined"]
  const real = [run.threw, run.input, run.output]
  return written.join() === real.join()
    ? undefined
    : `${link.label}: model [${written.join(", ")}], beh [${real.join(", ")}]`
}

/** Poradie, v ktorom model ukáže vykonané články, musí sedieť s behom. */
function orderProblem({ steps }: TraceData<ChainState>, runs: End[]): string[] {
  const seen: number[] = []
  for (const step of steps) {
    for (const link of step.state.links) {
      const ran = link.status === "done" || link.status === "failed"
      if (link.line && ran && !seen.includes(link.line)) seen.push(link.line)
    }
  }
  const real = runs.map((r) => r.line)
  return seen.join() === real.join() ? [] : [`poradie článkov: model ${seen.join(", ")}, beh ${real.join(", ")}`]
}

function chainProblems(scenario: TraceData<ChainState>, run: TraceRun): string[] {
  const runs = (run.events ?? []).filter((e): e is End => e.type === "end")
  const links = scenario.steps.at(-1)?.state.links ?? []
  const problems = links.filter((l) => l.line).flatMap((l) => linkProblem(l, runs) ?? [])
  const unfinished = links.filter((l) => l.line && l.status === "waiting")
  return [
    ...consoleProblems(scenario, run),
    ...problems,
    ...unfinished.map((l) => `${l.label}: na konci ešte čaká`),
    ...orderProblem(scenario, runs),
  ]
}

/** `verify` reťaze: výpisy, hodnoty, preskočené články a poradie. */
export const verifyChain: TraceVerify<ChainState> = Object.assign(chainProblems, { events: true })
