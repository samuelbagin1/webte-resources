import { describe, expect, it } from "vitest"

import { getAdjacent, parseRoute, searchLessons, type SearchItem } from "@/lib/content/nav"

const lessons = [
  { chapterSlug: "html", slug: "a", title: "A" },
  { chapterSlug: "html", slug: "b", title: "B" },
  { chapterSlug: "css", slug: "c", title: "C" },
]

describe("getAdjacent", () => {
  it("vráti susedov v rámci kapitoly", () => {
    expect(getAdjacent(lessons, "html", "b")).toEqual({ prev: lessons[0], next: lessons[2] })
  })
  it("prechádza cez hranicu kapitol", () => {
    expect(getAdjacent(lessons, "css", "c").prev?.slug).toBe("b")
  })
  it("prvá nemá predošlú, posledná nemá nasledujúcu", () => {
    expect(getAdjacent(lessons, "html", "a").prev).toBeUndefined()
    expect(getAdjacent(lessons, "css", "c").next).toBeUndefined()
  })
  it("neznáma lekcia vráti prázdny objekt", () => {
    expect(getAdjacent(lessons, "x", "y")).toEqual({})
  })
})

const items: SearchItem[] = [
  { chapterSlug: "css", chapterTitle: "CSS", slug: "t", title: "Tabuľka", description: "Riadky a stĺpce", tags: ["layout"] },
  { chapterSlug: "css", chapterTitle: "CSS", slug: "f", title: "Flexbox", description: "Rozloženie", tags: ["flex"] },
]

describe("searchLessons", () => {
  it("prázdny dotaz vráti všetko", () => {
    expect(searchLessons(items, "  ")).toHaveLength(2)
  })
  it("hľadá bez diakritiky v názve, popise aj tagoch", () => {
    expect(searchLessons(items, "tabulka")).toHaveLength(1)
    expect(searchLessons(items, "stlpce")[0].slug).toBe("t")
    expect(searchLessons(items, "flex")[0].slug).toBe("f")
  })
  it("vyžaduje všetky slová", () => {
    expect(searchLessons(items, "tabulka flex")).toHaveLength(0)
  })
})

describe("parseRoute", () => {
  it("rozpozná typy stránok", () => {
    expect(parseRoute("/")).toEqual({ kind: "home" })
    expect(parseRoute("/css/")).toEqual({ kind: "chapter", chapter: "css" })
    expect(parseRoute("/css/tabulka/")).toEqual({ kind: "lesson", chapter: "css", lesson: "tabulka" })
  })
})
