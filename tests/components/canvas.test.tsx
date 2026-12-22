// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { CanvasPlayground } from "@/components/learn/canvas-scene/canvas-playground"
import { CanvasStage } from "@/components/learn/canvas-stage/canvas-stage"

import { canvasFixture, playgroundFixture, unpaintedCode } from "../fixtures/visualizers/canvas"

const size = { width: 300, height: 200 }

beforeEach(() => {
  // jsdom nemá 2D kontext; pixely overuje Playwright.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("CanvasStage", () => {
  it("ukáže nenakreslenú cestu, pero, uhlomer a popis plátna", () => {
    const { container } = render(<CanvasStage code={unpaintedCode} size={size} label="Scéna" />)
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Scéna. Plátno 300 × 200. Nič nie je nakreslené. Nenakreslená cesta: 1 úsečka, 1 oblúk. Pero: (90, 100)."
    )
    expect(container.querySelectorAll("[data-unpainted]")).toHaveLength(2)
    expect(container.querySelector("[data-pen]")?.getAttribute("data-pen")).toBe("(90, 100)")
    expect(container.querySelector("[data-protractor]")?.textContent).toContain("začiatok 0")
    expect(container.querySelector("[data-protractor]")?.textContent).toContain("koniec π")
  })

  it("úchyt sa posúva šípkami, so Shift po 1, a drží sa v plátne", () => {
    const onMove = vi.fn()
    render(
      <CanvasStage
        code={unpaintedCode}
        size={size}
        label="Scéna"
        handles={[{ key: "p", label: "Bod", mark: "P0", x: 298, y: 50, onMove }]}
      />
    )
    const handle = screen.getByRole("slider", { name: "Bod: šípky menia x a y" })
    expect(handle.getAttribute("aria-valuetext")).toBe("x 298, y 50")
    fireEvent.keyDown(handle, { key: "ArrowRight" })
    expect(onMove).toHaveBeenLastCalledWith(300, 50)
    fireEvent.keyDown(handle, { key: "ArrowUp", shiftKey: true })
    expect(onMove).toHaveBeenLastCalledWith(298, 49)
  })
})

describe("CanvasPlayground", () => {
  it("má kód s aktuálnymi hodnotami a posuvník", () => {
    const { container } = render(<CanvasPlayground title="Skúška" scenario={playgroundFixture} />)
    expect(container.textContent).toContain("ctx.fillRect(40, 60, 80, 80);")
    expect(screen.getByRole("slider", { name: "x" })).toBeTruthy()
    expect(canvasFixture.steps).toHaveLength(2)
  })
})
