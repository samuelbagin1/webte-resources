import { LinkStates } from "@/components/learn/link-states"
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
