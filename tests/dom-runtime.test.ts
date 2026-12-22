// @vitest-environment jsdom
import { describe, expect, it } from "vitest"

import { bezZnaciek, historia, parser } from "@/content/03-dom/02-co-je-dom.steps"
import { navigator, whitespace } from "@/content/03-dom/03-navigacia.steps"
import { hladanie } from "@/content/03-dom/05-hladanie.steps"
import { rowText } from "@/components/learn/change-log"
import { domStepRows } from "@/lib/diff/dom-step-rows"
import { domDiff, domResultRows } from "@/lib/diff/dom-diff"
import { isWhitespace } from "@/lib/dom/labels"
import type { Reply } from "@/lib/sandbox/protocol"
import { replySchema } from "@/lib/sandbox/protocol"
import { handleDomNavigate, handleDomRender } from "@/lib/sandbox/runtime/handlers/dom-render"
import { parserSource, type DomScenario } from "@/lib/scenario/dom"
import { domSceneFixture } from "@/tests/fixtures/visualizers/dom"

function renderDom(scenario: DomScenario, index: number, formatted = false) {
  const replies: Reply[] = []
  const input = scenario.mode === "parser"
    ? { html: parserSource(scenario, index), from: parserSource(scenario, index - 1),
      implied: scenario.frames[index].implied ?? [], fromImplied: scenario.frames[index - 1]?.implied ?? ["html", "head", "body"], target: scenario.frames[index].target }
    : { html: formatted ? scenario.formatted! : scenario.html, blocks: scenario.blocks.slice(0, index + 1), implied: [] }
  // Kostra obsahuje runtime pred spracovaním správy.
  document.head.innerHTML = '<script id="runtime"></script><style id="runtime-style"></style>'
  handleDomRender({ type: "dom-render", id: "r", css: "", blocks: [], fromImplied: [], ...input }, (reply) => {
    replies.push(replySchema.parse(reply))
  })
  const result = replies[0]
  if (result?.type !== "result" || !result.snapshot || !result.before) throw new Error("Chýba snímka")
  return { snapshot: result.snapshot, before: result.before, replies }
}

describe("DOM runtime", () => {
  it.each([
    ["3.2 Parser", parser], ["3.2 Vynechané značky", bezZnaciek], ["3.2 História", historia],
    ["3.3 Navigácia", navigator], ["3.3 Biele znaky", whitespace], ["3.5 Hľadanie", hladanie],
  ] as const)("riadky panelu po krokoch · %s", (title, scenario) => {
    const lines = scenario.steps.map((meta, index) => {
      const pair = renderDom(scenario, index)
      const { rows } = domStepRows(pair, {
        parser: scenario.mode === "parser", initial: index === 0, complete: index === scenario.steps.length - 1,
      })
      expect(rows.length, meta.title).toBeGreaterThan(0)
      return `${index + 1}. ${rows.slice(0, 3).map(rowText).join(" | ")}`
    })
    expect(lines).toMatchSnapshot(title)
  })

  it("prepnutie odsadenia vedie skutočným výsledkom a počtom bielych uzlov", () => {
    const formatBefore = renderDom(whitespace, 1).snapshot
    const step = renderDom(whitespace, 1, true)
    const { rows } = domStepRows({ ...step, formatBefore })
    expect(rows.slice(0, 3).map(rowText)).toMatchSnapshot()
  })

  it("používa parser HTML na implicitné uzavretie odseku a vloženie tbody", () => {
    const { snapshot } = renderDom(parser, 5)
    expect(Array.from(document.body.querySelectorAll(":scope > p"), (p) => p.textContent?.trim())).toEqual(["Prvý odsek", "Druhý odsek"])
    expect(document.querySelector("table > tbody > tr > td")?.textContent).toBe("Bunka")
    expect(snapshot.nodes.find((n) => n.nodeName === "TBODY")?.implied).toBe(true)
    expect(snapshot.values).toEqual({})
    const shorthand = renderDom(bezZnaciek, 3).snapshot
    expect(shorthand.nodes.filter((n) => n.implied).map((n) => n.nodeName)).toEqual(["HTML", "HEAD", "BODY"])
    expect(shorthand.nodes.find((n) => n.nodeType === 8)?.nodeValue).toBe(" poznámka ")
  })

  it("poradie formulárov zmení indexovaný prístup a zachová pomenovaný prístup", async () => {
    const initial = renderDom(historia, 1)
    expect(initial.snapshot.values["document.forms[0].elements[0]"].text).toBe("<input#email>")
    expect(initial.snapshot.values.podlaMena.text).toBe("<input#email>")
    document.querySelector<HTMLButtonElement>("#poradie")?.click()
    await new Promise((resolve) => setTimeout(resolve, 100))
    const changed = initial.replies.find((reply) => reply.type === "mutation")?.tree
    expect(changed?.values["document.forms[0].elements[0]"].text).toBe("<input#hladanie>")
    expect(changed?.values.podlaMena.text).toBe("<input#email>")
    expect(domStepRows({ ...initial, snapshot: changed!, liveBefore: initial.snapshot }).rows.map(rowText)).toMatchSnapshot()
    expect(parser.mode === "parser" && parserSource(parser, 4, 2)).toMatch(/<table><tr>$/)
  })

  it("naviguje skutočným dokumentom bez doctype a runtime uzlov", () => {
    const { snapshot } = renderDom(navigator, 4)
    expect(document.firstChild).toBe(document.documentElement)
    expect(document.querySelectorAll("style, script")).toHaveLength(0)
    expect(snapshot.values.nazov.text).toBe("B")
    const move = (property: "firstChild" | "lastChild") => {
      const replies: Reply[] = []
      handleDomNavigate({ type: "dom-navigate", property, id: "q", renderId: "r" }, (reply) => replies.push(reply))
      return replies[0]
    }
    move("firstChild")
    expect(move("lastChild")).toMatchObject({ cursor: { expression: "document.firstChild.lastChild", moves: 2 } })
    const formatted = renderDom(whitespace, 3, true).snapshot
    expect(document.firstChild?.nodeType).toBe(10)
    expect(formatted.nodes.filter(isWhitespace).length).toBeGreaterThan(0)
    expect(formatted.values["body.childNodes"].length).toBe(document.body.childNodes.length)
    expect(formatted.values["body.children"].length).toBe(2)
  })

  it("prehrá od nuly, zachová identitu odpojeného uzla a zachytí konzolu", () => {
    const first = renderDom(domSceneFixture, 0).snapshot
    const id = first.values.ciara.nodes[0]
    expect(first.nodes.find((n) => n.id === id)?.connected).toBe(false)
    const attached = renderDom(domSceneFixture, 1)
    expect(attached.snapshot.values.ciara.nodes).toEqual([id])
    expect(domDiff(attached.before, attached.snapshot)).toMatchObject([{ id, label: "Pripojený uzol" }])
    const detached = renderDom(domSceneFixture, 3)
    expect(detached.snapshot.console).toEqual([{ level: "log", args: ["Obsah"], line: 3 }])
    expect(domDiff(detached.before, detached.snapshot)).toMatchObject([{ id, label: "Odpojený uzol" }])
    expect(renderDom(domSceneFixture, 0).snapshot).toEqual(first)
  })

  it("po kliknutí odošle mutáciu s živou HTMLCollection a statickým NodeList", async () => {
    const { snapshot, replies } = renderDom(hladanie, 5)
    expect(snapshot.values.HTMLCollection.length).toBe(4)
    document.querySelector<HTMLButtonElement>("#pridat")?.click()
    await new Promise((resolve) => setTimeout(resolve, 100))
    const event = replies.find((reply) => reply.type === "mutation")
    expect(event?.tree.values.HTMLCollection.length).toBe(5)
    expect(event?.tree.values.NodeList.length).toBe(4)
    expect(domResultRows(snapshot, event!.tree, true)).toEqual(expect.arrayContaining([
      expect.objectContaining({ selector: "HTMLCollection", before: "4", after: "5" }),
      expect.objectContaining({ selector: "NodeList", before: "4", after: "4" }),
    ]))
    expect(domStepRows({ ...renderDom(hladanie, 5), snapshot: event!.tree, liveBefore: snapshot })
      .rows.slice(0, 3).map(rowText)).toMatchSnapshot()
    const error = renderDom(hladanie, 6).snapshot
    expect(error.values.chyba.type).toBe("null")
    expect(error.error).toMatchObject({ name: "TypeError", message: expect.stringContaining("null"), line: 16 })
  })
})
