// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { TermPopover } from "@/components/learn/term-popover"
import { Quiz } from "@/components/learn/quiz"
import { AppSidebar } from "@/components/shell/app-sidebar"
import { GlossaryList } from "@/components/shell/glossary/glossary-list"
import { ChapterMap } from "@/components/shell/home/chapter-map"
import { ClearProgress } from "@/components/shell/home/clear-progress"
import { ContinueLink } from "@/components/shell/home/continue-link"
import { ProgressTracker } from "@/components/shell/progress/progress-tracker"
import { SearchResults } from "@/components/shell/search-results"
import { Command } from "@/components/ui/command"
import { SidebarProvider } from "@/components/ui/sidebar"
import type { NavChapter } from "@/lib/content/nav"
import { parseProgress, PROGRESS_KEY, STEP_EVENT } from "@/lib/progress"

vi.mock("next/navigation", () => ({ usePathname: () => "/css/tabulka/", useRouter: () => ({ push: vi.fn() }) }))

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})
beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  window.location.hash = ""
})

const chapters: NavChapter[] = [
  { slug: "css", order: 2, title: "CSS", lessons: [{ slug: "tabulka", title: "Tabuľka" }, { slug: "grid", title: "Grid" }] },
]
const targets = [
  { key: "css/grid", title: "Grid", chapterTitle: "CSS" },
  { key: "css/tabulka", title: "Tabuľka", chapterTitle: "CSS" },
]
const store = (data: object) => localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, visited: [], finished: [], ...data }))
const stored = () => parseProgress(localStorage.getItem(PROGRESS_KEY))

describe("domov", () => {
  it("bez postupu začne prvou lekciou", () => {
    render(<ContinueLink lessons={targets} />)
    const link = screen.getByRole("link", { name: "Začni prvou lekciou" })
    expect(link.getAttribute("href")).toMatch(/^\/css\/grid\/?$/)
  })

  it("pokračuje na poslednú lekciu a krok", () => {
    store({ last: { lesson: "css/tabulka", step: "#krok-a-3" } })
    render(<ContinueLink lessons={targets} />)
    expect(screen.getByRole("link", { name: "Pokračuj" }).getAttribute("href")).toMatch(/\/css\/tabulka\/?#krok-a-3$/)
    expect(screen.getByText("CSS · Tabuľka · krok 3")).toBeTruthy()
  })

  it("mapa ukáže stav textom", () => {
    store({ visited: ["css/tabulka", "css/grid"], finished: ["css/grid"] })
    render(<ChapterMap chapters={[{ ...chapters[0] }]} />)
    expect(screen.getByRole("link", { name: /Grid.*dokončená/ })).toBeTruthy()
    expect(screen.getByRole("link", { name: /Tabuľka.*navštívená/ })).toBeTruthy()
  })

  it("vymazanie postupu sa potvrdzuje", () => {
    store({ visited: ["css/grid"] })
    render(<ClearProgress />)
    fireEvent.click(screen.getByRole("button", { name: "Vymazať postup" }))
    fireEvent.click(screen.getByRole("button", { name: "Zrušiť", hidden: true }))
    expect(stored().visited).toEqual(["css/grid"])
    fireEvent.click(screen.getByRole("button", { name: "Vymazať postup" }))
    fireEvent.click(screen.getByRole("button", { name: "Vymazať", hidden: true }))
    expect(localStorage.getItem(PROGRESS_KEY)).toBeNull()
    expect(screen.getByText("Postup je vymazaný.")).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Vymazať postup" })).toBeNull()
  })
})

describe("zápis postupu", () => {
  it("zapíše otvorenie, krok a skontrolovaný kvíz", () => {
    const questions = [{ question: "Otázka?", options: ["áno", "nie"], answer: 0 }]
    render(
      <>
        <ProgressTracker chapters={chapters} />
        <Quiz id="k" questions={questions} />
      </>
    )
    expect(stored()).toMatchObject({ visited: ["css/tabulka"], finished: [] })
    window.history.replaceState(null, "", "#krok-a-2")
    window.dispatchEvent(new Event(STEP_EVENT))
    expect(stored().last).toEqual({ lesson: "css/tabulka", step: "#krok-a-2" })
    fireEvent.click(screen.getByRole("radio", { name: "nie" }))
    fireEvent.click(screen.getByRole("button", { name: "Skontrolovať" }))
    expect(stored().finished).toEqual(["css/tabulka"])
  })

  it("panel označí dokončenú lekciu textom pre čítačku", () => {
    store({ visited: ["css/grid"], finished: ["css/grid"] })
    render(
      <SidebarProvider>
        <AppSidebar chapters={chapters} />
      </SidebarProvider>
    )
    expect(screen.getByRole("link", { name: /Grid.*dokončená/ })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Tabuľka" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Glosár" }).getAttribute("href")).toMatch(/^\/glosar\/?$/)
  })
})

describe("glosár", () => {
  const terms = [
    { term: "kaskáda", definition: "Poradie, podľa ktorého vyhrá deklarácia.", anchor: "pojem-kaskada", href: "/css/s/#krok-a-6", where: "CSS · S · krok 6" },
    { term: "rem", definition: "Jednotka podľa `html`.", anchor: "pojem-rem", href: "/css/text/", where: "CSS · Text" },
  ]

  it("filtruje pojmy a ohlási prázdny výsledok", () => {
    const { container } = render(<GlossaryList terms={terms} />)
    expect(screen.getByRole("status").textContent).toBe("2 pojmy")
    const filter = screen.getByLabelText("Filtrovať pojmy")
    fireEvent.change(filter, { target: { value: "kaskada" } })
    expect(container.querySelector("#pojem-kaskada")).toBeTruthy()
    expect(container.querySelector("#pojem-rem")).toBeNull()
    fireEvent.change(filter, { target: { value: "xyz" } })
    expect(screen.getByRole("status").textContent).toBe("Žiadny pojem nezodpovedá filtru.")
  })

  it("pojem v texte otvorí definíciu klikom", () => {
    render(
      <TermPopover term="kaskáda" definition="Poradie deklarácií." href="/glosar/#pojem-kaskada">
        kaskádou
      </TermPopover>
    )
    expect(screen.queryByText("Poradie deklarácií.")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "kaskádou" }))
    expect(screen.getByText("Poradie deklarácií.")).toBeTruthy()
    expect(screen.getByText("Otvoriť v glosári").closest("a")?.getAttribute("href")).toContain("#pojem-kaskada")
  })

  it("vyhľadávanie ponúkne pojmy iba pri dotaze", () => {
    const results = (query: string) =>
      render(
        <Command filter={false}>
          <SearchResults items={[]} terms={["kaskáda", "rem"]} query={query} />
        </Command>
      )
    results("")
    expect(screen.queryByText("kaskáda")).toBeNull()
    cleanup()
    results("kaskad")
    expect(screen.getByText("kaskáda")).toBeTruthy()
    expect(screen.queryByText("rem")).toBeNull()
  })
})
