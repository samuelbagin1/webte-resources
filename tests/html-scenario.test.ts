import { describe, expect, it } from "vitest"

import { semantika } from "@/content/01-html/02-semantika.steps"
import { prvky } from "@/content/01-html/01-kostra.steps"
import { tagy } from "@/content/01-html/03-atlas-tagov.tags"
import { computeLineMarks } from "@/lib/code/line-marks"
import { cssScenario } from "@/lib/scenario/css"
import { htmlScenario } from "@/lib/scenario/html"
import { isVoid, tagAtlas } from "@/lib/scenario/tags"

describe("htmlScenario (lekcia 1.2)", () => {
  it("z rozdielu stavov vyráta riadky panelu a orientačné body", () => {
    expect(semantika.states.map((s) => s.landmarks.map((l) => l.role))).toEqual(
      [
        [],
        ["banner"],
        ["banner", "navigation"],
        ["banner", "navigation"],
        ["banner", "navigation", "complementary"],
        ["banner", "navigation", "complementary", "contentinfo"],
        ["banner", "navigation", "complementary", "contentinfo"],
      ]
    )
    expect(
      semantika.rows[1].map((r) => [r.selector, r.before, r.after])
    ).toEqual([
      ["div#header", "div", "header"],
      ["<header>", "—", "banner"],
    ])
    expect(semantika.rows[6]).toEqual([])
  })

  it("v kóde označí zmenené riadky a pred krokom ukáže starý text", () => {
    const marks = computeLineMarks(semantika.code, 1)
    expect(marks[0].mark).toBe("changed")
    expect(marks[1].mark).toBe("plain")
  })

  it("odmietne stavy s rôznym počtom riadkov", () => {
    const step = { title: "x", explain: "x" }
    expect(() =>
      htmlScenario({
        steps: [
          { ...step, id: "a", html: "<p></p>" },
          { ...step, id: "b", html: "<p></p>\n<p></p>" },
        ],
      })
    ).toThrow(/počet riadkov/)
  })
})

describe("add a frame v cssScenario (lekcia 1.1)", () => {
  it("prvok je pred svojím krokom skrytý a jeho riadok stlmený", () => {
    const line = prvky.code.html.lines.findIndex((l) =>
      l.includes('id="druhy"')
    )
    expect(computeLineMarks(prvky.code.html, 1)[line].mark).toBe("dim")
    expect(computeLineMarks(prvky.code.html, 2)[line].mark).toBe("new")
    const path = prvky.added[1]
    expect(prvky.attrs[1][path]).toEqual({ hidden: "" })
    expect(prvky.attrs[2][path]).toEqual({ hidden: null })
    expect(prvky.code.html.lines[0]).toBe("<!DOCTYPE html>")
    expect(prvky.base).toContain("[hidden]")
  })

  it("add sa nekombinuje s tw", () => {
    expect(() =>
      cssScenario({
        html: "<p>a</p>",
        steps: [
          { id: "a", title: "a", explain: "a", add: "p", tw: { p: "block" } },
        ],
      })
    ).toThrow(/add/)
  })
})

describe("dáta atlasu", () => {
  it("prázdne prvky nemajú v ukážke zatváraciu značku", () => {
    for (const tag of tagy.filter((t) => isVoid(t.name))) {
      expect(tag.demo ?? tag.code, tag.name).not.toContain(`</${tag.name}>`)
    }
  })

  it("odmietne duplicitný tag a ukážku bez prvku", () => {
    const [first] = tagy
    expect(() => tagAtlas([first, first])).toThrow(/dvakrát/)
    expect(() =>
      tagAtlas([{ ...first, name: "p", demo: "<div></div>" }])
    ).toThrow(/neobsahuje/)
  })
})
