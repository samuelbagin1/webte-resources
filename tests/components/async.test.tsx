// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { ChainPipeline } from "@/components/learn/chain/chain-pipeline"
import { FpsMeter } from "@/components/learn/fps-meter/fps-meter"
import { LaneBoard } from "@/components/learn/lane-board/lane-board"
import { LinkedCode } from "@/components/learn/linked-code/linked-code"
import { PromiseCard } from "@/components/learn/promise-card/promise-card"
import { linkedCode } from "@/lib/scenario/linked-code"
import { chainFixture, frameSamples, lanesAfter, lanesBefore, lanesLog } from "@/tests/fixtures/visualizers/async"

beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})
afterEach(cleanup)

const tick = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)))

describe("LaneBoard", () => {
  it("označí presunutú kartu, fázu a nový výpis", () => {
    const { container } = render(<LaneBoard state={lanesAfter} previous={lanesBefore} log={lanesLog} added={1} />)
    const moved = container.querySelector('[data-lane="stack"] [data-flip="cb-c"]')!
    expect(moved.getAttribute("data-mark")).toBe("→")
    expect(container.querySelector('[data-lane="task"] [data-flip="cb-b"]')!.getAttribute("data-mark")).toBe("")
    expect(container.querySelector("[data-phase]")!.textContent).toContain("▶ všetky microtasky")
    expect(screen.getByText("Microtask Queue: prázdne.")).toBeTruthy()
    expect(screen.getByRole("list", { name: "Výpisy v konzole" }).textContent).toContain("+ C (riadok 6)")
  })
})

describe("ChainPipeline", () => {
  it("odlíši chybu a preskočenie textom", () => {
    const { container } = render(<ChainPipeline state={chainFixture} previous={chainFixture} />)
    expect(container.querySelector('[data-link="b"] [data-token="error"]')!.textContent).toContain("chyba")
    expect(container.querySelector('[data-link="c"]')!.textContent).toContain("preskočený")
    expect(screen.getByText(".then(a * 10): vykonaný, dostal 2, vrátil 20.")).toBeTruthy()
  })
})

describe("FpsMeter", () => {
  it("ukáže poslednú hodnotu a okná bez snímok", () => {
    const { container } = render(<FpsMeter samples={frameSamples} longest={512} />)
    expect(container.textContent).toContain("najdlhší rozostup snímok: 512 ms")
    expect(screen.getByRole("meter", { name: "Snímky za sekundu" }).getAttribute("aria-valuenow")).toBe("60")
  })
})

describe("PromiseCard", () => {
  it("skutočný Promise sa vyrovná raz, druhé volanie nič nezmení", async () => {
    render(<PromiseCard />)
    expect(screen.queryByRole("region", { name: "Čo sa zmenilo" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: 'resolve("Anna")' }))
    await tick()
    const log = () => screen.getByRole("region", { name: "Čo sa zmenilo" }).textContent
    expect(log()).toContain("stav: pending → fulfilled")
    expect(log()).toContain('konzola: + "then Anna"')
    fireEvent.click(screen.getByRole("button", { name: 'reject(new Error("chyba"))' }))
    await tick()
    expect(log()).toContain("stav: fulfilled → fulfilled (nezmenené)")
    expect(log()).toContain("nové výpisy: žiadne")
    fireEvent.click(screen.getByRole("button", { name: "Nový Promise" }))
    await tick()
    expect(screen.queryByRole("region", { name: "Čo sa zmenilo" })).toBeNull()
  })
})

describe("LinkedCode", () => {
  it("tlačidlo zvýrazní prepojené riadky v oboch zápisoch", () => {
    const data = linkedCode({
      left: { label: "L", code: "a()\nb()" },
      right: { label: "P", code: "c()\nd()" },
      links: [
        { id: "a", label: "prvý", left: [1], right: [1], note: "Prvý." },
        { id: "b", label: "druhý", left: [2], right: [1, 2], note: "Druhý." },
      ],
    })
    const { container } = render(<LinkedCode data={data} />)
    fireEvent.click(screen.getByRole("button", { name: "druhý" }))
    expect(container.querySelectorAll('[data-linked="true"]')).toHaveLength(3)
    expect(screen.getByText("Druhý.")).toBeTruthy()
  })

  it("odmietne riadok mimo kódu", () => {
    const side = { label: "x", code: "a()" }
    expect(() => linkedCode({ left: side, right: side, links: [{ id: "a", label: "a", left: [2], right: [1], note: "n" }] })).toThrow("[scenár]")
  })
})
