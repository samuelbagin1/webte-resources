/**
 * Overenie scén s požiadavkou: zobrazený kód sa naozaj spustí s náhradným
 * `fetch`, `axios`, `$.ajax`, `XMLHttpRequest` a `document` a výsledok sa porovná s posledným krokom.
 */

import { runSource } from "@/lib/async/run-source"

import type { ModelData } from "./model"
import type { FetchState } from "./model-states"

/** Čo vráti náhradný server; `null` znamená zlyhané spojenie. */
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

const isOk = (status: number) => status >= 200 && status < 300

function fakeFetch(reply: FetchReply, urls: string[]) {
  return async (url: string) => {
    urls.push(url)
    if (!reply) throw new TypeError("Failed to fetch")
    return { ok: isOk(reply.status), status: reply.status, json: async () => JSON.parse(reply.body) }
  }
}

/** Správanie Axiosu, ktoré lekcia používa: `res.data` a zamietnutie stavov mimo 2xx. */
function fakeAxios(reply: FetchReply, urls: string[]) {
  return {
    get: async (url: string) => {
      urls.push(url)
      if (!reply) throw new Error("Network Error")
      if (!isOk(reply.status)) throw new Error(`Request failed with status code ${reply.status}`)
      return { status: reply.status, data: JSON.parse(reply.body) }
    },
  }
}

type AjaxOptions = { url: string; success: (data: unknown) => void; error: (xhr: { status: number }) => void }

/** `$.ajax` s nastaveniami, ktoré scéna používa. */
function fakeJquery(reply: FetchReply, urls: string[]) {
  return {
    ajax({ url, success, error }: AjaxOptions) {
      urls.push(url)
      queueMicrotask(() => (reply && isOk(reply.status) ? success(JSON.parse(reply.body)) : error({ status: reply?.status ?? 0 })))
    },
  }
}

/** Trieda s tou časťou XHR, ktorú scéna používa. */
function fakeXhr(reply: FetchReply, urls: string[]) {
  return class {
    status = reply?.status ?? 0
    responseText = reply?.body ?? ""
    onload?: () => void
    onerror?: () => void
    open(_method: string, url: string) {
      urls.push(url)
    }
    send() {
      queueMicrotask(() => (reply ? this.onload?.() : this.onerror?.()))
    }
  }
}

/** Spustí zdroj scény a vráti požiadavky, výpisy a texty zoznamu v stránke. */
async function execute(source: string, reply: FetchReply) {
  const log: string[] = []
  const urls: string[] = []
  const body = element()
  runSource(source, {
    console: { log: (...args: unknown[]) => log.push(args.map(String).join(" ")) },
    document: { createElement: element, body },
    fetch: fakeFetch(reply, urls),
    axios: fakeAxios(reply, urls),
    $: fakeJquery(reply, urls),
    XMLHttpRequest: fakeXhr(reply, urls),
  })
  await new Promise((resolve) => setTimeout(resolve, 0))
  return { log, urls, rendered: body.children.flatMap((list) => list.children.map((li) => li.textContent)) }
}

type Check = readonly [real: readonly string[], written: readonly string[], what: string]

const differences = (checks: Check[]) =>
  checks.flatMap(([real, written, what]) =>
    JSON.stringify(real) === JSON.stringify(written)
      ? []
      : [`${what}: beh dal [${real.join(" | ")}], kroky majú [${written.join(" | ")}]`]
  )

/** `verify` pre `modelScenario` s pohľadom `fetch`. */
export function fetchVerify(reply: FetchReply) {
  return async (scenario: ModelData<FetchState>): Promise<string[]> => {
    const { log, urls, rendered } = await execute(scenario.source, reply)
    const last = scenario.steps.at(-1)!
    return differences([
      [urls, [last.state.url], "požiadavka"],
      [log, last.log.map((o) => o.text), "konzola"],
      [rendered, last.state.items ?? [], "zoznam v stránke"],
    ])
  }
}
