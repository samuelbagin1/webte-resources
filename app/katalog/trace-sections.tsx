import { MemoryDiagram } from "@/components/learn/memory-diagram/memory-diagram"
import { ScopeDiagram } from "@/components/learn/scope-diagram/scope-diagram"
import { TraceScene } from "@/components/learn/trace/trace-scene"
import { memoryAfter, memoryBefore, scopeFixture, traceFixture } from "@/tests/fixtures/visualizers/trace"

import { CatalogSection, CatalogState } from "./catalog-section"

/** Sekcie katalógu trace scén. */
export function TraceSections() {
  const memory = { state: memoryAfter, previous: memoryBefore, declarations: { student: "const", kopia: "const" } }
  const scope = { state: scopeFixture, previous: scopeFixture }
  return (
    <>
      <CatalogSection id="trace-scene" name="TraceScene"
        purpose="Krokovanie vopred napísaných stavov, ktoré testy porovnajú so skutočným behom."
        source="components/learn/trace/trace-scene.tsx">
        <CatalogState title="Dva odkazy a predpoveď" props={{ scenario: "traceFixture" }}>
          <TraceScene id="katalog-trace" title="Dva odkazy" scenario={traceFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="memory-diagram" name="MemoryDiagram"
        purpose="Model premenných, objektov a odkazov medzi nimi."
        source="components/learn/memory-diagram/memory-diagram.tsx">
        <CatalogState title="Plytká kópia so zdieľaným objektom" props={memory}>
          <MemoryDiagram {...memory} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="scope-diagram" name="ScopeDiagram"
        purpose="Vnorené oblasti platnosti, hľadanie mena a držaný scope."
        source="components/learn/scope-diagram/scope-diagram.tsx">
        <CatalogState title="Closure, hľadanie a temporal dead zone" props={scope}>
          <ScopeDiagram {...scope} />
        </CatalogState>
      </CatalogSection>
    </>
  )
}
