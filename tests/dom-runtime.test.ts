// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"

import { bezZnaciek, historia, parser } from "@/content/03-dom/02-co-je-dom.steps"
import { navigator, whitespace } from "@/content/03-dom/03-navigacia.steps"
import { hierarchia } from "@/content/03-dom/04-hierarchia.steps"
import { operacie, dvaZapisy } from "@/content/03-dom/06-tvorba.steps"
import { fragment, xss } from "@/content/03-dom/06-tvorba.xss-fragment.steps"
import { cesta, posluchaci } from "@/content/03-dom/07-udalosti.steps"
import { hladanie } from "@/content/03-dom/05-hladanie.steps"
import { copyTextAt } from "@/lib/code/line-marks"
import { rowText } from "@/components/learn/change-log"
import { domStepRows } from "@/lib/diff/dom-step-rows"
import { domDiff, domResultRows } from "@/lib/diff/dom-diff"
import { isWhitespace } from "@/lib/dom/labels"
import type { Reply } from "@/lib/sandbox/protocol"
import { replySchema } from "@/lib/sandbox/protocol"
import { handleDomCommand, handleDomNavigate, handleDomRender } from "@/lib/sandbox/runtime/handlers/dom-render"
import { parserSource, type DomScenario } from "@/lib/scenario/dom"
import { domSceneFixture } from "@/tests/fixtures/visualizers/dom"

function renderDom(scenario: DomScenario, index: number, formatted = false) {
  const replies: Reply[] = []
  const input = scenario.mode === "parser"
    ? { html: parserSource(scenario, index), from: parserSource(scenario, index - 1),
      implied: scenario.frames[index].implied ?? [], fromImplied: scenario.frames[index - 1]?.implied ?? ["html", "head", "body"], target: scenario.frames[index].target }
    : { html: formatted ? scenario.formatted! : scenario.html, blocks: scenario.blocks.slice(0, index + 1), implied: [], lab: scenario.lab, css: scenario.css }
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
    ["3.4 Hierarchia", hierarchia], ["3.6 A Operácie", operacie],
    ["3.6 B Dva zápisy", dvaZapisy], ["3.6 C Inertný vstup", xss],
    ["3.6 D Fragment", fragment], ["3.7 A Poslucháči", posluchaci], ["3.7 B Cesta", cesta],
  ] as const)("riadky panelu po krokoch · %s", (title, scenario) => {
    const lines = scenario.steps.map((meta, index) => {
      const pair = renderDom(scenario, index)
      if (scenario !== hladanie) expect(pair.snapshot.error, meta.title).toBeUndefined()
      const { rows } = domStepRows(pair, {
        result: meta.result, parser: scenario.mode === "parser", initial: index === 0, complete: index === scenario.steps.length - 1,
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

describe("Zobrazený JavaScript F4", () => {
  it.each([
    ["3.4 A Hierarchia", hierarchia], ["3.6 A Operácie", operacie],
    ["3.6 B Dva zápisy", dvaZapisy], ["3.6 C Inertný vstup", xss],
    ["3.6 D Fragment", fragment], ["3.7 A Poslucháči", posluchaci], ["3.7 B Cesta", cesta],
  ] as const)("%s", (_, scenario) => {
    if (scenario.mode !== "js") throw new Error("Očakávaný JS scenár")
    const shown = scenario.steps.map((meta, index) => {
      const display = scenario.code.lines.filter((_, line) => scenario.code.introducedAt[line] === index).join("\n")
      const copied = copyTextAt(scenario.code, index)
      expect(copied).toContain(display)
      expect(copied).not.toContain("domLab")
      return `${index + 1}. ${meta.title}\n${display}`
    })
    expect(shown.join("\n\n")).toMatchSnapshot()
    const { snapshot } = renderDom({
      ...scenario,
      lab: undefined,
      blocks: [{ code: copyTextAt(scenario.code, scenario.steps.length - 1), inspect: {} }],
    }, 0)
    expect(snapshot.error).toBeUndefined()
  })

  it("konzola kroku skryje výpisy predošlých krokov", () => {
    const { snapshot } = renderDom(cesta, 2)
    expect(snapshot.console.slice(snapshot.consoleStart).map(({ args }) => args.join(" ")))
      .toEqual(["1 div", "2 button", "3 li", "3 div"])
  })
})

describe("Interaktívne DOM scény", () => {
  it("odčíta členy z natívneho prototypu tlačidla a reťaz Text", () => {
    const { snapshot } = renderDom(hierarchia, 1)
    expect(snapshot.prototype?.layers).toEqual([
      { name: "EventTarget", members: ["addEventListener"] },
      { name: "Node", members: ["appendChild"] },
      { name: "Element", members: ["classList"] },
      { name: "HTMLElement", members: ["click"] },
      { name: "HTMLButtonElement", members: ["disabled"] },
    ])
    const text = renderDom(hierarchia, 4).snapshot
    expect(text.prototype?.layers.map(({ name }) => name)).toEqual(["EventTarget", "Node", "CharacterData", "Text"])
    expect(text.values.classList.text).toBe("false")
  })

  it("zachová odpojený odsek a počíta vkladania do pripojeného rodiča", () => {
    const { snapshot } = renderDom(operacie, 4)
    expect(document.doctype).toBeNull()
    expect(document.body.children[0]?.localName).toBe("hr")
    expect(document.body.querySelectorAll("p")).toHaveLength(1)
    const removed = snapshot.values.odpojeny.nodes[0]
    expect(snapshot.nodes.find(({ id }) => id === removed)?.connected).toBe(false)
    const inserted = renderDom(fragment, 3).snapshot
    expect(inserted.values["Zápisy priamo"].text).toBe("100")
    expect(inserted.values["Zápisy cez fragment"].text).toBe("1")
    expect(inserted.values["Deti fragmentu"].text).toBe("0")
    expect(document.querySelectorAll("#po-davke > li")).toHaveLength(100)
  })

  it("drží parsované značky v inertnom fragmente, režim textu vytvorí iba text", () => {
    const script = renderDom(xss, 1).snapshot
    expect(document.querySelector("#vysledok script")).not.toBeNull()
    expect(script.values["Skript vykonaný"].text).toBe("false")
    const { snapshot } = renderDom(xss, 2)
    expect(snapshot.nodes.find(({ nodeName }) => nodeName === "IMG"))
      .toMatchObject({ connected: false, attrs: { onerror: "/* obsluha */" } })
    expect(snapshot.nodes.find(({ nodeName }) => nodeName === "SCRIPT")?.connected).toBe(false)
    expect(document.querySelector("img, script, template")).toBeNull()
    renderDom(xss, 3)
    expect(document.querySelector("#vysledok")?.childNodes[0]?.nodeType).toBe(Node.TEXT_NODE)
    expect(document.querySelector("#vysledok")?.textContent).toContain("<script>")
  })

  it("mini konzola odmietne nepodporované príkazy a sleduje vlastný uzol", async () => {
    const { replies } = renderDom(operacie, 0)
    const run = (source: string, renderId = "r") =>
      handleDomCommand({ type: "dom-command", id: "q", renderId, source }, () => {})
    expect(() => run("while (true) {}")).toThrow()
    expect(() => run('const x = document.createElement("img");')).toThrow()
    expect(() => run('const x = document.createElement("p");', "starý")).toThrow()
    run('const x = document.createElement("p");')
    run('x.textContent = "Citát \\"a\\" a text <img>";')
    run("document.body.appendChild(x);")
    const node = document.body.lastElementChild
    expect(node?.textContent).toBe('Citát "a" a text <img>')
    expect(node?.children).toHaveLength(0)
    run("x.remove();")
    await vi.waitFor(() => {
      const updated = replies.find((reply) => reply.type === "mutation")
      const key = updated?.tree.values["konzola.x"].nodes[0]
      expect(updated?.tree.nodes.find(({ id }) => id === key)?.connected).toBe(false)
    })
  })

  it("odčíta počty registrácií a zachytí CustomEvent", () => {
    const counts = [0, 1, 2, 3, 4, 5, 6].map((step) => {
      const { snapshot } = renderDom(posluchaci, step)
      return snapshot.nodes.find((node) => node.nodeName === "BUTTON")?.listeners ?? 0
    })
    expect(counts).toEqual([1, 1, 1, 0, 2, 0, 1])
    expect(renderDom(posluchaci, 6).snapshot.event).toMatchObject({ type: "hotovo", detail: "Uložené" })
  })

  it("číta reálne fázy, zastaví šírenie a deleguje klik na nový prvok", () => {
    const path = renderDom(cesta, 2).snapshot.event
    expect(path?.visits.map(({ phase }) => phase)).toEqual([1, 2, 3, 3])
    expect(path?.path.slice(0, 4)).toEqual(["<button>", "<li>", "<ul>", "<div#obal>"])
    expect(renderDom(cesta, 3).snapshot.event?.visits.map(({ phase }) => phase)).toEqual([1, 2])
    const delegated = renderDom(cesta, 5).snapshot
    expect(delegated.values["Vybavená položka"].text).toBe("Položka 2")
    expect(delegated.event?.visits).toContainEqual({ phase: 3, currentTarget: "<ul>", pathIndex: 2 })
  })
})
