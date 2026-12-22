/**
 * Overenie scény cesty požiadavky: zobrazený kód sa naozaj spustí s náhradným
 * `fetch` a `document` a výsledok sa porovná s posledným krokom.
 */

import { runSource } from "@/lib/async/run-source"

import type { ModelData } from "./model"
import type { FetchState } from "./model-states"

/** Čo vráti náhradný `fetch`; `null` znamená zlyhané spojenie. */
export type FetchReply = { status: number; body: string } | null

interface FakeElement {
  textContent: string
  children: FakeElement[]
  append(child: FakeElement): void
}

function element(): FakeElement {
  const children: FakeElement[] = []
  return { textContent: "", children, append: (child) => void children.push(child) }
}

function environment(reply: FetchReply, log: string[], urls: string[]) {
  const body = element()
  const globals = {
    console: { log: (...args: unknown[]) => log.push(args.map(String).join(" ")) },
    document: { createElement: element, body },
    fetch: async (url: string) => {
      urls.push(url)
      if (!reply) throw new TypeError("Failed to fetch")
      const ok = reply.status >= 200 && reply.status < 300
      return { ok, status: reply.status, json: async () => JSON.parse(reply.body) }
    },
  }
  return { globals, body }
}

/** `verify` pre `modelScenario` s pohľadom `fetch`. */
export function fetchVerify(reply: FetchReply) {
  return async (scenario: ModelData<FetchState>): Promise<string[]> => {
    const log: string[] = []
    const urls: string[] = []
    const { globals, body } = environment(reply, log, urls)
    runSource(scenario.source, globals)
    await new Promise((resolve) => setTimeout(resolve, 0))
    const last = scenario.steps.at(-1)!
    const rendered = body.children.flatMap((list) => list.children.map((li) => li.textContent))
    const expected = [
      [urls, [last.state.url], "požiadavka"],
      [log, last.log.map((o) => o.text), "konzola"],
      [rendered, last.state.items ?? [], "zoznam v stránke"],
    ] as const
    return expected.flatMap(([real, written, what]) =>
      JSON.stringify(real) === JSON.stringify(written)
        ? []
        : [`${what}: beh dal [${real.join(" | ")}], kroky majú [${written.join(" | ")}]`]
    )
  }
}
