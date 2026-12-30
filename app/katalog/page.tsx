import { ContentStart } from "@/components/shell/lesson-header"
import type { Metadata } from "next"

import {
  ChangeLogSection,
  CodePanelSection,
  ExplainSection,
  NthRulerSection,
  PredictSection,
  QuizSection,
} from "./sections"
import {
  AxisOverlaySection,
  BoxOverlaySection,
  PropertyControlsSection,
  SelectorLensSection,
  SpecificityBoardSection,
} from "./css-sections"
import { RenderingSections } from "./rendering-sections"
import { NetworkSections } from "./network-sections"
import { HtmlSections } from "./html-sections"
import { DomSections } from "./dom-sections"
import { TraceSections } from "./trace-sections"
import { AsyncSections } from "./async-sections"
import { MemorySections } from "./memory-sections"
import { RequestSections } from "./request-sections"
import { CanvasSections } from "./canvas-sections"
import { LayoutSections } from "./layout-demos"
import { AutoFitCardSection, MediaCardSection } from "./grid-sections"
import {
  FileTabsSection,
  GeneratedCssSection,
  RuleAnatomySection,
  SelectorGolfSection,
  SpecificityCalculatorSection,
  WhichWinsSection,
  LinkStatesSection,
  LinkStatesTableSection,
  FontUnitsSection,
  PositionCardsSection,
  FloatCardSection,
  FlexContainerSection,
  FlexItemsSection,
} from "./lesson-sections"

export const metadata: Metadata = {
  title: "Katalóg vizualizérov",
  description: "Živý katalóg vizualizérov s ukážkami stavov a props.",
  robots: { index: false },
}

/** Živý katalóg vizualizérov (dokumentácia pre vývojárov, mimo navigácie). */
export default function KatalogPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8 p-4 md:p-8">
      <ContentStart />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Katalóg vizualizérov</h1>
        <p className="text-sm text-muted-foreground">
          Vizualizéry dostanú stav v props a vrátia obraz. Tu je každý v
          stavoch z <code className="font-mono">tests/fixtures/visualizers/</code>.
          Podrobnosti sú v <code className="font-mono">docs/vizualizery.md</code>.
        </p>
      </header>
      <ChangeLogSection />
      <NthRulerSection />
      <BoxOverlaySection />
      <SelectorLensSection />
      <SpecificityBoardSection />
      <AxisOverlaySection />
      <PropertyControlsSection />
      <LayoutSections />
      <ExplainSection />
      <PredictSection />
      <QuizSection />
      <CodePanelSection />
      <RuleAnatomySection />
      <FileTabsSection />
      <GeneratedCssSection />
      <SelectorGolfSection />
      <SpecificityCalculatorSection />
      <WhichWinsSection />
      <LinkStatesSection />
      <LinkStatesTableSection />
      <FontUnitsSection />
      <PositionCardsSection />
      <FloatCardSection />
      <FlexContainerSection />
      <FlexItemsSection />
      <AutoFitCardSection />
      <MediaCardSection />
      <HtmlSections />
      <NetworkSections />
      <DomSections />
      <RenderingSections />
      <TraceSections />
      <MemorySections />
      <AsyncSections />
      <RequestSections />
      <CanvasSections />
    </div>
  )
}
