// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { ModelPlayer } from "@/components/learn/model/model-player"
import { readScenes } from "@/components/shell/agent/read-scenes"
import { porovnanie } from "@/content/05-grafika/01-svg-vs-canvas.steps"

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ beginPath() {}, arc() {}, fill() {} } as never)
})
afterEach(cleanup)

describe("dva kódy vedľa seba", () => {
  it("krok zvýrazní riadky v oboch paneloch", () => {
    render(<ModelPlayer id="a" title="Kruh" scenario={porovnanie} />)
    for (const [label, count] of [["SVG", 4], ["Canvas", 13]] as const) {
      const panel = screen.getByRole("region", { name: `Kód ${label}: Kruh` })
      expect(within(panel).getByRole("tab", { name: label })).toBeTruthy()
      expect(panel.querySelectorAll('[data-focus]')).toHaveLength(count)
    }
  })

  it("nástroj pre asistentov dostane oba kódy a celé vysvetlenie", () => {
    render(<ModelPlayer id="a" title="Kruh" scenario={porovnanie} />)
    const [scene] = readScenes(document)
    expect(scene.code).toContain('<circle cx="100"')
    expect(scene.code).toContain("draw(100);")
    expect(scene.explanation).toContain("Kedy čo použiť:")
  })
})
