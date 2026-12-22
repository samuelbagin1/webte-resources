/** Dáta pre katalóg a testy vizualizérov požiadaviek a úložísk. */

import type { BlockingState, EchoState, FetchState } from "@/lib/scenario/model-states"
import type { DemoSnapshot } from "@/lib/storage/demo"

const url = "/api/data.json"

export const fetchFixtures: { name: string; state: FetchState }[] = [
  {
    name: "Hlavičky 200, telo neprečítané",
    state: { url, wire: "headers", promise: "fulfilled", status: 200, statusText: "OK", body: "unread", chunks: 0 },
  },
  {
    name: "Chyba 404",
    state: { url, wire: "none", promise: "fulfilled", status: 404, statusText: "Not Found", body: "unread", chunks: 0, error: "Error: HTTP 404" },
  },
  {
    name: "Vykreslený zoznam",
    state: { url, wire: "none", promise: "fulfilled", status: 200, statusText: "OK", body: "read", chunks: 4, items: ["Položka 1", "Položka 2"] },
  },
]

export const blockingFixture: BlockingState = { side: "sync", now: 200 }

export const echoFixture: EchoState = { stored: true, request: { url: "/javascript/", cookie: "webte-demo:id=7" } }

export const jsonFixture = `{
  "polozky": [
    { "id": 1, "nazov": "Položka 1" }
  ]
}`

export const xmlFixture = `<data>
  <polozky>
    <polozka><id>1</id><nazov>Položka 1</nazov></polozka>
  </polozky>
</data>`

export const storageBefore: DemoSnapshot = {
  local: [{ key: "webte-demo:tema", value: "tmava", size: 20 }],
  session: [],
  cookies: [],
}

export const storageAfter: DemoSnapshot = {
  local: [{ key: "webte-demo:nastavenia", value: "[object Object]", size: 36 }],
  session: [{ key: "webte-demo:krok", value: "3", size: 16 }],
  cookies: [{ key: "webte-demo:navstevy", value: "3", size: 20 }],
}
