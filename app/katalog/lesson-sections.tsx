import { FontUnits } from "@/components/learn/font-units"
import { FlexContainer } from "@/components/learn/flex/container-card"
import { FlexItems } from "@/components/learn/flex/item-cards"
import { FloatCard } from "@/components/learn/float-card"
import { LinkStates } from "@/components/learn/link-states"
import { LinkStatesTable } from "@/components/learn/link-states-table"
import { PositionCards } from "@/components/learn/position-cards"
import { SpecificityCalculator } from "@/components/learn/specificity/specificity-calculator"
import { WhichWins } from "@/components/learn/specificity/which-wins"
import { FileTabs } from "@/components/learn/file-tabs"
import { GeneratedCss } from "@/components/learn/generated-css"
import { SelectorGolf } from "@/components/learn/golf/selector-golf"
import { RuleAnatomy } from "@/components/learn/rule-anatomy"
import {
  anatomyFixture,
  fileTabsFixture,
  generatedCssFixture,
  golfFixture,
} from "@/tests/fixtures/visualizers"

import { CatalogSection, CatalogState } from "./catalog-section"

/** Sekcia katalógu: RuleAnatomy. */
export function RuleAnatomySection() {
  return (
    <CatalogSection
      id="rule-anatomy"
      name="RuleAnatomy"
      purpose="Zvýrazní a pomenuje časti CSS pravidla."
      source="components/learn/rule-anatomy.tsx"
    >
      <CatalogState title="Pravidlo s dvoma deklaráciami" props={anatomyFixture}>
        <RuleAnatomy {...anatomyFixture} />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: FileTabs. */
export function FileTabsSection() {
  return (
    <CatalogSection
      id="file-tabs"
      name="FileTabs"
      purpose="Záložky so súbormi, ktoré prehliadač stiahne."
      source="components/learn/file-tabs.tsx"
    >
      <CatalogState title="Dve záložky" props={fileTabsFixture}>
        <FileTabs {...fileTabsFixture} />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: GeneratedCss. */
export function GeneratedCssSection() {
  return (
    <CatalogSection
      id="generated-css"
      name="GeneratedCss"
      purpose="Ukáže CSS, ktoré Tailwind vytvoril pre triedy."
      source="components/learn/generated-css.tsx"
    >
      <CatalogState title="Dve triedy" props={generatedCssFixture}>
        <GeneratedCss {...generatedCssFixture} />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: SelectorGolf. */
export function SelectorGolfSection() {
  return (
    <CatalogSection
      id="selector-golf"
      name="SelectorGolf"
      purpose="Výzvy na napísanie selektora so zhodami v strome prvkov."
      source="components/learn/golf/selector-golf.tsx"
    >
      <CatalogState title="Dve výzvy" props={golfFixture}>
        <SelectorGolf {...golfFixture} />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: SpecificityCalculator. */
export function SpecificityCalculatorSection() {
  return (
    <CatalogSection
      id="specificity-calculator"
      name="SpecificityCalculator"
      purpose="Rozloží napísaný selektor na časti a spočíta špecificitu."
      source="components/learn/specificity/specificity-calculator.tsx"
    >
      <CatalogState title="Predvyplnený selektor" props={{}}>
        <SpecificityCalculator />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: WhichWins. */
export function WhichWinsSection() {
  const props = { rounds: [{ a: "#menu", b: ".a.b.c" }] }
  return (
    <CatalogSection
      id="which-wins"
      name="WhichWins"
      purpose="Hra: ktoré z dvoch pravidiel vyhrá."
      source="components/learn/specificity/which-wins.tsx"
    >
      <CatalogState title="Jedno kolo" props={props}>
        <WhichWins {...props} />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: LinkStates. */
export function LinkStatesSection() {
  return (
    <CatalogSection
      id="link-states"
      name="LinkStates"
      purpose="Stavy odkazu a vplyv poradia pravidiel."
      source="components/learn/link-states.tsx"
    >
      <CatalogState title="Poradie L-V-F-H-A" props={{}}>
        <LinkStates />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: LinkStatesTable. */
export function LinkStatesTableSection() {
  return (
    <CatalogSection
      id="link-states-table"
      name="LinkStatesTable"
      purpose="Stavy odkazu v tabuľke: kód, živý odkaz a vysvetlenie."
      source="components/learn/link-states-table.tsx"
    >
      <CatalogState title="Všetky stavy" props={{}}>
        <LinkStatesTable />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: FontUnits. */
export function FontUnitsSection() {
  return (
    <CatalogSection
      id="font-units"
      name="FontUnits"
      purpose="Veľkosť písma v px, rem, em a v Tailwinde."
      source="components/learn/font-units.tsx"
    >
      <CatalogState title="Predvolená veľkosť" props={{}}>
        <FontUnits />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: PositionCards. */
export function PositionCardsSection() {
  return (
    <CatalogSection
      id="position-cards"
      name="PositionCards"
      purpose="Hodnoty vlastnosti position: karty so živou ukážkou a posuvníkmi."
      source="components/learn/position-cards.tsx"
    >
      <CatalogState title="Všetky hodnoty" props={{}}>
        <PositionCards />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: FloatCard. */
export function FloatCardSection() {
  return (
    <CatalogSection
      id="float-card"
      name="FloatCard"
      purpose="Vlastnosť float: text obteká obrázok, clear obtekanie ukončí."
      source="components/learn/float-card.tsx"
    >
      <CatalogState title="Obrázok vľavo" props={{}}>
        <FloatCard />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: FlexContainer. */
export function FlexContainerSection() {
  return (
    <CatalogSection
      id="flex-container"
      name="FlexContainer"
      purpose="Flex kontajner: smer, zarovnanie po oboch osiach a medzera."
      source="components/learn/flex/container-card.tsx"
    >
      <CatalogState title="Predvolené hodnoty" props={{}}>
        <FlexContainer />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: FlexItems. */
export function FlexItemsSection() {
  return (
    <CatalogSection
      id="flex-items"
      name="FlexItems"
      purpose="Flex položky: zalomenie a zmenšenie, delenie voľného miesta, automatický okraj."
      source="components/learn/flex/item-cards.tsx"
    >
      <CatalogState title="Tri karty" props={{}}>
        <FlexItems />
      </CatalogState>
    </CatalogSection>
  )
}
