import type { CodeVersions } from "@/lib/code/line-marks"
import { httpLines, type NetworkPacket } from "@/lib/network/http"
import {
  headersAt,
  networkAt,
  validateNetwork,
  type NetworkExchange,
} from "@/lib/network/trace"

import { ScenarioError } from "./errors"
import type { StepMeta } from "./types"
import { checkPredict, STEP_ID } from "./validate"

/** Krok sieťovej scény: čas, nové správy a poznámky pre panel zmien. */
export type NetworkStep = Omit<StepMeta, "changes"> & {
  at: number
  packets?: NetworkPacket[]
  /** Text riadkov, ktoré sa zvýraznia namiesto celých správ kroku. */
  focus?: string[]
  changes: { label: string; before: string; after: string }[]
  view?: "waterfall" | "page"
}

type Options = {
  url: string
  exchanges: NetworkExchange[]
  steps: NetworkStep[]
}

function validateSteps({ exchanges, steps }: Options) {
  if (!steps.length) throw new ScenarioError("Sieťová scéna nemá kroky.")
  const seen = new Set<string>()
  steps.forEach((s, i) => {
    if (
      !STEP_ID.test(s.id) ||
      seen.has(s.id) ||
      ![s.title, s.explain].every((text) => text.trim())
    ) {
      throw new ScenarioError(
        `Neplatné id, názov alebo vysvetlenie kroku „${s.id}“.`
      )
    }
    seen.add(s.id)
    if (
      !Number.isFinite(s.at) ||
      s.at < (steps[i - 1]?.at ?? 0) ||
      !s.changes.length
    ) {
      throw new ScenarioError(`Krok „${s.id}“ potrebuje platný čas a zmeny.`)
    }
    if (s.predict) checkPredict(s.predict, `krok „${s.id}“`)
    checkPackets(exchanges, s)
  })
}

function checkPackets(exchanges: NetworkExchange[], step: NetworkStep) {
  for (const packet of step.packets ?? []) {
    const exchange = exchanges.find((e) => e.id === packet.exchange)
    if (
      !exchange ||
      exchange.start > step.at ||
      (packet.part !== "request" &&
        (!exchange.response || headersAt(exchange) > step.at))
    ) {
      throw new ScenarioError(
        `Krok „${step.id}“ odkazuje na správu, ktorá v tomto čase nie je dostupná.`
      )
    }
  }
}

/** Stabilný kľúč správy, zdieľaný kódom a paketom. */
export const packetKey = (packet: NetworkPacket) =>
  `${packet.exchange}:${packet.part === "request" ? "request" : "response"}`

function codeOf({ steps, exchanges }: Options) {
  const code: Required<
    Pick<CodeVersions, "lines" | "introducedAt" | "focusAt">
  > = {
    lines: [],
    introducedAt: [],
    focusAt: [],
  }
  const messageLines: Record<string, number[]> = {}
  steps.forEach((step, index) => {
    const focus = (step.packets ?? []).flatMap((packet) => {
      const key = packetKey(packet)
      if (messageLines[key]) return messageLines[key]
      const exchange = exchanges.find((e) => e.id === packet.exchange)!
      const lines = httpLines(
        exchange,
        packet.part === "request" ? "request" : "response"
      )
      const offset = code.lines.length
      code.lines.push(...lines)
      code.introducedAt.push(...lines.map(() => index))
      return (messageLines[key] = lines.map((_, i) => offset + i))
    })
    code.focusAt.push(step.focus ? focusByText(code.lines, step) : focus)
  })
  return { code, messageLines }
}

function focusByText(lines: string[], step: NetworkStep) {
  return step.focus!.map((text) => {
    const index = lines.indexOf(text)
    if (index < 0)
      throw new ScenarioError(`Krok „${step.id}“ zvýrazňuje nedostupný riadok.`)
    return index
  })
}

/** Zostaví kroky deterministickej simulácie, riadky HTTP a stavy časovej osi. */
export function networkScenario(options: Options) {
  validateNetwork(options.exchanges)
  validateSteps(options)
  return {
    ...options,
    ...codeOf(options),
    timings: options.steps.map((step) => networkAt(options.exchanges, step.at)),
  }
}

/** Scenár siete pripravený pre komponent NetworkScene. */
export type NetworkScenario = ReturnType<typeof networkScenario>

export { bodyBytes } from "@/lib/network/http"
export type { NetworkExchange } from "@/lib/network/trace"
