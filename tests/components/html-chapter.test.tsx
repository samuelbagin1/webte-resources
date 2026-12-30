// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"

import { demoDoc } from "@/components/learn/atlas/demo-doc"
import { TagAtlas } from "@/components/learn/atlas/tag-atlas"
import { HtmlBuilder } from "@/components/learn/builder/builder"
import { HtmlScene } from "@/components/learn/html-scene/html-scene"
import { tagy } from "@/content/01-html/03-atlas-tagov.tags"
import {
  atlasFixture,
  builderChallengeFixture,
  htmlSceneFixture,
} from "@/tests/fixtures/visualizers"

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never
  window.matchMedia ??= (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  })) as never
})
afterEach(cleanup)

const region = (name: string) => screen.getByRole("region", { name })
const code = () => region("Kód postavenej stránky").textContent

describe("HtmlScene", () => {
  it("po ďalšom kroku ukáže orientačný bod a riadky zmien", async () => {
    render(<HtmlScene id="a" title="Scéna" scenario={htmlSceneFixture} />)
    expect(region("Orientačné body pre čítačku").textContent).toContain(
      "prázdny"
    )
    fireEvent.click(screen.getByRole("button", { name: "Ďalší krok" }))
    expect(
      await within(region("Orientačné body pre čítačku")).findByText(
        /navigation/
      )
    ).toBeTruthy()
    expect(region("Čo sa zmenilo").textContent).toContain("navigation")
  })
})

describe("HtmlBuilder", () => {
  const add = (tag: string) =>
    fireEvent.click(
      within(region("Paleta tagov")).getByRole("button", {
        name: new RegExp(`^<${tag}>`),
      })
    )

  it("pridá bloky, ukáže porušené pravidlo a odstráni blok", () => {
    render(<HtmlBuilder />)
    add("main")
    add("main")
    expect(code()).toContain("<main></main>")
    expect(region("Kontrola pravidiel").textContent).toContain("iba jeden")
    fireEvent.click(screen.getByRole("button", { name: "Odstrániť: main 2" }))
    expect(region("Kontrola pravidiel").textContent).toContain(
      "Bez porušených pravidiel"
    )
  })

  it("výzva porovná stavbu s cieľom", () => {
    render(<HtmlBuilder challenge={builderChallengeFixture} />)
    add("header")
    fireEvent.click(screen.getByRole("button", { name: "Skontroluj" }))
    expect(region("Výzva").textContent).toContain("chýba main")
  })

  it("tlačidlá menia poradie", () => {
    render(<HtmlBuilder />)
    add("header")
    add("nav")
    fireEvent.click(screen.getByRole("button", { name: "Posunúť vyššie: nav" }))
    expect(code()!.indexOf("<nav>")).toBeLessThan(code()!.indexOf("<header>"))
  })
})

describe("TagAtlas", () => {
  it("filtruje podľa textu", () => {
    render(<TagAtlas tags={atlasFixture} />)
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "odsek" },
    })
    expect(screen.getByRole("status").textContent).toContain("1 z 2")
  })

  it("tabuľkové tagy majú v celej tabuľke zvýraznenú svoju časť", () => {
    const marked = tagy.filter((t) => t.group === "Tabuľky")
    expect(marked).toHaveLength(7)
    for (const tag of marked) {
      const doc = new DOMParser().parseFromString(tag.demo!, "text/html")
      const found = [...doc.querySelectorAll(tag.mark!)]
      expect(new Set(found.map((el) => el.localName)), tag.name).toEqual(new Set([tag.name]))
      expect(demoDoc(tag.demo!, tag.mark)).toContain(`<style>${tag.mark} {`)
    }
  })
})
