"use client"

import { useState } from "react"

import { ContentControls } from "@/components/learn/controls/content-controls"
import { Timeline } from "@/components/learn/timeline"
import {
  ViewportControls,
  type WidthChoice,
} from "@/components/learn/viewport-controls"
import { cssPlayground } from "@/lib/scenario/playground"

import { CatalogSection, CatalogState } from "./catalog-section"

const viewport = {
  min: 320,
  max: 900,
  presets: [{ label: "Mobil 360 px", width: 360 }],
}
const queries = ["@media (max-width: 599px)"]

const scenario = cssPlayground({
  html: `<ul><li>Jedna</li><li>Dva</li><li>Tri</li></ul><p hidden>Text navyše</p>`,
  base: "@layer base { body, ul { margin: 0; padding: 0; list-style: none; font: 14px/20px system-ui, sans-serif; } }",
  css: `ul { display: flex; gap: 8px; }`,
  tw: { ul: "flex gap-2" },
  switches: [{ label: "Text navyše", attrs: { p: { hidden: null } } }],
  counters: [{ label: "Položky", selector: "li", initial: 2 }],
})

const items = [
  { id: "a", year: "2015", label: "flexbox", note: "Jeden smer.", scenario },
  { id: "b", year: "2017", label: "grid", note: "Dva smery.", scenario },
]

/** Sekcie katalógu: šírka náhľadu, prepínače obsahu a časová os. */
export function LayoutSections() {
  const [width, setWidth] = useState<WidthChoice | null>(null)
  const [flags, setFlags] = useState<Record<string, number>>({})
  return (
    <>
      <CatalogSection
        id="viewport-controls"
        name="ViewportControls"
        purpose="Šírka náhľadu a stav podmienok @media."
        source="components/learn/viewport-controls.tsx"
      >
        <CatalogState title="Nastaviteľná šírka" props={{ viewport, queries }}>
          <ViewportControls
            viewport={viewport}
            width={width?.width ?? 700}
            fixed
            changed={!!width}
            onChange={setWidth}
            queries={queries}
          />
        </CatalogState>
      </CatalogSection>
      <CatalogSection
        id="content-controls"
        name="ContentControls"
        purpose="Prepínače obsahu a počet položiek."
        source="components/learn/controls/content-controls.tsx"
      >
        <CatalogState title="Počítadlo a prepínač" props={{ flags }}>
          <ContentControls
            switches={scenario.switches}
            counters={scenario.counters}
            flags={flags}
            onChange={(key, value) => setFlags({ ...flags, [key]: value })}
          />
        </CatalogState>
      </CatalogSection>
      <CatalogSection
        id="timeline"
        name="Timeline"
        purpose="Záložky s rokmi, každá s vlastným ihriskom."
        source="components/learn/timeline.tsx"
      >
        <CatalogState title="Dve éry" props={{ label: "Obdobie" }}>
          <Timeline label="Obdobie" items={items} />
        </CatalogState>
      </CatalogSection>
    </>
  )
}
