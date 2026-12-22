import { CanvasPlayground } from "@/components/learn/canvas-scene/canvas-playground"
import { CanvasScene } from "@/components/learn/canvas-scene/canvas-scene"
import { CanvasStage } from "@/components/learn/canvas-stage/canvas-stage"
import { PointsBenchmark } from "@/components/learn/points-benchmark/points-benchmark"
import { SvgCanvasStage } from "@/components/learn/svg-canvas/svg-canvas-stage"
import { canvasFixture, compareFixture, playgroundFixture, unpaintedCode } from "@/tests/fixtures/visualizers/canvas"

import { CatalogSection, CatalogState } from "./catalog-section"

const SIZE = { width: 300, height: 200 }

/** Sekcie katalógu grafiky. */
export function CanvasSections() {
  const unpainted = { code: unpaintedCode, size: SIZE, label: "Nenakreslená cesta" }
  return (
    <>
      <CatalogSection id="canvas-scene" name="CanvasScene"
        purpose="Krokovanie kódu plátna; riadky panelu sa odvodia z volaní kontextu."
        source="components/learn/canvas-scene/canvas-scene.tsx">
        <CatalogState title="Gradient s úchytmi" props={{ scenario: "canvasFixture" }}>
          <CanvasScene id="katalog-canvas" title="Gradient" scenario={canvasFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="canvas-stage" name="CanvasStage"
        purpose="Pixely plátna a prekrytie: mriežka, pero, nenakreslená cesta, uhlomer."
        source="components/learn/canvas-stage/canvas-stage.tsx">
        <CatalogState title="Oblúk pred stroke" props={unpainted}>
          <CanvasStage {...unpainted} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="canvas-playground" name="CanvasPlayground"
        purpose="Čísla v kóde menia posuvníky a plátno sa hneď prekreslí."
        source="components/learn/canvas-scene/canvas-playground.tsx">
        <CatalogState title="Poloha štvorca" props={{ scenario: "playgroundFixture" }}>
          <CanvasPlayground title="Poloha štvorca" scenario={playgroundFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="svg-canvas-stage" name="SvgCanvasStage"
        purpose="Ten istý kód nad <svg> a <canvas> a čo z nich vidí DOM."
        source="components/learn/svg-canvas/svg-canvas-stage.tsx">
        <CatalogState title="Rovnaký kruh" props={compareFixture}>
          <SvgCanvasStage {...compareFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="points-benchmark" name="PointsBenchmark"
        purpose="Meranie plynulosti pri veľa bodoch v SVG a na canvase."
        source="components/learn/points-benchmark/points-benchmark.tsx">
        <CatalogState title="Pred spustením" props={{}}>
          <PointsBenchmark />
        </CatalogState>
      </CatalogSection>
    </>
  )
}
