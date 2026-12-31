// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"

import { bezZnaciek } from "@/tests/fixtures/scenarios/bez-znaciek"
import { navigator, rozhrania, whitespace } from "@/tests/fixtures/scenarios/navigacia"
import { parser } from "@/tests/fixtures/scenarios/parser"
import { operacie } from "@/content/03-dom/06-tvorba.steps"
import { xss } from "@/tests/fixtures/scenarios/inertny-vstup"
import { delegovanie } from "@/content/03-dom/07-udalosti.delegovanie.steps"
import { cesta, posluchaci } from "@/content/03-dom/07-udalosti.steps"
import { posluchaci as registracie } from "@/tests/fixtures/scenarios/posluchaci"
import { hladanie } from "@/content/03-dom/05-hladanie.steps"
import { copyTextAt } from "@/lib/code/line-marks"
import { rowText } from "@/components/learn/change-log"
import { domStepRows } from "@/lib/diff/dom-step-rows"
import { domDiff, domResultRows } from "@/lib/diff/dom-diff"
import { isWhitespace } from "@/lib/dom/labels"
import type { DomKept, Reply } from "@/lib/sandbox/protocol"
import { replySchema } from "@/lib/sandbox/protocol"
import { handleDomCommand, handleDomNavigate, handleDomRender } from "@/lib/sandbox/runtime/handlers/dom-render"
import { domScenario, parserSource, type DomScenario } from "@/lib/scenario/dom"
import { domSceneFixture } from "@/tests/fixtures/visualizers/dom"

function renderDom(scenario: DomScenario, index: number, formatted = false, restore?: DomKept) {
  const replies: Reply[] = []
  const input = scenario.mode === "parser"
    ? { html: parserSource(scenario, index), from: parserSource(scenario, index - 1),
      implied: scenario.frames[index].implied ?? [], fromImplied: scenario.frames[index - 1]?.implied ?? ["html", "head", "body"], target: scenario.frames[index].target }
    : { html: formatted ? scenario.formatted! : scenario.html, blocks: scenario.blocks.slice(0, index + 1), implied: [], lab: scenario.lab, css: scenario.css, keep: scenario.keep, restore }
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
    ["3.2 Parser", parser], ["3.2 Vynechané značky", bezZnaciek],
    ["3.3 Navigácia", navigator], ["3.3 Biele znaky", whitespace], ["3.5 Hľadanie", hladanie],
    ["3.3 Rozhrania", rozhrania], ["3.6 Operácie", operacie],
    ["Inertný vstup", xss],
    ["3.7 A Poslucháči", posluchaci], ["3.7 B Cesta", cesta], ["3.7 C Delegovanie", delegovanie],
    ["Registrácie", registracie],
  ] as const)("riadky panelu po krokoch · %s", (title, scenario) => {
    const lines = scenario.steps.map((meta, index) => {
      const pair = renderDom(scenario, index)
      expect(pair.snapshot.error, meta.title).toBeUndefined()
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
    expect(parser.mode === "parser" && parserSource(parser, 4, 2)).toMatch(/<table><tr>$/)
    expect(shorthand.nodes.find((n) => n.nodeType === 8)?.nodeValue).toBe(" poznámka ")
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
    expect(snapshot.values.zive.length).toBe(3)
    document.querySelector<HTMLButtonElement>("#pridat")?.click()
    await new Promise((resolve) => setTimeout(resolve, 100))
    const event = replies.find((reply) => reply.type === "mutation")
    expect(event?.tree.values.zive.length).toBe(4)
    expect(event?.tree.values.staticke.length).toBe(3)
    expect(domResultRows(snapshot, event!.tree, true)).toEqual(expect.arrayContaining([
      expect.objectContaining({ selector: "zive", before: "3", after: "4" }),
      expect.objectContaining({ selector: "staticke", summary: "staticke · dĺžka ostáva 3" }),
    ]))
    expect(domStepRows({ ...renderDom(hladanie, 5), snapshot: event!.tree, liveBefore: snapshot })
      .rows.slice(0, 3).map(rowText)).toMatchSnapshot()
  })

  it("pridané položky ostanú aj v inom kroku a riadky ukážu iba zmenu kroku", async () => {
    const { replies } = renderDom(hladanie, 5)
    const button = document.querySelector<HTMLButtonElement>("#pridat")!
    button.click()
    button.click()
    await new Promise((resolve) => setTimeout(resolve, 100))
    const event = replies.find((reply) => reply.type === "mutation")
    expect(event?.added).toEqual({ start: "", end: '<li class="polozka">Nová položka</li>'.repeat(2) })
    const start = replies[0]
    if (start.type !== "result" || !start.snapshot || !start.before) throw new Error("Chýba snímka")
    expect(domStepRows({ before: start.before, snapshot: event!.tree, liveBefore: start.snapshot }).rows.map(rowText))
      .toEqual(["+ uzol <li> · +1 vnorený uzol (2×)", "zive Dĺžka 3 → 5", "staticke · dĺžka ostáva 3"])

    const earlier = renderDom(hladanie, 2, false, event!.added)
    expect(document.querySelectorAll("#zoznam li")).toHaveLength(6)
    expect(earlier.snapshot.values).toMatchObject({ zive: { length: 5 }, riadky: { length: 6 } })
    expect(domStepRows(earlier).rows.map(rowText)).toEqual(["riadky Výsledok — → HTMLCollection(6)"])

    const last = renderDom(hladanie, 5, false, event!.added)
    expect(last.snapshot.values).toMatchObject({ zive: { length: 5 }, staticke: { length: 3 } })
    expect(domStepRows(last).rows.map(rowText)).toEqual(['<button#pridat> Atribút disabled "" → —'])
  })

  it("výnimka kroku je riadok bez predošlej hodnoty", () => {
    const { snapshot, before } = renderDom(domScenario({ html: "<p></p>", steps: [
      { id: "null", title: "Chýba", explain: "Chýba.", code: 'const chyba = document.getElementById("nie");\nchyba.textContent;', inspect: { chyba: "chyba" } },
    ] }), 0)
    expect(snapshot.values.chyba.type).toBe("null")
    expect(snapshot.error).toMatchObject({ name: "TypeError", message: expect.stringContaining("null"), line: 2 })
    expect(domResultRows(before, snapshot).at(-1)).toMatchObject({ label: "TypeError", failure: true })
  })
})

describe("Zobrazený JavaScript F4", () => {
  it.each([
    ["3.3 C Rozhrania", rozhrania], ["3.6 Operácie", operacie],
    ["Inertný vstup", xss],
    ["3.7 A Poslucháči", posluchaci], ["3.7 B Cesta", cesta], ["3.7 C Delegovanie", delegovanie],
    ["Registrácie", registracie],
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
      .toEqual(["tlacidlo", "vnutorny", "tlacidlo vonkajsi"])
  })
})

describe("Interaktívne DOM scény", () => {
  it("odčíta členy z natívneho prototypu tlačidla a reťaz Text", () => {
    const { snapshot } = renderDom(rozhrania, 0)
    expect(snapshot.prototype?.layers).toEqual([
      { name: "EventTarget", members: ["addEventListener"] },
      { name: "Node", members: ["appendChild"] },
      { name: "Element", members: ["classList"] },
      { name: "HTMLElement", members: ["click"] },
      { name: "HTMLButtonElement", members: ["disabled"] },
    ])
    const text = renderDom(rozhrania, 1).snapshot
    expect(text.prototype?.layers.map(({ name }) => name)).toEqual(["EventTarget", "Node", "CharacterData", "Text"])
    expect(text.values.classList.text).toBe("false")
  })

  const ulohy = () => Array.from(document.querySelectorAll("#zoznam > li"), (li) => li.textContent)

  it("vloženie pripojeného prvku ho presunie, kópia je samostatná a odstránený prvok ostane v premennej", () => {
    const nova = (step: number) => {
      const { snapshot } = renderDom(operacie, step)
      return snapshot.nodes.find(({ id }) => id === snapshot.values.nova.nodes[0])
    }
    const order = [0, 1, 2, 3, 4].map((step) => [nova(step)?.connected, ulohy().join(", ")])
    expect(order).toEqual([
      [false, "Upratať, Nakúpiť"],
      [true, "Upratať, Nakúpiť, Učiť sa DOM"],
      [true, "Učiť sa DOM, Upratať, Nakúpiť"],
      [true, "Upratať, Učiť sa DOM, Nakúpiť"],
      [true, "Upratať, Učiť sa DOM, Nakúpiť, Učiť sa DOM"],
    ])
    nova(5)
    expect(Array.from(document.querySelectorAll("#zoznam > li"), (li) => li.className)).toEqual(["", "hotova", "", ""])
    expect(nova(6)).toMatchObject({ connected: false, attrs: { class: "hotova" } })
    expect(ulohy()).toEqual(["Upratať", "Nakúpiť", "Učiť sa DOM"])
  })

  it("úlohy pridané na začiatok aj na koniec ostanú v každom kroku na svojom mieste", async () => {
    const { replies } = renderDom(operacie, 8)
    const text = document.querySelector<HTMLInputElement>("#text")!
    const add = (value: string, id: string) => {
      text.value = value
      document.querySelector<HTMLButtonElement>(id)!.click()
    }
    add("<b>Prvá</b>", "#hore")
    add("Posledná", "#dole")
    document.querySelector<HTMLElement>("#zoznam > li")!.click()
    await vi.waitFor(() => expect(replies.at(-1)?.type).toBe("mutation"))
    const event = replies.at(-1)
    if (event?.type !== "mutation") throw new Error("Chýba mutácia")
    expect(event.added).toEqual({ start: '<li class="hotova">&lt;b&gt;Prvá&lt;/b&gt;</li>', end: "<li>Posledná</li>" })

    const plain = operacie.steps.map((_, step) => domStepRows(renderDom(operacie, step), { result: [] }).rows.length)
    operacie.steps.forEach((meta, step) => {
      const again = renderDom(operacie, step, false, event.added)
      expect(ulohy()[0], meta.title).toBe("<b>Prvá</b>")
      expect(ulohy().at(-1), meta.title).toBe("Posledná")
      expect(domStepRows(again, { result: [] }).rows, meta.title).toHaveLength(plain[step])
    })
    document.querySelector<HTMLElement>("#zoznam > li:last-child")!.click()
    document.querySelector<HTMLButtonElement>("#vymaz")!.click()
    expect(ulohy()).toEqual(["Upratať", "Nakúpiť", "Učiť sa DOM"])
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
    const { replies } = renderDom(domSceneFixture, 0)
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
      const { snapshot } = renderDom(registracie, step)
      return snapshot.nodes.find((node) => node.nodeName === "BUTTON")?.listeners ?? 0
    })
    expect(counts).toEqual([1, 1, 1, 0, 2, 0, 1])
    expect(renderDom(registracie, 6).snapshot.event).toMatchObject({ type: "hotovo", detail: "Uložené" })
  })

  it("číta reálne fázy a zastaví šírenie v cieli", () => {
    const phases = [0, 1, 2, 3, 4].map((step) => renderDom(cesta, step).snapshot.event?.visits.map(({ phase }) => phase))
    expect(phases).toEqual([[2], [2, 3, 3], [2, 3, 3], [1, 2, 3, 3], [1, 2, 2]])
    const { snapshot } = renderDom(cesta, 4)
    expect(snapshot.event?.path.slice(0, 3)).toEqual(["<button#tlacidlo>", "<div#vnutorny>", "<div#vonkajsi>"])
    expect(snapshot.values.Poradie.text).toContain("1. vonkajsi (dole) · 2. tlacidlo (cieľ)")
  })

  it("poslucháči reagujú na klik, písanie a klávesy a po odobratí mlčia", () => {
    const text = (selector: string) => document.querySelector(selector)?.textContent
    const click = () => document.querySelector<HTMLButtonElement>("#plus")!.click()
    const key = (value: string) => document.querySelector("#meno")!
      .dispatchEvent(new KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true }))
    renderDom(posluchaci, 4)
    click()
    expect([text("#pocet"), text("#vypis")]).toEqual(["1", "click na prvku plus"])
    const field = document.querySelector<HTMLInputElement>("#meno")!
    field.value = "Eva"
    field.dispatchEvent(new Event("input", { bubbles: true }))
    expect(text("#vypis")).toBe("Ahoj, Eva")
    expect([key("5"), key("a")]).toEqual([false, true])
    key("Escape")
    expect([field.value, text("#vypis")]).toEqual(["", "Vymazané"])
    renderDom(posluchaci, 5)
    click()
    expect([text("#pocet"), text("#vypis")]).toEqual(["0", "click na prvku plus"])
  })

  it("karta udalosti dostane názov klávesy", async () => {
    const { replies } = renderDom(posluchaci, 3)
    document.querySelector("#meno")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
    await vi.waitFor(() => expect(replies.at(-1)).toMatchObject({ type: "mutation", tree: { event: { type: "keydown", key: "Escape", target: "<input#meno>" } } }))
  })

  it("nová úloha reaguje až na spoločného poslucháča zoznamu", () => {
    const last = () => document.querySelector<HTMLElement>("#zoznam > li:last-child")!
    renderDom(delegovanie, 1)
    last().click()
    expect(last().className).toBe("")
    renderDom(delegovanie, 2)
    document.querySelector<HTMLButtonElement>("#pridat")!.click()
    last().click()
    document.querySelector<HTMLElement>("#zoznam > li")!.click()
    expect(Array.from(document.querySelectorAll("#zoznam > li"), (li) => li.className)).toEqual(["hotova", "", "", "hotova"])
  })
})
