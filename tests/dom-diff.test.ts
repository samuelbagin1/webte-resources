import { describe, expect, it } from "vitest"

import { domDiff } from "@/lib/diff/dom-diff"
import type { DomNode, DomSnapshot } from "@/lib/dom/types"

function node(id: string, parent: string | null, index: number, patch: Partial<DomNode> = {}): DomNode {
  return { id, parent, index, connected: true, attrs: {}, nodeName: "P", nodeType: 1, nodeValue: null, ...patch }
}
const snapshot = (...nodes: DomNode[]): DomSnapshot => ({ nodes, values: {}, console: [] })

describe("domDiff", () => {
  it("rozozná pridanie, odstránenie a presun bez posunu susedov", () => {
    const before = snapshot(node("a", "p", 0), node("b", "p", 1), node("c", "p", 2), node("d", "p", 3))
    const after = snapshot(node("new", "p", 0), node("b", "p", 1), node("c", "p", 2), node("a", "p", 3))
    expect(domDiff(before, after).map(({ id, label }) => [id, label])).toEqual([
      ["new", "Pridaný uzol"], ["a", "Presunutý uzol"], ["d", "Odstránený uzol"],
    ])
  })

  it("rozlíši pripojenie a odpojenie rovnakého uzla", () => {
    const detached = snapshot(node("a", null, 0, { connected: false }))
    const attached = snapshot(node("a", "p", 0))
    expect(domDiff(detached, attached)).toMatchObject([{ id: "a", label: "Pripojený uzol" }])
    expect(domDiff(attached, detached)).toMatchObject([{ id: "a", label: "Odpojený uzol" }])
  })

  it("porovná atribúty a zmeny textu aj komentára", () => {
    const text = node("text", "a", 0, { nodeType: 3, nodeName: "#text", nodeValue: "Starý" })
    const note = node("note", "a", 1, { nodeType: 8, nodeName: "#comment", nodeValue: "a" })
    const before = snapshot(node("a", null, 0, { attrs: { title: "a", hidden: "" } }), text, note)
    const after = snapshot(node("a", null, 0, { attrs: { title: "b" } }), { ...text, nodeValue: "Nový" }, { ...note, nodeValue: "b" })
    expect(domDiff(before, after).map(({ label }) => label)).toEqual(["Atribút title", "Atribút hidden", "Text", "Komentár"])
    expect(domDiff(after, after)).toEqual([])
  })
})
