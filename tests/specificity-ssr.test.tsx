import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { SpecificityCalculator } from "@/components/learn/specificity/specificity-calculator"

describe("SpecificityCalculator na serveri", () => {
  it("bez DOM vykreslí to isté čo klient, nie chybu selektora", () => {
    const html = renderToString(<SpecificityCalculator />)
    expect(html).not.toContain("Neplatný selektor")
    expect(html).toContain("(1,2,3)")
  })
})
