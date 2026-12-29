// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { CallbackFlow } from "@/components/learn/callbacks/callback-flow"
import { CallbackModel } from "@/components/learn/callbacks/callback-model"
import { ChainPipeline } from "@/components/learn/chain/chain-pipeline"
import { FpsMeter } from "@/components/learn/fps-meter/fps-meter"
import { LaneBoard } from "@/components/learn/lane-board/lane-board"
import { LinkedCode } from "@/components/learn/linked-code/linked-code"
import { PromiseCard } from "@/components/learn/promise-card/promise-card"
import { linkedCode } from "@/lib/scenario/linked-code"
import { callsAfter, callsBefore, chainFixture, frameSamples, lanesAfter, lanesBefore, lanesLog } from "@/tests/fixtures/visualizers/async"

beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})
afterEach(cleanup)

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

describe("vnorené callbacky", () => {
  it("model ukáže hodnoty prebehnutého callbacku a ? pri čakajúcom", () => {
    const { container } = render(<CallbackModel state={callsAfter} previous={callsBefore} />)
    const value = (name: string) => container.querySelector(`[data-variable="${name}"] dd`)!.textContent
    expect([value("e1"), value("meno"), value("obj")]).toEqual(["null", '"Anna"', "?"])
    expect(container.querySelector('[data-level="1"] [data-level="2"]')).toBeTruthy()
  })

  it("diagram zvýrazní iba uzly zmenené v kroku", () => {
    const { container } = render(<CallbackFlow state={callsAfter} previous={callsBefore} />)
    const active = [...container.querySelectorAll('[data-active="true"]')].map((n) => n.getAttribute("data-node"))
    expect(active).toEqual(["callback-1", "call-2", "body-2"])
    expect(container.querySelector('[data-node="last"]')!.getAttribute("data-reached")).toBe("false")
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
  const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }))
  const lines = () => [...screen.getByRole("log").querySelectorAll("p")].map((p) => p.textContent)

  it("krokovanie ukáže výpisy v diagrame aj v konzole a farbu až na konci", () => {
    const { container } = render(<PromiseCard />)
    const node = (name: string) => container.querySelector(`[data-node="${name}"]`)!
    press("Chyba")
    for (let i = 0; i < 4; i++) press("Ďalší krok")
    expect(node(".catch").textContent).toContain("konzola: chyba")
    expect(node(".then").textContent).toContain("preskočený")
    expect(container.querySelectorAll('[data-mark="done"]')).toHaveLength(0)
    press("Ďalší krok")
    expect(node(".finally").textContent).toContain("konzola: koniec")
    expect(container.querySelectorAll('[data-mark="done"]')).toHaveLength(5)
    expect(lines()).toEqual(["chyba", "koniec"])
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Ďalší krok" }).disabled).toBe(true)
    press("Úspech")
    expect(screen.getByRole("status").textContent).toBe("Ešte nespustené")
  })

  it("prehrávanie dôjde na koniec a dá sa pozastaviť", () => {
    vi.useFakeTimers()
    render(<PromiseCard />)
    const status = () => screen.getByRole("status").textContent
    press("Spusti")
    act(() => vi.advanceTimersByTime(1000))
    expect(status()).toBe("krok 2/5 · Čakanie")
    press("Pauza")
    act(() => vi.advanceTimersByTime(5000))
    expect(status()).toBe("krok 2/5 · Čakanie")
    press("Spusti")
    for (let i = 0; i < 3; i++) act(() => vi.advanceTimersByTime(2000))
    expect(status()).toBe("krok 5/5 · Hotovo")
    expect(lines()).toEqual(["Anna", "koniec"])
    vi.useRealTimers()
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
