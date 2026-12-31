import { expect, test } from "./test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const SECTIONS = [
  "ChangeLog",
  "NthRuler",
  "BoxOverlay",
  "SelectorLens",
  "SpecificityBoard",
  "AxisOverlay",
  "PropertyControls",
  "Explain",
  "Predict",
  "Quiz",
  "CodePanel",
  "RuleAnatomy",
  "FileTabs",
  "GeneratedCss",
  "SelectorGolf",
  "SpecificityCalculator",
  "WhichWins",
  "LinkStates",
  "LinkStatesTable",
  "FontUnits",
  "PositionCards",
  "FloatCard",
  "FlexContainer",
  "FlexItems",
  "AutoFitCard",
  "MediaCard",
  "HtmlScene",
  "HtmlBuilder",
  "TagAtlas",
  "ElementTree",
  "NetworkWire",
  "WaterfallView",
  "NetworkScene",
  "DomScene",
  "DomOverview",
  "DomWalk",
  "DomTree",
  "DomResults",
  "PipelineView",
  "HideCard",
  "ThreeTreesView",
  "ReaderPreview",
  "TraceScene",
  "TraceScene: dosiahnuteľnosť",
  "MemoryDiagram",
  "ScopeDiagram",
  "LaneBoard",
  "CallbackModel",
  "CallbackFlow",
  "ChainPipeline",
  "PromiseCard",
  "PromiseCombinators",
  "LinkedCode",
  "FpsMeter",
  "FreezeDemo",
  "RuntimeMap",
  "CanvasScene",
  "CanvasStage",
  "CanvasPlayground",
  "SvgCanvasStage",
  "PointsBenchmark",
]

test.describe("katalóg vizualizérov", () => {
  test("načíta sa bez chýb a bez porušení axe", async ({ page }) => {
    const errors = trackErrors(page)
    const response = await page.goto("/katalog/")
    expect(response?.status()).toBe(200)
    await expect(page.locator("h1")).toHaveText("Katalóg vizualizérov")
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("každý vizualizér má sekciu so stavmi a props", async ({ page }) => {
    await page.goto("/katalog/")
    for (const name of SECTIONS) {
      const section = page.getByRole("region", { name, exact: true })
      await expect(section).toBeVisible()
      await expect(section.locator("details").first()).toBeAttached()
    }
  })

  test("nie je indexovaný", async ({ page }) => {
    await page.goto("/katalog/")
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/
    )
  })
})
