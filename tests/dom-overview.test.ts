// @vitest-environment jsdom
import { describe, expect, it } from "vitest"

import { prehlad } from "@/content/03-dom/02-co-je-dom.steps"
import { nodeFacts, neighbor } from "@/lib/dom/overview-facts"
import { layoutOverview, nodeWidth } from "@/lib/dom/overview-layout"
import { domOverview, type OverviewNode } from "@/lib/scenario/dom-overview"

/** Uzol skutočného DOM ako vnorené pole `[nodeName, deti]`, bez prázdnych textov. */
type Shape = [string, Shape[]]

const real = (node: Node): Shape => [
  node.nodeName,
  [...node.childNodes].filter((c) => c.nodeType !== 3 || c.textContent!.trim()).map(real),
]

const graph = (nodes: readonly OverviewNode[], id: string): Shape => {
  const node = nodes.find((n) => n.id === id)!
  return [node.nodeName!, node.children.map((child) => graph(nodes, child))]
}

const parse = () => new DOMParser().parseFromString(prehlad.source, "text/html")

const byLabel = (label: string) => prehlad.nodes.find((n) => n.label === label)!

describe("graf DOM v lekcii", () => {
  it("má rovnaký strom ako dokument, ktorý z jeho zdroja zostaví parser", () => {
    expect(graph(prehlad.nodes, "document")).toEqual(real(parse()))
  })

  it("má texty a komentár zo zdroja", () => {
    const document = parse()
    const walker = document.createTreeWalker(document, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_COMMENT)
    const found: string[] = []
    while (walker.nextNode()) {
      const value = walker.currentNode.textContent!
      if (value.trim()) found.push(walker.currentNode.nodeType === 8 ? `<!--${value}-->` : `„${value}“`)
    }
    expect(prehlad.nodes.filter((n) => n.kind === "text" || n.kind === "comment").map((n) => n.label)).toEqual(found)
  })

  it("ukazuje na riadky zdroja, kde je uzol zapísaný", () => {
    const lines = prehlad.source.split("\n")
    for (const node of prehlad.nodes.filter((n) => n.kind === "element")) {
      const [from, to] = node.lines!
      expect(lines[from - 1]).toContain(`<${node.nodeName!.toLowerCase()}`)
      expect(lines[to - 1]).toContain(`</${node.nodeName!.toLowerCase()}>`)
    }
  })

  it("dáva vecný popis uzla a objekt prehliadača neoznačí za uzol", () => {
    expect(nodeFacts(byLabel("<tbody>"), prehlad.nodes)).toBe("`<tbody>` · prvok (`nodeType` 1) · `nodeName` `TBODY` · rodič `<table>` · detí v grafe: 2")
    expect(nodeFacts(byLabel("document"), prehlad.nodes)).toContain("`parentNode` je `null`")
    expect(nodeFacts(byLabel("location"), prehlad.nodes)).toContain("nie je uzol DOM")
  })

  it("pohybuje sa po rodičovi, prvom dieťati a súrodencoch", () => {
    const go = (label: string, key: string) => neighbor(prehlad.nodes, byLabel(label).id, key)
    expect(go("window", "ArrowDown")).toBe("history")
    expect(go("location", "ArrowRight")).toBe("document")
    expect(go("<head>", "ArrowRight")).toBe(byLabel("<body>").id)
    expect(go("<head>", "ArrowUp")).toBe(byLabel("<html>").id)
    expect(go("<head>", "ArrowLeft")).toBeNull()
    expect(go("<tbody>", "Home")).toBe("window")
  })

  it("nemá prekryté uzly, rodič je v strede a graf sa zmestí pod prah 32 rem", () => {
    const { nodes } = prehlad
    const layout = layoutOverview(nodes)
    const at = (id: string) => layout.positions.get(id)!
    for (const a of nodes) {
      expect(at(a.id).x - nodeWidth(a) / 2).toBeGreaterThanOrEqual(0)
      expect(at(a.id).x + nodeWidth(a) / 2).toBeLessThanOrEqual(layout.width)
      for (const b of nodes) {
        if (a === b || at(a.id).y !== at(b.id).y) continue
        expect(Math.abs(at(a.id).x - at(b.id).x)).toBeGreaterThanOrEqual((nodeWidth(a) + nodeWidth(b)) / 2 + 8 - 0.01)
      }
      if (a.id === "window" || !a.children.length) continue
      expect(at(a.id).x).toBeCloseTo((at(a.children[0]).x + at(a.children.at(-1)!).x) / 2)
    }
    expect(at("window").x).toBe(at("document").x)
    expect(layout.width).toBeLessThanOrEqual(32 * 16)
  })

  it("odmietne neuzavretý prvok a nesediacu koncovú značku", () => {
    expect(() => domOverview("<html><body></html>")).toThrow("nesedí")
    expect(() => domOverview("<html>")).toThrow("neuzavretý")
  })
})
