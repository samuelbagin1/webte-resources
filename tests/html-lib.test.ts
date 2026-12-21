import { describe, expect, it } from "vitest"

import {
  moveBlock,
  nameOf,
  paletteKey,
  toLists,
  type Block,
  type BuilderTag,
} from "@/lib/html/builder"
import { compareTrees } from "@/lib/html/compare"
import { filterTags } from "@/lib/html/filter-tags"
import { landmarks } from "@/lib/html/landmarks"
import { relativePath } from "@/lib/html/paths"
import { validateBlocks } from "@/lib/html/rules"
import { toHtml } from "@/lib/html/serialize"

const b = (tag: BuilderTag, ...children: Block[]): Block => ({
  id: `${tag}-${Math.random()}`,
  tag,
  children,
})
const messages = (blocks: Block[]) =>
  validateBlocks(blocks).map((i) => i.message)

describe("landmarks", () => {
  it("header a footer iba mimo sekcií, article nie je orientačný bod", () => {
    const html = `<header></header><article><header></header><footer></footer></article><nav></nav><footer></footer>`
    expect(landmarks(html).map((l) => l.role)).toEqual([
      "banner",
      "navigation",
      "contentinfo",
    ])
  })

  it("section a aside v sekcii potrebujú prístupný názov", () => {
    expect(landmarks(`<section></section>`)).toEqual([])
    expect(landmarks(`<section aria-label="Cenník"></section>`)[0].role).toBe(
      "region"
    )
    expect(landmarks(`<article><aside></aside></article>`)).toEqual([])
    expect(
      landmarks(`<main><aside></aside></main>`).map((l) => l.role)
    ).toEqual(["main", "complementary"])
  })
})

describe("pravidlá stavebnice", () => {
  it("platná stránka nemá problémy", () => {
    expect(
      messages([
        b("header", b("h1")),
        b("main", b("article", b("h2"), b("p", b("span")))),
        b("footer", b("address")),
      ])
    ).toEqual([])
  })

  it.each<[string, Block[], RegExp]>([
    ["header vo footer", [b("footer", b("header"))], /vnorený do `footer`/],
    ["footer v address", [b("address", b("footer"))], /vnorený do `address`/],
    ["header v header", [b("header", b("div", b("header")))], /do `header`/],
    ["nadpis v address", [b("address", b("h2"))], /nesmie byť v `address`/],
    ["blok v p", [b("p", b("div"))], /iba text a textové prvky/],
    ["main v article", [b("article", b("main"), b("h1"))], /nad `main`/],
    ["dva main", [b("main"), b("main")], /iba jeden `main`/],
    ["skok nadpisu", [b("h1"), b("h3")], /najviac o 1/],
  ])("%s", (_name, blocks, message) => {
    expect(messages(blocks).join(" ")).toMatch(message)
  })

  it("div nad main a nižšia úroveň nadpisu sú v poriadku", () => {
    expect(messages([b("div", b("main")), b("h1"), b("h2"), b("h1")])).toEqual(
      []
    )
  })

  it("chýbajúci nadpis je odporúčanie, nie chyba", () => {
    const [issue] = validateBlocks([b("article")])
    expect(issue.level).toBe("rada")
  })
})

describe("strom stavebnice", () => {
  it("vkladá z palety, presúva a nedovolí presun do seba", () => {
    let tree = moveBlock([], paletteKey("header"), "body", 0)
    tree = moveBlock(tree, paletteKey("h1"), "header-1", 0)
    tree = moveBlock(tree, paletteKey("nav"), "body", 1)
    expect(toLists(tree)["header-1"]).toEqual(["h1-1"])
    expect(moveBlock(tree, "header-1", "h1-1", 0)).toEqual(tree)
    tree = moveBlock(tree, "nav-1", "body", 0)
    expect(tree.map((n) => n.tag)).toEqual(["nav", "header"])
    expect(toHtml(tree)).toContain("    <h1>Nadpis stránky</h1>")
  })

  it("rovnaké značky čísluje", () => {
    let tree = moveBlock([], paletteKey("div"), "body", 0)
    expect(nameOf(tree, "div-1")).toBe("div")
    tree = moveBlock(tree, paletteKey("div"), "body", 1)
    expect(nameOf(tree, "div-2")).toBe("div 2")
  })
})

describe("porovnanie s cieľom", () => {
  const target = [b("header", b("h1")), b("nav"), b("footer")]

  it("zhodné stromy nemajú rozdiely", () => {
    expect(compareTrees(target, target)).toEqual([])
  })

  it("hlási chýbajúce, nadbytočné aj poradie", () => {
    expect(compareTrees([b("nav"), b("header"), b("div")], target)).toEqual(
      expect.arrayContaining([
        "V `body` chýba `footer`.",
        "V `body` je navyše `div`.",
        expect.stringContaining("v nesprávnom poradí"),
        "V `header` chýba `h1`.",
      ])
    )
  })
})

describe("relatívne cesty a filter", () => {
  it.each([
    ["/index.html", "/img/a.png", "img/a.png"],
    ["/kurz/uloha.html", "/img/a.png", "../img/a.png"],
    ["/kurz/uloha.html", "/kurz/img/g.png", "img/g.png"],
    ["/kurz/uloha.html", "/index.html", "../index.html"],
  ])("%s → %s", (from, to, path) => {
    expect(relativePath(from, to)).toBe(path)
  })

  it("filtruje bez diakritiky a podľa presnej značky", () => {
    const tags = [
      {
        name: "a",
        group: "Text",
        purpose: "Odkaz",
        display: "inline",
        categories: [],
      },
      {
        name: "p",
        group: "Text",
        purpose: "Odsek",
        display: "block",
        categories: [],
      },
    ] as const
    expect(filterTags([...tags] as never, "ODSEK").map((t) => t.name)).toEqual([
      "p",
    ])
    expect(filterTags([...tags] as never, "<a>").map((t) => t.name)).toEqual([
      "a",
    ])
    expect(filterTags([...tags] as never, "", "Zoznamy")).toEqual([])
  })
})
