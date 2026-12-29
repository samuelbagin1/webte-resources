import { CallbackFlow } from "@/components/learn/callbacks/callback-flow"
import { CallbackModel } from "@/components/learn/callbacks/callback-model"
import { ChainPipeline } from "@/components/learn/chain/chain-pipeline"
import { PromiseCombinators } from "@/components/learn/combinators/promise-combinators"
import { FpsMeter } from "@/components/learn/fps-meter/fps-meter"
import { FreezeDemo } from "@/components/learn/freeze/freeze-demo"
import { LaneBoard } from "@/components/learn/lane-board/lane-board"
import { LinkedCode } from "@/components/learn/linked-code/linked-code"
import { PromiseCard } from "@/components/learn/promise-card/promise-card"
import { RuntimeMap } from "@/components/learn/runtime-map"
import { linkedCode } from "@/lib/scenario/linked-code"
import { callsAfter, callsBefore, chainFixture, frameSamples, lanesAfter, lanesBefore, lanesLog } from "@/tests/fixtures/visualizers/async"

import { CatalogSection, CatalogState } from "./catalog-section"

const linked = linkedCode({
  left: { label: "then", code: "Promise.resolve(1)\n  .then(console.log);" },
  right: { label: "await", code: "const v = await Promise.resolve(1);\nconsole.log(v);" },
  links: [{ id: "hodnota", label: "hodnota", left: [1], right: [1], note: "Hodnota splneného Promise." }],
})

const ENTRIES = [
  { id: "lane-board", name: "LaneBoard", source: "lane-board/lane-board.tsx", purpose: "Pruhy event loopu s kartami, ktoré sa presúvajú.",
    title: "Microtask na stacku, task čaká", props: { state: lanesAfter, previous: lanesBefore, log: lanesLog, added: 1 },
    demo: <LaneBoard state={lanesAfter} previous={lanesBefore} log={lanesLog} added={1} /> },
  { id: "callback-model", name: "CallbackModel", source: "callbacks/callback-model.tsx", purpose: "Premenné vnorených callbackov s hodnotami.",
    title: "Prvý callback prebehol, druhý čaká", props: { state: callsAfter, previous: callsBefore },
    demo: <CallbackModel state={callsAfter} previous={callsBefore} /> },
  { id: "callback-flow", name: "CallbackFlow", source: "callbacks/callback-flow.tsx", purpose: "Diagram poradia volaní a callbackov.",
    title: "Prvý callback prebehol, druhý čaká", props: { state: callsAfter, previous: callsBefore },
    demo: <CallbackFlow state={callsAfter} previous={callsBefore} /> },
  { id: "chain-pipeline", name: "ChainPipeline", source: "chain/chain-pipeline.tsx", purpose: "Články reťaze s hodnotami a preskočením.",
    title: "Chyba a preskočený článok", props: { state: chainFixture, previous: chainFixture },
    demo: <ChainPipeline state={chainFixture} previous={chainFixture} /> },
  { id: "promise-card", name: "PromiseCard", source: "promise-card/promise-card.tsx", purpose: "Cesta Promise po krokoch pre úspech a chybu.",
    title: "Pred spustením", props: {}, demo: <PromiseCard /> },
  { id: "promise-combinators", name: "PromiseCombinators", source: "combinators/promise-combinators.tsx", purpose: "Promise.all a Promise.race s pruhmi priebehu.",
    title: "Pred spustením", props: {}, demo: <PromiseCombinators /> },
  { id: "linked-code", name: "LinkedCode", source: "linked-code/linked-code.tsx", purpose: "Dva zápisy s prepojenými riadkami.",
    title: "Jedna skupina", props: { data: linked }, demo: <LinkedCode data={linked} /> },
  { id: "fps-meter", name: "FpsMeter", source: "fps-meter/fps-meter.tsx", purpose: "FPS hlavného vlákna a najdlhší rozostup snímok.",
    title: "Po zablokovaní", props: { samples: frameSamples, longest: 512 }, demo: <FpsMeter samples={frameSamples} longest={512} /> },
  { id: "freeze-demo", name: "FreezeDemo", source: "freeze/freeze-demo.tsx", purpose: "Zablokované hlavné vlákno, kúsky a Web Worker.",
    title: "Pred spustením", props: {}, demo: <FreezeDemo /> },
  { id: "runtime-map", name: "RuntimeMap", source: "runtime-map.tsx", purpose: "Čo patrí enginu a čo prehliadaču.",
    title: "Diagram", props: {}, demo: <RuntimeMap /> },
]

/** Sekcie katalógu asynchrónnych vizualizérov. */
export function AsyncSections() {
  return ENTRIES.map((entry) => (
    <CatalogSection key={entry.id} id={entry.id} name={entry.name} purpose={entry.purpose} source={`components/learn/${entry.source}`}>
      <CatalogState title={entry.title} props={entry.props}>
        {entry.demo}
      </CatalogState>
    </CatalogSection>
  ))
}
