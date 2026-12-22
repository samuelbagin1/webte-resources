// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ChangeLog, rowText } from "@/components/learn/change-log"
import { PipelineView } from "@/components/learn/rendering/pipeline-view"
import { ReaderPreview } from "@/components/learn/rendering/reader-preview"
import { ThreeTreesView } from "@/components/learn/rendering/three-trees-view"
import { RenderingLayout } from "@/components/learn/rendering/rendering-layout"
import { renderingSource, treeFiles } from "@/lib/scenario/rendering"
import { disclosureFixture, renderingFixture } from "@/tests/fixtures/visualizers/rendering"

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("vizualizéry vykresľovania", () => {
  it("dosiahnuté stanice zostanú vyplnené a predpoveď odloží naplnenie ďalšej", () => {
    const { rerender } = render(<PipelineView stage="cssom" pending="render" snapshot={renderingFixture} />)
    const group = (name: string) => screen.getByRole("group", { name })
    expect(within(group("DOM")).getByText("<span>", { exact: true })).toBeTruthy()
    expect(group("Render tree").getAttribute("aria-current")).toBe("step")
    expect(within(group("Render tree")).getByText("Čaká na krok", { exact: true })).toBeTruthy()
    rerender(<PipelineView stage="layout" snapshot={renderingFixture} />)
    expect(within(group("DOM")).getByText("<span>", { exact: true })).toBeTruthy()
    expect(within(group("Render tree")).queryByText("<span>", { exact: true })).toBeNull()
    expect(within(group("Render tree")).getByText("model", { exact: true })).toBeTruthy()
    expect(within(group("Layout")).getByText("8 + 140 + 8 px", { exact: true })).toBeTruthy()
    expect(within(group("Paint")).getByText("Čaká na krok", { exact: true })).toBeTruthy()
  })

  it("pri visibility: hidden ukáže rozmery aj odchod zo stromu prístupnosti", () => {
    render(<ThreeTreesView snapshot={{ ...renderingFixture, visibility: "hidden", tabStop: false }} />)
    expect(screen.getAllByText("✓ V strome", { exact: true })).toHaveLength(2)
    expect(screen.getByText("✕ Mimo stromu", { exact: true })).toBeTruthy()
    expect(screen.getByText("156 × 34 px", { exact: true })).toBeTruthy()
    expect(screen.getByText("Box bez viditeľnej kresby", { exact: true })).toBeTruthy()
    expect(screen.getByText("zjednodušené", { exact: true })).toBeTruthy()
  })

  it("hlas sa vytvára až po kliknutí a zruší sa po odpojení scény", () => {
    class Utterance {
      constructor(readonly text: string) {}
    }
    const speak = vi.fn()
    const cancel = vi.fn()
    const voice = { lang: "sk-SK" }
    vi.stubGlobal("speechSynthesis", { getVoices: () => [voice], speak, cancel })
    vi.stubGlobal("SpeechSynthesisUtterance", Utterance)
    const { unmount } = render(<ReaderPreview snapshot={disclosureFixture} />)
    expect(speak).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Prečítaj nahlas" }))
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "Menu, tlačidlo, zbalené", lang: "sk-SK", voice }))
    unmount()
    expect(cancel).toHaveBeenCalledOnce()
  })

  it("zobrazí chýbajúce API aj chýbajúci slovenský hlas", () => {
    vi.stubGlobal("speechSynthesis", undefined)
    render(<ReaderPreview snapshot={disclosureFixture} />)
    const read = screen.getByRole("button", { name: "Prečítaj nahlas" })
    fireEvent.click(read)
    expect(screen.getByRole("status").textContent).toContain("nepodporuje")
    const speak = vi.fn()
    vi.stubGlobal("speechSynthesis", { getVoices: () => [{ lang: "en-US" }], speak })
    vi.stubGlobal("SpeechSynthesisUtterance", function Utterance() {})
    fireEvent.click(read)
    expect(screen.getByRole("status").textContent).toContain("Slovenský hlas nie je dostupný")
    expect(speak).not.toHaveBeenCalled()
  })

  it("Copy používa presne viditeľný HTML zdroj vrátane zapnutých prepínačov", async () => {
    const files = treeFiles({ visibility: true, opacity: true })
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { clipboard: { writeText } }))
    render(<RenderingLayout title="Tri stromy" files={files} focus={[]} explain="" rows={() => []} visual={() => null} />)
    const lines = [...document.querySelectorAll("[data-line]")].map((line) => line.lastElementChild?.textContent)
    expect(lines).toContain("  opacity: 0;")
    expect(lines).toContain("  visibility: hidden;")
    fireEvent.click(screen.getByRole("button", { name: "Kopírovať kód" }))
    await waitFor(() => expect(writeText).toHaveBeenCalledExactlyOnceWith(renderingSource(files)))
  })
})

it("ChangeLog odlíši dve data URL s rovnakým začiatkom aj koncom", () => {
  const sample = (part: string) => `data:image/png;base64,${"A".repeat(90)}${part}${"Z".repeat(25)}`
  const row = { selector: "img", prop: "src", label: "Atribút src", count: 1, before: sample("1"), after: sample("2") }
  const { container } = render(<ChangeLog rows={[row]} />)
  const values = [...container.querySelectorAll('[data-slot="badge"]')].map((badge) => badge.textContent!)
  expect(values).toHaveLength(2)
  expect(values[0]).not.toBe(values[1])
  expect(values.every((value) => value.length < 60 && value.includes("…"))).toBe(true)
  expect(rowText(row)).toContain(values.join(" → "))
  expect(row.before).toBe(sample("1"))
})
