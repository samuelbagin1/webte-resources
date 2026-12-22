// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { MemoryDiagram } from "@/components/learn/memory-diagram/memory-diagram"
import { ScopeDiagram } from "@/components/learn/scope-diagram/scope-diagram"
import { TraceScene } from "@/components/learn/trace/trace-scene"
import { TraceSnippets } from "@/components/learn/trace/trace-snippets"
import { memoryAfter, memoryBefore, scopeFixture, traceFixture } from "@/tests/fixtures/visualizers/trace"

vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => true }))

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})
afterEach(() => {
  cleanup()
  window.location.hash = ""
})

describe("MemoryDiagram", () => {
  it("zdieľanú kartu označí počtom odkazov a má textový prepis", () => {
    const { container } = render(<MemoryDiagram state={memoryAfter} previous={memoryBefore} />)
    const shared = container.querySelector('[data-card="2"]')!
    expect(shared.getAttribute("data-shared")).toBe("true")
    expect(within(shared as HTMLElement).getByText("2 odkazy")).toBeTruthy()
    expect(container.querySelectorAll('[data-arrow-to="2"]')).toHaveLength(2)
    expect(container.querySelector('[data-card="3"]')!.textContent).toContain("+ nový")
    expect(screen.getByText("Premenná kopia: odkaz na #3.")).toBeTruthy()
    expect(screen.getByText('objekt #2: mesto: "Nitra".')).toBeTruthy()
  })
})

describe("ScopeDiagram", () => {
  it("čísluje hľadanie zvnútra von a označí TDZ", () => {
    const { container } = render(<ScopeDiagram state={scopeFixture} previous={scopeFixture} />)
    expect(container.querySelector('[data-scope="2"] [data-visit="1"]')!.textContent).toContain("ide von")
    expect(container.querySelector('[data-scope="1"] [data-visit="2"]')!.textContent).toContain("tu je")
    expect(container.querySelector('[data-var="meno"]')!.getAttribute("data-found")).toBe("true")
    expect(container.querySelector('[data-var="neskor"]')!.textContent).toContain("TDZ")
  })
})

describe("TraceScene", () => {
  // Lenivé časti sa načítajú vopred: pri záťaži trvá ich prvý import dlhšie než čakanie `findByRole`.
  beforeAll(async () => {
    await Promise.all([
      import("@/components/learn/trace/trace-player"),
      import("@/components/learn/trace/snippet-tabs"),
    ])
  })

  it("do odpovede na predpoveď drží predošlý stav a skryje zmeny", async () => {
    render(<TraceScene id="t" title="Ukážka" scenario={traceFixture} />)
    fireEvent.click(await screen.findByRole("tab", { name: "Výsledok" }))
    fireEvent.click(screen.getByRole("button", { name: /^Krok 4:/ }))
    expect(screen.queryByRole("region", { name: "Čo sa zmenilo" })).toBeNull()
    expect(screen.getByRole("region", { name: "Konzola" }).textContent).toContain("Zatiaľ bez výpisu")
    fireEvent.click(screen.getByRole("button", { name: "Preskočiť" }))
    expect(screen.getByRole("region", { name: "Čo sa zmenilo" }).textContent).toContain('konzola: + "2" [Riadok 4]')
    expect(screen.getByRole("region", { name: "Konzola" }).textContent).toContain("[Riadok 4]")
  })

  it("záložka úryvku sa vyberie podľa hashu a krok tiež", async () => {
    window.location.hash = "#krok-a-druhy-3"
    const snippets = ["prvy", "druhy"].map((id) => ({ id, label: id, scenario: traceFixture }))
    render(<TraceSnippets id="a" title="Úryvky" snippets={snippets} />)
    expect((await screen.findByRole("tab", { name: "druhy" })).getAttribute("aria-selected")).toBe("true")
    expect(screen.getByRole("button", { name: /^Krok 3:/ }).getAttribute("aria-current")).toBe("step")
  })
})
