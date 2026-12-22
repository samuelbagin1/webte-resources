// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { LeakDemo } from "@/components/learn/leak-demo/leak-demo"
import { HolderPath } from "@/components/learn/leak-demo/holder-path"
import { ReachDiagram } from "@/components/learn/reach-diagram/reach-diagram"
import { holderPath, reachBefore, reachMarked } from "@/tests/fixtures/visualizers/memory"

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(cleanup)

const frames = () => document.querySelectorAll("iframe[data-leak-frame]")
const run = () => fireEvent.click(screen.getByRole("button", { name: "Spusti 10×" }))

describe("ReachDiagram", () => {
  it("stav karty je text aj tvar, nedosiahnuteľná šípka je označená", () => {
    const { container } = render(<ReachDiagram state={reachMarked} previous={reachBefore} />)
    expect(container.querySelector('[data-card="2"]')!.textContent).toContain("✕ neoznačený")
    expect(container.querySelector('[data-card="1"]')!.textContent).toContain("✓ označený")
    expect(screen.getByText("#2 kosik, nedosiahnuteľný: ks: 1.")).toBeTruthy()
  })
})

describe("LeakDemo", () => {
  it("pred behom netvrdí zmenu", () => {
    render(<LeakDemo />)
    expect(screen.queryByRole("region", { name: "Čo sa zmenilo" })).toBeNull()
    expect(screen.getByText("Kód ešte nebežal.")).toBeTruthy()
    expect(frames()).toHaveLength(0)
  })

  it("počíta zadržané objekty a prepnutie variantu okno odstráni", () => {
    render(<LeakDemo />)
    run()
    expect(screen.getByRole("status").textContent).toContain("Volania: 10 z 100")
    expect(screen.getByRole("meter", { name: "Zadržané objekty" }).getAttribute("aria-valuenow")).toBe("10")
    expect(frames()).toHaveLength(1)
    fireEvent.click(screen.getByRole("button", { name: "Oprava" }))
    expect(frames()).toHaveLength(0)
    run()
    expect(screen.getByRole("meter", { name: "Zadržané objekty" }).getAttribute("aria-valuenow")).toBe("0")
    expect(screen.getByText("zrušené cez abort()")).toBeTruthy()
  })

  it("limit vypne tlačidlo a odpojenie komponentu okno odstráni", () => {
    const view = render(<LeakDemo />)
    for (let i = 0; i < 10; i++) run()
    expect((screen.getByRole("button", { name: "Spusti 10×" }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole("button", { name: "Vynulovať" }))
    expect(frames()).toHaveLength(0)
    run()
    view.unmount()
    expect(frames()).toHaveLength(0)
  })
})

describe("HolderPath", () => {
  it("vymenuje cestu od window", () => {
    const { container } = render(<HolderPath path={holderPath} />)
    expect([...container.querySelectorAll("li > span")].map((n) => n.textContent)).toEqual(["window", "obsluha()", "pole"])
  })
})
