import { AxisFacts } from "@/components/learn/axis/axis-facts"
import { SpecificityBoard } from "@/components/learn/specificity/specificity-board"
import {
  axisFixtures,
  boxModelFixtures,
  controlsFixture,
  lensHtml,
  selectorLensFixtures,
  specificityFixtures,
} from "@/tests/fixtures/visualizers"

import { CatalogSection, CatalogState } from "./catalog-section"
import {
  BoxModelDemo,
  PropertyControlsDemo,
  SelectorLensDemo,
} from "./overlay-demos"

/** Sekcia katalógu: BoxOverlay (panel `BoxModel`). */
export function BoxOverlaySection() {
  return (
    <CatalogSection
      id="box-overlay"
      name="BoxOverlay"
      purpose="Ukáže margin, border, padding a obsah prvku s nameranými číslami. Vrstvy nad náhľadom sa ukazujú iba v scéne."
      source="components/learn/box/"
    >
      {boxModelFixtures.map((f) => (
        <CatalogState key={f.name} title={f.name} props={f.props}>
          <BoxModelDemo {...f.props} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: SelectorLens. */
export function SelectorLensSection() {
  return (
    <CatalogSection
      id="selector-lens"
      name="SelectorLens"
      purpose="Ukáže, ktoré prvky selektor vyberie a ktorá jeho časť vybrala ktorý prvok."
      source="components/learn/selector/"
    >
      {selectorLensFixtures.map((f) => (
        <CatalogState
          key={f.name}
          title={f.name}
          props={{ selector: f.props.selector, html: lensHtml }}
        >
          <SelectorLensDemo {...f.props} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: SpecificityBoard. */
export function SpecificityBoardSection() {
  return (
    <CatalogSection
      id="specificity-board"
      name="SpecificityBoard"
      purpose="Porovná pravidlá, ktoré nastavujú tú istú vlastnosť, a ukáže víťaza."
      source="components/learn/specificity/"
    >
      {specificityFixtures.map((f) => (
        <CatalogState key={f.name} title={f.name} props={f.props}>
          <SpecificityBoard {...f.props} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: AxisOverlay (panel `AxisFacts`). */
export function AxisOverlaySection() {
  return (
    <CatalogSection
      id="axis-overlay"
      name="AxisOverlay"
      purpose="Ukáže osi flexboxu, poradie a voľné miesto, resp. stopy a oblasti gridu. Šípky a čiary nad náhľadom sa ukazujú iba v scéne."
      source="components/learn/axis/"
    >
      {axisFixtures.map((f) => (
        <CatalogState key={f.name} title={f.name} props={f.props}>
          <AxisFacts {...f.props} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: PropertyControls. */
export function PropertyControlsSection() {
  return (
    <CatalogSection
      id="property-controls"
      name="PropertyControls"
      purpose="Posuvník, prepínač a zoznam naviazané na vlastnosti CSS; definuje ich súbor lekcie."
      source="components/learn/controls/property-controls.tsx"
    >
      <CatalogState title="Nenastavené hodnoty" props={controlsFixture}>
        <PropertyControlsDemo controls={controlsFixture} />
      </CatalogState>
    </CatalogSection>
  )
}
