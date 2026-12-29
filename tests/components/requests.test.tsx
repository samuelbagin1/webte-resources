// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { BlockingTimelines } from "@/components/learn/request/blocking-timelines"
import { FetchStage } from "@/components/learn/request/fetch-stage"
import { JsonXml } from "@/components/learn/request/json-xml"
import { StorageInspector } from "@/components/learn/storage/storage-inspector"
import { StorageScene } from "@/components/learn/storage/storage-scene"
import { TabsDemo } from "@/components/learn/storage/tabs-demo"
import {
  blockingFixture,
  fetchFixtures,
  jsonFixture,
  storageAfter,
  storageBefore,
  xmlFixture,
} from "@/tests/fixtures/visualizers/requests"

import { uloziska } from "../../content/04-javascript/06-uloziska.steps"

const [local, , cookie] = uloziska.map((u) => u.scenario)

vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => true }))

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => {
  cleanup()
  window.location.hash = ""
  vi.restoreAllMocks()
})

describe("vizualizéry požiadaviek", () => {
  it("404 ukáže ok false textom a chybu", () => {
    render(<FetchStage state={fetchFixtures[1].state} />)
    const card = screen.getByRole("region", { name: "Odpoveď fetch" })
    expect(card.textContent).toContain("404 Not Found")
    expect(card.textContent).toContain("false")
    expect(screen.getByText(/Error: HTTP 404/)).toBeTruthy()
  })

  it("Promise z res.json() je pending, kým sa telo číta, a chyba nie je v stránke", () => {
    const [headers, missing] = fetchFixtures.map((f) => f.state)
    const card = () => screen.getByRole("region", { name: "Dáta z res.json()" }).textContent
    const { rerender } = render(<FetchStage state={headers} />)
    expect(card()).toContain("nezavolané")
    rerender(<FetchStage state={{ ...headers, body: "reading", partial: '{ "polo' }} />)
    expect(card()).toContain("pending")
    expect(card()).toContain('{ "polo…')
    rerender(<FetchStage state={missing} />)
    expect(card()).toContain("throw Error: HTTP 404")
    expect(screen.getByRole("region", { name: "Stránka" }).textContent).not.toContain("404")
  })

  it("synchrónny klik čaká", () => {
    render(<BlockingTimelines state={blockingFixture} />)
    expect(screen.getByText("Klik v čase 200 ms čaká, obsluha sa nespustila.")).toBeTruthy()
  })

  it("porovnanie počíta bajty a zvýrazní vybraný kľúč", () => {
    const { container } = render(<JsonXml json={jsonFixture} xml={xmlFixture} />)
    const bytes = [...container.querySelectorAll("[data-bytes]")].map((n) => n.textContent)
    expect(bytes).toEqual([jsonFixture, xmlFixture].map((t) => `${new TextEncoder().encode(t).length} B`))
    fireEvent.click(screen.getByRole("button", { name: "polozky" }))
    expect(container.querySelectorAll('[data-linked="true"]').length).toBe(3)
  })
})

describe("StorageInspector", () => {
  it("označí pridané a odstránené záznamy aj textom", () => {
    const { container } = render(<StorageInspector snapshot={storageAfter} previous={storageBefore} />)
    expect(container.querySelector('[data-key="webte-demo:tema"]')!.textContent).toContain("odstránený")
    expect(container.querySelector('[data-key="webte-demo:krok"]')!.textContent).toContain("nový")
  })
})

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)))

describe("úložisko v prehliadači", () => {
  it("cookie pri zápise neblikne ako odstránená", async () => {
    window.location.hash = "#krok-u-6"
    const { container } = render(<StorageScene id="u" title="Úložisko" scenario={cookie} />)
    await settle()
    const removed: string[] = []
    const watch = new MutationObserver(() => {
      const row = container.querySelector('[data-key="webte-demo:navstevy"][data-mark="−"]')
      if (row) removed.push(row.textContent ?? "")
    })
    watch.observe(container, { subtree: true, childList: true, attributes: true })
    fireEvent.click(screen.getByRole("button", { name: "Predchádzajúci krok" }))
    await settle()
    watch.disconnect()
    expect(container.querySelector('[data-key="webte-demo:navstevy"]')?.getAttribute("data-mark")).toBe("")
    expect(removed).toEqual([])
  })

  it("kroky a čistenie nechajú cudzie kľúče bez zmeny", async () => {
    localStorage.setItem("theme", "dark")
    sessionStorage.setItem("cudzi", "1")
    document.cookie = "cudzia=1"
    window.location.hash = "#krok-u-5"
    const clear = vi.spyOn(Storage.prototype, "clear")
    render(<StorageScene id="u" title="Úložisko" scenario={local} />)
    await settle()
    expect(localStorage.getItem("webte-demo:nastavenia")).toBe('{"pismo":18}')
    const log = screen.getByRole("region", { name: "Čo sa zmenilo", hidden: true })
    expect(within(log).getByText(/^konzola: 18 \[Riadok \d+\]$/)).toBeTruthy()
    const output = screen.getByRole("region", { name: "Konzola", hidden: true })
    expect(within(output).getAllByRole("listitem", { hidden: true }).map((li) => li.textContent)).toHaveLength(3)
    expect(screen.queryByText("cudzi")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Vyčistiť demo", hidden: true }))
    expect(Object.keys(localStorage)).toEqual(["theme"])
    expect(Object.keys(sessionStorage)).toEqual(["cudzi"])
    expect(document.cookie).toBe("cudzia=1")
    expect(clear).not.toHaveBeenCalled()
  })

  it("plné úložisko ukáže upozornenie", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("plné", "QuotaExceededError")
    })
    window.location.hash = "#krok-u-1"
    render(<StorageScene id="u" title="Úložisko" scenario={local} />)
    await settle()
    expect(screen.getByRole("alert", { hidden: true }).textContent).toContain("QuotaExceededError")
  })

  it("udalosť storage z iného tabu sa vypíše iba pre kľúče ukážok", async () => {
    render(<TabsDemo />)
    await settle()
    act(() => {
      for (const key of ["theme", "webte-demo:vzhlad"]) {
        window.dispatchEvent(new StorageEvent("storage", { key, oldValue: null, newValue: "tmavy" }))
      }
    })
    const events = screen.getByRole("region", { name: "Udalosti storage" })
    expect(within(events).getAllByRole("listitem").map((li) => li.textContent)).toEqual(['webte-demo:vzhlad: nič → "tmavy"'])
  })
})
