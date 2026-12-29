import { BlockingTimelines } from "@/components/learn/request/blocking-timelines"
import { FetchStage } from "@/components/learn/request/fetch-stage"
import { FetchTiming } from "@/components/learn/request/fetch-timing"
import { JsonViewer } from "@/components/learn/request/json-viewer"
import { JsonXml } from "@/components/learn/request/json-xml"
import { RealRequest } from "@/components/learn/request/real-request"
import { ServerEcho } from "@/components/learn/request/server-echo"
import { StorageInspector } from "@/components/learn/storage/storage-inspector"
import { TabsDemo } from "@/components/learn/storage/tabs-demo"
import {
  blockingFixture,
  echoFixture,
  fetchFixtures,
  jsonFixture,
  storageAfter,
  storageBefore,
  xmlFixture,
} from "@/tests/fixtures/visualizers/requests"

import { CatalogSection, CatalogState } from "./catalog-section"

const inspector = {
  snapshot: storageAfter,
  previous: storageBefore,
  expires: { "webte-demo:navstevy": 7 },
}

const ENTRIES = [
  { id: "fetch-stage", name: "FetchStage", source: "request/fetch-stage.tsx", purpose: "Cesta požiadavky: správy, Promise z fetch a z res.json(), obsah stránky.",
    states: fetchFixtures.map((f) => ({ title: f.name, props: { state: f.state }, demo: <FetchStage state={f.state} /> })) },
  { id: "fetch-timing", name: "FetchTiming", source: "request/fetch-timing.tsx", purpose: "Latencia modelu a časová os dvoch fáz.",
    states: [{ title: "Latencia 200 ms", props: { state: fetchFixtures[0].state }, demo: <FetchTiming state={fetchFixtures[0].state} /> }] },
  { id: "blocking-timelines", name: "BlockingTimelines", source: "request/blocking-timelines.tsx", purpose: "Synchrónna a asynchrónna požiadavka na časových osiach.",
    states: [{ title: "Klik čaká", props: { state: blockingFixture }, demo: <BlockingTimelines state={blockingFixture} /> }] },
  { id: "server-echo", name: "ServerEcho", source: "request/server-echo.tsx", purpose: "Čo z uloženého odíde na server.",
    states: [{ title: "Požiadavka s cookie", props: { state: echoFixture }, demo: <ServerEcho state={echoFixture} /> }] },
  { id: "json-viewer", name: "JsonViewer", source: "request/json-viewer.tsx", purpose: "Rozbaľovací strom JSON.",
    states: [{ title: "Zvýraznený kľúč", props: { highlight: "nazov" }, demo: <JsonViewer value={JSON.parse(jsonFixture)} label="Ukážkový JSON" highlight="nazov" /> }] },
  { id: "json-xml", name: "JsonXml", source: "request/json-xml.tsx", purpose: "JSON a XML vedľa seba s veľkosťou a prepojenými kľúčmi.",
    states: [{ title: "Jedna položka", props: { json: jsonFixture, xml: xmlFixture }, demo: <JsonXml json={jsonFixture} xml={xmlFixture} /> }] },
  { id: "real-request", name: "RealRequest", source: "request/real-request.tsx", purpose: "Skutočná požiadavka na statický súbor.",
    states: [{ title: "Pred odoslaním", props: { api: "fetch" }, demo: <RealRequest /> }, { title: "Cez XMLHttpRequest", props: { api: "xhr" }, demo: <RealRequest api="xhr" /> }] },
  { id: "storage-inspector", name: "StorageInspector", source: "storage/storage-inspector.tsx", purpose: "Záznamy ukážok v troch úložiskách.",
    states: [{ title: "Po kroku", props: inspector, demo: <StorageInspector {...inspector} /> }] },
  { id: "tabs-demo", name: "TabsDemo", source: "storage/tabs-demo.tsx", purpose: "sessionStorage tabu, spoločný localStorage a udalosť storage.",
    states: [{ title: "Živá ukážka", props: {}, demo: <TabsDemo /> }] },
]

/** Sekcie katalógu vizualizérov požiadaviek a úložísk. */
export function RequestSections() {
  return ENTRIES.map((entry) => (
    <CatalogSection key={entry.id} id={entry.id} name={entry.name} purpose={entry.purpose} source={`components/learn/${entry.source}`}>
      {entry.states.map((state) => (
        <CatalogState key={state.title} title={state.title} props={state.props}>
          {state.demo}
        </CatalogState>
      ))}
    </CatalogSection>
  ))
}
