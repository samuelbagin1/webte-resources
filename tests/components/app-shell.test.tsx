// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, expect, it, vi } from "vitest"

import { AppShell } from "@/components/shell/app-shell"
import { SidebarTrigger } from "@/components/ui/sidebar"

const route = vi.hoisted(() => ({ path: "/" }))
vi.mock("next/navigation", () => ({ usePathname: () => route.path, useRouter: () => ({ push: vi.fn() }) }))

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never
})
afterEach(() => {
  cleanup()
  window.localStorage.clear()
  document.documentElement.removeAttribute("data-sidebar-open")
})

const chapters = [{ slug: "css", order: 1, title: "CSS", lessons: [{ slug: "tabulka", title: "Tabuľka" }] }]
const shell = () => (
  <AppShell chapters={chapters}>
    <SidebarTrigger aria-label="panel" />
  </AppShell>
)
const state = () => document.querySelector('[data-slot="sidebar"]')!.getAttribute("data-state")

it("bočný panel drží stav pri prechode medzi stránkami aj po obnovení", () => {
  route.path = "/"
  const { rerender, unmount } = render(shell())
  const visit = (path: string) => {
    route.path = path
    rerender(shell())
    return state()
  }
  expect(state()).toBe("expanded")
  expect(visit("/css/tabulka/")).toBe("expanded")
  fireEvent.click(screen.getByRole("button", { name: "panel" }))
  expect(state()).toBe("collapsed")
  expect(visit("/css/")).toBe("collapsed")
  expect(visit("/")).toBe("collapsed")
  unmount()
  render(shell())
  expect(state()).toBe("collapsed")
})
