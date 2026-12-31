import { DomResults } from "@/components/learn/dom-scene/dom-results"
import { DomOverview } from "@/components/learn/dom-overview/dom-overview"
import { DomScene } from "@/components/learn/dom-scene/dom-scene"
import { DomWalk } from "@/components/learn/dom-walk/dom-walk"
import { DomTree } from "@/components/learn/dom-tree/dom-tree"
import { xss } from "@/tests/fixtures/scenarios/inertny-vstup"
import { navigator, whitespace } from "@/tests/fixtures/scenarios/navigacia"
import { parser } from "@/tests/fixtures/scenarios/parser"
import { domSceneFixture, domTreeFixture } from "@/tests/fixtures/visualizers/dom"
import { domOverviewFixture } from "@/tests/fixtures/visualizers/dom-overview"

import { CatalogSection, CatalogState } from "./catalog-section"
import { DomInteractionSections } from "./dom-interaction-sections"

/** Sekcie katalógu kapitoly Prehliadač a DOM. */
export function DomSections() {
  const treeProps = { snapshot: domTreeFixture, current: "p", changed: ["hr"], matches: ["p"] }
  return (
    <>
      <CatalogSection id="dom-overview" name="DomOverview"
        purpose="Zdroj HTML a graf uzlov, ktoré z neho vzniknú, spolu s objektmi prehliadača."
        source="components/learn/dom-overview/dom-overview.tsx">
        <CatalogState title="Prvky, texty a komentár" props={{ data: "domOverviewFixture" }}>
          <DomOverview data={domOverviewFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection id="dom-walk" name="DomWalk"
        purpose="Pohyb po strome navigačnými vlastnosťami, aj cez text z odsadenia."
        source="components/learn/dom-walk/dom-walk.tsx">
        <CatalogState title="Predvolené hodnoty" props={{}}>
          <DomWalk />
        </CatalogState>
      </CatalogSection>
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
        <CatalogState title="Parser po tokenoch" props={{ scenario: "parser" }}>
          <DomScene id="katalog-parser" title="Parser krok po kroku" scenario={parser} />
        </CatalogState>
        <CatalogState title="Navigátor s cieľom" props={{ scenario: "navigator" }}>
          <DomScene id="katalog-navigator" title="Navigácia po uzloch" scenario={navigator} />
        </CatalogState>
        <CatalogState title="Prepínač odsadeného HTML" props={{ scenario: "whitespace" }}>
          <DomScene id="katalog-odsadenie" title="Biele znaky" scenario={whitespace} />
        </CatalogState>
        <CatalogState title="Vstup v inertnej šablóne" props={{ scenario: "xss" }}>
          <DomScene id="katalog-vstup" title="Inertné HTML a textContent" scenario={xss} />
        </CatalogState>
      </CatalogSection>
      <DomInteractionSections />
    </>
  )
}
