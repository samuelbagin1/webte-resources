import { HideCard } from "@/components/learn/rendering/hide-card"
import { PipelineView } from "@/components/learn/rendering/pipeline-view"
import { ReaderPreview } from "@/components/learn/rendering/reader-preview"
import { ThreeTreesView } from "@/components/learn/rendering/three-trees-view"
import { disclosureFixture, renderingFixture } from "@/tests/fixtures/visualizers/rendering"

import { CatalogSection, CatalogState } from "./catalog-section"

export function RenderingSections() {
  const hidden = { ...disclosureFixture, visibility: "hidden", tabStop: false }
  return (
    <>
      <CatalogSection id="pipeline-view" name="PipelineView"
        purpose="Údaje z jednej ukážky pre DOM, CSSOM, model boxov, layout a paint."
        source="components/learn/rendering/pipeline-view.tsx">
        <CatalogState title="DOM" props={{ stage: "dom", snapshot: renderingFixture }}>
          <PipelineView stage="dom" snapshot={renderingFixture} />
        </CatalogState>
        <CatalogState title="Render tree · model" props={{ stage: "render", snapshot: renderingFixture }}>
          <PipelineView stage="render" snapshot={renderingFixture} />
        </CatalogState>
        <CatalogState title="Všetky stanice" props={{ stage: "paint", snapshot: renderingFixture }}>
          <PipelineView stage="paint" snapshot={renderingFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="hide-card" name="HideCard"
        purpose="Päť spôsobov skrytia prvku vyskúšaných na skutočnom tlačidle."
        source="components/learn/rendering/hide-card.tsx">
        <CatalogState title="Predvolené hodnoty" props={{}}>
          <HideCard />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="three-trees-view" name="ThreeTreesView"
        purpose="Členstvo prvku v DOM, modeli render tree a modeli stromu prístupnosti."
        source="components/learn/rendering/three-trees-view.tsx">
        <CatalogState title="Viditeľný prvok" props={{ snapshot: disclosureFixture }}>
          <ThreeTreesView snapshot={disclosureFixture} />
        </CatalogState>
        <CatalogState title="Skrytý prvok s miestom v layoute" props={{ snapshot: hidden }}>
          <ThreeTreesView snapshot={hidden} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="reader-preview" name="ReaderPreview"
        purpose="Odhad textu čítačky a hlasové prehrávanie po kliknutí."
        source="components/learn/rendering/reader-preview.tsx">
        <CatalogState title="Zbalené menu" props={{ snapshot: disclosureFixture }}>
          <ReaderPreview snapshot={disclosureFixture} />
        </CatalogState>
        <CatalogState title="Rozbalené menu" props={{ snapshot: { ...disclosureFixture, expanded: "true" } }}>
          <ReaderPreview snapshot={{ ...disclosureFixture, expanded: "true" }} />
        </CatalogState>
      </CatalogSection>
    </>
  )
}
