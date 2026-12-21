import {
  NetworkWire,
  type NetworkWireProps,
} from "@/components/learn/network/network-wire"
import { WaterfallView } from "@/components/learn/network/waterfall-view"
import {
  networkFixture,
  waterfallFixture,
} from "@/tests/fixtures/visualizers/network"

import { CatalogSection, CatalogState } from "./catalog-section"

const wire = {
  exchanges: networkFixture,
  packets: [
    { exchange: "data", part: "request" },
    { exchange: "missing", part: "response", detail: "Not Found" },
    { exchange: "data", part: "body", detail: "Časť 2 zo 4" },
  ],
} satisfies NetworkWireProps

/** Katalóg prenosu správ a časovej osi s príkladom JSON a HTTP 404. */
export function NetworkSections() {
  return (
    <>
      <CatalogSection
        id="network-wire"
        name="NetworkWire"
        purpose="Smer prenosu, metóda, cesta a stav správ HTTP."
        source="components/learn/network/network-wire.tsx"
      >
        <CatalogState title="Požiadavka, odpoveď a časť tela" props={wire}>
          <NetworkWire {...wire} />
        </CatalogState>
      </CatalogSection>
      <CatalogSection
        id="waterfall-view"
        name="WaterfallView"
        purpose="Čakanie a sťahovanie požiadaviek na spoločnej osi."
        source="components/learn/network/waterfall-view.tsx"
      >
        <CatalogState
          title="Rozpracované a dokončené sťahovanie"
          props={{ timings: waterfallFixture, end: 200 }}
        >
          <WaterfallView timings={waterfallFixture} end={200} />
        </CatalogState>
      </CatalogSection>
    </>
  )
}
