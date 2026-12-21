// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { AppSidebar } from "@/components/shell/app-sidebar"
import { LessonPager } from "@/components/shell/lesson-pager"
import { SearchResults } from "@/components/shell/search-command"
import { Command } from "@/components/ui/command"
import { SidebarProvider } from "@/components/ui/sidebar"
import type { NavChapter, SearchItem } from "@/lib/content/nav"

vi.mock("next/navigation", () => ({ usePathname: () => "/css/tabulka/", useRouter: () => ({ push: vi.fn() }) }))

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never
})
afterEach(cleanup)

const chapters: NavChapter[] = [
  { slug: "html", order: 1, title: "HTML", lessons: [{ slug: "zaklady", title: "Základy" }] },
  { slug: "css", order: 2, title: "CSS", icon: "palette", lessons: [{ slug: "tabulka", title: "Tabuľka" }] },
]

describe("AppSidebar", () => {
  it("vykreslí kapitoly a označí aktívnu lekciu", () => {
    render(
      <SidebarProvider>
        <AppSidebar chapters={chapters} />
      </SidebarProvider>,
    )
    expect(screen.getByText("2. CSS")).toBeTruthy()
    const active = screen.getByText("Tabuľka").closest("a")
    expect(active?.hasAttribute("data-active")).toBe(true)
    expect(screen.getByText("Základy").closest("a")?.hasAttribute("data-active")).toBe(false)
  })
})

describe("LessonPager", () => {
  it("vykreslí odkazy na predošlú a nasledujúcu lekciu", () => {
    render(
      <LessonPager
        prev={{ chapterSlug: "html", slug: "zaklady", title: "Základy" }}
        next={{ chapterSlug: "css", slug: "tabulka", title: "Tabuľka" }}
      />,
    )
    expect(screen.getByLabelText(/Predošlá/).getAttribute("href")).toBe("/html/zaklady/")
    expect(screen.getByLabelText(/Ďalšia/).getAttribute("href")).toBe("/css/tabulka/")
  })
})

const items: SearchItem[] = [
  { chapterSlug: "css", chapterTitle: "CSS", slug: "t", title: "Tabuľka", description: "Riadky", tags: [] },
  { chapterSlug: "css", chapterTitle: "CSS", slug: "f", title: "Flexbox", description: "Rozloženie", tags: [] },
]

describe("SearchResults", () => {
  it("filtruje lekcie podľa dotazu", () => {
    render(
      <Command filter={false}>
        <SearchResults items={items} query="flex" />
      </Command>,
    )
    expect(screen.queryByText("Tabuľka")).toBeNull()
    expect(screen.getByText("Flexbox")).toBeTruthy()
  })
})
