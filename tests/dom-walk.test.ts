// @vitest-environment jsdom
import { describe, expect, it } from "vitest"

import {
  compareBody,
  ELEMENT_MOVES,
  NODE_MOVES,
  pathTo,
  sourcePieces,
  walkExplain,
  walkStep,
  walkTo,
  walkTree,
} from "@/lib/dom/walk"

const INDENTED =
  "<body>\n  <p>Prvý <b>odsek</b></p>\n  <p>Druhý</p>\n</body>"
const INLINE = "<body><p>Prvý <b>odsek</b></p><p>Druhý</p></body>"

/** Uzly skutočného dokumentu v poradí stromu, prvý je `body`. */
function realNodes(source: string): Node[] {
  const { body } = new DOMParser().parseFromString(source, "text/html")
  const all = (node: Node): Node[] => [node, ...[...node.childNodes].flatMap(all)]
  return all(body)
}

describe("prechádzka po strome", () => {
  it.each([INDENTED, INLINE])("každá vlastnosť vráti to isté čo skutočný DOM", (source) => {
    const nodes = walkTree(source)
    const real = realNodes(source)
    expect(nodes.map(({ name, value }) => [name, value])).toEqual(
      real.map((node) => [node.nodeName, node.nodeValue])
    )
    for (const [i, { id }] of nodes.entries()) {
      for (const move of [...NODE_MOVES, ...ELEMENT_MOVES]) {
        // Rodič `body` je `html`, ten v ukážke nie je.
        const found = real.indexOf(Reflect.get(real[i], move))
        expect(walkStep(nodes, id, move), `${real[i].nodeName}.${move}`).toBe(
          nodes[found]?.id ?? null
        )
      }
    }
    expect(sourcePieces(source).map(({ text }) => text).join("")).toBe(source)
  })

  it("ten istý výraz vedie v inom zápise HTML inam", () => {
    const [indented, inline] = [walkTree(INDENTED), walkTree(INLINE)]
    expect(walkExplain(indented, ["firstChild"])).toContain("textový uzol")
    expect(walkExplain(inline, ["firstChild"])).toContain("prvok `<p>`")
    expect(walkExplain(indented, ["firstChild", "firstChild"])).toContain("vrátilo `null`")
    expect(walkTo(indented, ["firstChild", "firstChild", "parentNode"])).toEqual({ id: null, failed: "parentNode" })
  })

  it("nájde najkratšiu cestu a text sa vlastnosťami pre prvky nedosiahne", () => {
    const nodes = walkTree(INDENTED)
    const bold = nodes.find(({ name }) => name === "B")!
    expect(pathTo(nodes, bold.id, ELEMENT_MOVES)).toEqual(["firstElementChild", "firstElementChild"])
    for (const node of nodes) {
      expect(walkTo(nodes, pathTo(nodes, node.id, NODE_MOVES)!).id).toBe(node.id)
      expect(pathTo(nodes, node.id, ELEMENT_MOVES) === null).toBe(node.kind === "text")
    }
  })

  it("porovná deti body", () => {
    const values = (source: string) => compareBody(walkTree(source)).map(({ cells }) => cells.map(({ value }) => value))
    expect(values(INDENTED)).toEqual([['"↵"', "<p>"], ["5", "2"]])
    expect(values(INLINE)).toEqual([["<p>", "<p>"], ["2", "2"]])
  })
})
