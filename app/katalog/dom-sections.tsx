import { DomResults } from "@/components/learn/dom-scene/dom-results"
import { DomScene } from "@/components/learn/dom-scene/dom-scene"
import { DomTree } from "@/components/learn/dom-tree/dom-tree"
import { domSceneFixture, domTreeFixture } from "@/tests/fixtures/visualizers/dom"

import { CatalogSection, CatalogState } from "./catalog-section"
import { DomInteractionSections } from "./dom-interaction-sections"

/** Sekcie katalógu kapitoly Prehliadač a DOM. */
export function DomSections() {
  const treeProps = { snapshot: domTreeFixture, current: "p", changed: ["hr"], matches: ["p"] }
  return (
    <>
      <CatalogSection id="dom-tree" name="DomTree"
        purpose="Strom a graf skutočných uzlov vrátane uzlov mimo dokumentu."
        source="components/learn/dom-tree/dom-tree.tsx">
        <CatalogState title="Biele znaky, komentár a odpojený uzol" props={treeProps}>
          <DomTree {...treeProps} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="dom-results" name="DomResults"
        purpose="Hodnoty, odkazy na uzly, konzola a výnimka kroku."
        source="components/learn/dom-scene/dom-results.tsx">
        <CatalogState title="Odkaz na odpojený prvok a výpis" props={{ snapshot: domTreeFixture }}>
          <DomResults snapshot={domTreeFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="dom-scene" name="DomScene"
        purpose="Kumulatívne prehráva JavaScript v izolovanom dokumente a pri zapnutej mini konzole vykonáva povolené príkazy."
        source="components/learn/dom-scene/dom-scene.tsx">
        <CatalogState title="Vytvorenie a pripojenie prvku" props={{ scenario: "domSceneFixture" }}>
          <DomScene id="katalog-dom" title="Prvok mimo stromu" scenario={domSceneFixture} />
        </CatalogState>
      </CatalogSection>
      <DomInteractionSections />
    </>
  )
}
