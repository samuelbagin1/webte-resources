import { HolderPath } from "@/components/learn/leak-demo/holder-path"
import { LeakDemo } from "@/components/learn/leak-demo/leak-demo"
import { RetainedMeter } from "@/components/learn/leak-demo/retained-meter"
import { ReachDiagram } from "@/components/learn/reach-diagram/reach-diagram"
import { TraceScene } from "@/components/learn/trace/trace-scene"
import { dosiahnutelnost } from "@/tests/fixtures/scenarios/dosiahnutelnost"
import { holderPath, reachBefore, reachMarked } from "@/tests/fixtures/visualizers/memory"

import { CatalogSection, CatalogState } from "./catalog-section"

const ENTRIES = [
  { id: "reach-diagram", name: "ReachDiagram", source: "reach-diagram/reach-diagram.tsx", purpose: "Graf odkazov od koreňov s fázami mark a sweep.",
    title: "Mark s nedosiahnuteľným objektom", props: { state: reachMarked, previous: reachBefore },
    demo: <ReachDiagram state={reachMarked} previous={reachBefore} /> },
  { id: "reach-scene", name: "TraceScene: dosiahnuteľnosť", source: "trace/trace-scene.tsx", purpose: "Krokovaný graf dosiahnuteľnosti od koreňa.",
    title: "Cyklus, mark a sweep", props: { scenario: "dosiahnutelnost" },
    demo: <TraceScene id="katalog-dosiahnutelnost" title="Dosiahnuteľnosť od koreňa" scenario={dosiahnutelnost} /> },
  { id: "holder-path", name: "HolderPath", source: "leak-demo/holder-path.tsx", purpose: "Cesta od window, ktorá drží objekt.",
    title: "Zabudnutý poslucháč", props: { path: holderPath }, demo: <HolderPath path={holderPath} /> },
  { id: "retained-meter", name: "RetainedMeter", source: "leak-demo/retained-meter.tsx", purpose: "Počet zadržaných objektov z inštrumentácie.",
    title: "Desať polí", props: { value: 10, max: 100, unit: "polia pole" }, demo: <RetainedMeter value={10} max={100} unit="polia pole" /> },
  { id: "leak-demo", name: "LeakDemo", source: "leak-demo/leak-demo.tsx", purpose: "Štyri úniky, ktoré sa naozaj spúšťajú v skrytom iframe.",
    title: "Pred spustením", props: {}, demo: <LeakDemo /> },
]

/** Sekcie katalógu vizualizérov pamäte. */
export function MemorySections() {
  return ENTRIES.map((entry) => (
    <CatalogSection key={entry.id} id={entry.id} name={entry.name} purpose={entry.purpose} source={`components/learn/${entry.source}`}>
      <CatalogState title={entry.title} props={entry.props}>
        {entry.demo}
      </CatalogState>
    </CatalogSection>
  ))
}
