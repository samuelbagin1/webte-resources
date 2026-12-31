import { DomScene } from "@/components/learn/dom-scene/dom-scene"
import { EventObject } from "@/components/learn/event-path/event-object"
import { EventPath } from "@/components/learn/event-path/event-path"
import { LayerStack } from "@/components/learn/layer-stack/layer-stack"
import { OrderQuiz } from "@/components/learn/order-quiz/order-quiz"
import { rozhrania } from "@/tests/fixtures/scenarios/navigacia"
import { eventPathFixture, layerStackFixture, orderQuizFixture } from "@/tests/fixtures/visualizers/dom-interactions"

import { CatalogSection, CatalogState } from "./catalog-section"

/** Ukážky vrstiev rozhraní a udalostí z fixture. */
export function DomInteractionSections() {
  return <>
    <CatalogSection id="layer-stack" name="LayerStack" purpose="Prototypy a vlastníci členov vybraného uzla."
      source="components/learn/layer-stack/layer-stack.tsx">
      <CatalogState title="Prototypy tlačidla" props={layerStackFixture}>
        <LayerStack {...layerStackFixture} />
      </CatalogState>
      <CatalogState title="V scéne" props={{ scenario: "rozhrania" }}>
        <DomScene id="katalog-rozhrania" title="Rozhrania prvku a textu" scenario={rozhrania} />
      </CatalogState>
    </CatalogSection>
    <CatalogSection id="event-path" name="EventPath" purpose="Poradie volaní poslucháčov a počty registrácií."
      source="components/learn/event-path/event-path.tsx">
      <CatalogState title="Zachytávanie, cieľ, bublanie" props={eventPathFixture}>
        <EventPath {...eventPathFixture} />
      </CatalogState>
    </CatalogSection>
    <CatalogSection id="event-object" name="EventObject" purpose="Údaje poslednej udalosti: názov, cieľ, klávesa a poloha."
      source="components/learn/event-path/event-object.tsx">
      <CatalogState title="Objekt udalosti click" props={eventPathFixture.event}>
        {eventPathFixture.event && <EventObject event={eventPathFixture.event} />}
      </CatalogState>
    </CatalogSection>
    <CatalogSection id="order-quiz" name="OrderQuiz" purpose="Usporiadanie odpovedí klávesnicou alebo ťahaním."
      source="components/learn/order-quiz/order-quiz.tsx">
      <CatalogState title="Poradie fáz" props={orderQuizFixture}>
        <OrderQuiz {...orderQuizFixture} />
      </CatalogState>
    </CatalogSection>
  </>
}
