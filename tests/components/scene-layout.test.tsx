// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { SceneLayout } from "@/components/learn/scene-layout"

const mobile = vi.hoisted(() => ({ value: false }))
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => mobile.value }))

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as never

afterEach(cleanup)
const mount = () => render(<SceneLayout code={<p>kód</p>} result={<p>náhľad</p>} aside={<p>zmeny</p>} />)

describe("SceneLayout", () => {
  it("na šírke má kód nad výsledkom a zmeny vo vlastnej oblasti", () => {
    mobile.value = false
    mount()
    expect(screen.getByRole("separator", { name: "Zmeniť výšku panelov" }).getAttribute("aria-orientation")).toBe("horizontal")
    expect(within(screen.getByRole("region", { name: "Kód" })).getByText("kód")).toBeTruthy()
    expect(within(screen.getByRole("region", { name: "Výsledok" })).queryByText("zmeny")).toBeNull()
    expect(within(screen.getByRole("region", { name: "Zmeny a vysvetlenie" })).getByText("zmeny")).toBeTruthy()
  })

  it("na mobile sú záložky a obe ostávajú pripojené", () => {
    mobile.value = true
    mount()
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Kód", "Výsledok"])
    for (const text of ["kód", "náhľad", "zmeny"]) expect(screen.getByText(text)).toBeTruthy()
  })

  it.each([false, true])("nástroje majú vlastnú oblasť pred zmenami (mobil: %s)", (value) => {
    mobile.value = value
    render(<SceneLayout code={<p>kód</p>} result={<p>náhľad</p>} aside={<p>zmeny</p>} tools={<p>strom</p>} />)
    const tools = screen.getByText("strom").closest('[data-slot="scene-tools"]')!
    const aside = screen.getByText("zmeny").closest('[data-slot="scene-aside"]')!
    expect(tools.getAttribute("aria-label")).toBe("Nástroje ukážky")
    expect(tools.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
