import { AutoFitCard } from "@/components/learn/grid/auto-fit-card"
import { MediaCard } from "@/components/learn/grid/media-card"

import { CatalogSection, CatalogState } from "./catalog-section"

/** Sekcia katalógu: AutoFitCard. */
export function AutoFitCardSection() {
  return (
    <CatalogSection
      id="auto-fit-card"
      name="AutoFitCard"
      purpose="Mriežka s pevným počtom stĺpcov a s auto-fit pri rovnakej šírke."
      source="components/learn/grid/auto-fit-card.tsx"
    >
      <CatalogState title="Predvolené hodnoty" props={{}}>
        <AutoFitCard />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: MediaCard. */
export function MediaCardSection() {
  return (
    <CatalogSection
      id="media-card"
      name="MediaCard"
      purpose="Stránka v okne s nastaviteľnou šírkou a zvýraznené podmienky @media, ktoré platia."
      source="components/learn/grid/media-card.tsx"
    >
      <CatalogState title="Predvolené hodnoty" props={{}}>
        <MediaCard />
      </CatalogState>
    </CatalogSection>
  )
}
