import { TagAtlas } from "@/components/learn/atlas/tag-atlas"
import { HtmlBuilder } from "@/components/learn/builder/builder"
import { ElementTree } from "@/components/learn/element-tree"
import { HtmlScene } from "@/components/learn/html-scene/html-scene"
import {
  atlasFixture,
  builderChallengeFixture,
  elementTreeFixture,
  htmlSceneFixture,
} from "@/tests/fixtures/visualizers"

import { CatalogSection, CatalogState } from "./catalog-section"

/** Sekcie katalógu kapitoly HTML. */
export function HtmlSections() {
  return (
    <>
      <CatalogSection
        id="html-scene"
        name="HtmlScene"
        purpose="Kroky menia HTML; nákres, orientačné body a zmeny sa rátajú z kódu."
        source="components/learn/html-scene/html-scene.tsx"
      >
        <CatalogState
          title="div → nav"
          props={{ scenario: "htmlSceneFixture" }}
        >
          <HtmlScene
            id="katalog-html"
            title="Z div na nav"
            scenario={htmlSceneFixture}
          />
        </CatalogState>
      </CatalogSection>
      <CatalogSection
        id="html-builder"
        name="HtmlBuilder"
        purpose="Stavebnica s ťahaním, klávesnicou a kontrolou pravidiel vnárania."
        source="components/learn/builder/builder.tsx"
      >
        <CatalogState
          title="S výzvou"
          props={{ challenge: builderChallengeFixture }}
        >
          <HtmlBuilder challenge={builderChallengeFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection
        id="tag-atlas"
        name="TagAtlas"
        purpose="Filtrovateľné karty tagov s detailom."
        source="components/learn/atlas/tag-atlas.tsx"
      >
        <CatalogState title="Dva tagy" props={{ tags: atlasFixture }}>
          <TagAtlas tags={atlasFixture} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection
        id="element-tree"
        name="ElementTree"
        purpose="Strom prvkov z HTML textu."
        source="components/learn/element-tree.tsx"
      >
        <CatalogState title="Kostra" props={elementTreeFixture}>
          <ElementTree {...elementTreeFixture} />
        </CatalogState>
      </CatalogSection>
    </>
  )
}
