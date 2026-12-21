// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { stranka } from "@/content/00-uvod/01-ako-funguje-web.steps"
import type { Reply } from "@/lib/sandbox/protocol"
import { handleHighlight } from "@/lib/sandbox/runtime/handlers/highlight"
import { handleMeasure } from "@/lib/sandbox/runtime/handlers/measure"
import { handlePatchCss } from "@/lib/sandbox/runtime/handlers/patch-css"
import { handleQuery } from "@/lib/sandbox/runtime/handlers/query"
import { handleRender } from "@/lib/sandbox/runtime/handlers/render"
import { handleSetClasses } from "@/lib/sandbox/runtime/handlers/set-classes"
import { cssPath, selectAll } from "@/lib/sandbox/runtime/select"

let sent: Reply[]
const send = (r: Reply) => void sent.push(r)

function render(html: string, css = "") {
  handleRender({ type: "render", id: "r", html, css, tailwind: false }, send)
  sent = []
}

beforeEach(() => {
  sent = []
  document.head.innerHTML = ""
  document.body.innerHTML = ""
})
afterEach(() => vi.useRealTimers())

describe("select", () => {
  it("neplatný selektor vyhodí slovenskú chybu", () => {
    expect(() => selectAll("div[")).toThrow(/Neplatný selektor/)
  })
  it("cssPath je stabilná a jednoznačná", () => {
    render("<div></div><div><p></p><p id='x'></p></div>")
    const el = document.getElementById("x")!
    expect(cssPath(el)).toBe("body > div:nth-child(2) > p:nth-child(2)")
    expect(document.querySelector(cssPath(el))).toBe(el)
    expect(cssPath(document.body)).toBe("body")
  })
})

describe("render", () => {
  it("úplne resetuje dokument", () => {
    render("<p>a</p>", ".a{}")
    render("<b>b</b>", ".b{}")
    expect(document.body.innerHTML).toBe("<b>b</b>")
    expect(document.getElementById("lesson")!.textContent).toBe(".b{}")
  })
  it("spustí skript až po vložení dokumentu a reset zruší obsluhu tlačidla", () => {
    const { html, css, js } = stranka
    const click = () =>
      document.querySelector<HTMLButtonElement>("#pridat")!.click()
    const count = () => document.querySelectorAll("#ulohy > li").length
    for (let i = 0; i < 2; i++) {
      handleRender(
        { type: "render", id: "script", html, css, tailwind: false, js },
        send
      )
      expect(count()).toBe(1)
      click()
      expect(count()).toBe(2)
      expect(document.head.querySelector("script")).toBeNull()
    }
    render(html, css)
    click()
    expect(count()).toBe(1)
  })
})

describe("query", () => {
  it("vráti počet a cesty", () => {
    render("<ul><li></li><li></li></ul>")
    handleQuery({ type: "query", id: "q", selector: "li" }, send)
    expect(sent[0]).toEqual({
      type: "result",
      id: "q",
      count: 2,
      paths: [
        "body > ul:nth-child(1) > li:nth-child(1)",
        "body > ul:nth-child(1) > li:nth-child(2)",
      ],
    })
  })
  it("neplatný selektor vyhodí chybu", () => {
    expect(() =>
      handleQuery({ type: "query", id: "q", selector: "li[" }, send)
    ).toThrow(/Neplatný selektor/)
  })
})

describe("set-classes", () => {
  it("nahradí triedy, nepridáva", async () => {
    render("<div class='a b'></div><p></p>")
    await handleSetClasses(
      { type: "set-classes", id: "s", map: { div: "p-5 w-1", p: "x" } },
      send
    )
    expect(document.querySelector("div")!.className).toBe("p-5 w-1")
    expect(document.querySelector("p")!.className).toBe("x")
    expect(sent[0]).toEqual({ type: "result", id: "s" })
  })
  it("so sledovaním vráti zmeny", async () => {
    render("<div style='padding-left: 0px'></div>")
    await handleSetClasses(
      {
        type: "set-classes",
        id: "s",
        map: { div: "c" },
        watch: { selector: "div", props: ["padding-left"] },
      },
      send
    )
    // Triedy bez štýlov nezmenia hodnoty, zmeny sú teda prázdne.
    expect(sent[0]).toEqual({ type: "changes", id: "s", items: [] })
  })
})

describe("patch-css so sledovaním", () => {
  it("vráti iba zmenené hodnoty", async () => {
    render("<div class='k'></div>", ".k{padding-left:0px}")
    await handlePatchCss(
      {
        type: "patch-css",
        id: "p",
        css: ".k{padding-left:20px}",
        watch: { selector: ".k", props: ["padding-left", "color"] },
      },
      send
    )
    const reply = sent[0]
    expect(reply.type).toBe("changes")
    if (reply.type === "changes")
      expect(reply.items).toEqual([
        { selector: ".k", prop: "padding-left", before: "0px", after: "20px" },
      ])
  })
  it("bez renderu odmietne s chybou", async () => {
    await expect(
      handlePatchCss({ type: "patch-css", id: "p", css: "" }, send)
    ).rejects.toThrow(/render/)
  })
})

describe("highlight", () => {
  it("označí prvky, po uplynutí času zruší, ms 0 zruší hneď", () => {
    vi.useFakeTimers()
    render("<p></p><p></p>")
    const msg = {
      type: "highlight",
      id: "h",
      selector: "p",
      tone: "target",
    } as const
    handleHighlight({ ...msg, ms: 500 }, send)
    expect(sent[0]).toEqual({ type: "result", id: "h", count: 2 })
    expect(document.querySelectorAll("[data-sbx-hl=target]")).toHaveLength(2)
    expect(document.getElementById("sandbox-highlight")!.textContent).toContain(
      "prefers-reduced-motion"
    )
    vi.advanceTimersByTime(600)
    expect(document.querySelectorAll("[data-sbx-hl]")).toHaveLength(0)
    handleHighlight({ ...msg, ms: 500 }, send)
    handleHighlight({ ...msg, ms: 0 }, send)
    expect(document.querySelectorAll("[data-sbx-hl]")).toHaveLength(0)
  })
})

describe("measure", () => {
  it("prepočíta content z border-boxu a vráti hrúbky", () => {
    render(
      "<div style='padding:20px;border:2px solid;margin:5px 6px 7px 8px'></div>"
    )
    const el = document.querySelector("div")!
    el.getBoundingClientRect = () =>
      ({ x: 8, y: 5, width: 244, height: 84, top: 5, left: 8 }) as DOMRect
    handleMeasure({ type: "measure", id: "m", selector: "div" }, send)
    const reply = sent[0]
    expect(reply.type).toBe("result")
    if (reply.type !== "result") return
    const box = reply.boxes![0]
    expect(box.padding).toEqual({ top: 20, right: 20, bottom: 20, left: 20 })
    expect(box.border.left).toBe(2)
    expect(box.margin).toEqual({ top: 5, right: 6, bottom: 7, left: 8 })
    expect(box.content).toEqual({ w: 200, h: 40 })
    expect(box.rect).toEqual({ x: 8, y: 5, w: 244, h: 84 })
  })
})

describe("úpravy a atribúty", () => {
  it("from ráta zmeny voči zadanému stavu a náhľad nechá v novom", async () => {
    render("<div class='k'></div>", ".k{padding-left:40px}")
    await handlePatchCss(
      {
        type: "patch-css",
        id: "p",
        css: ".k{padding-left:8px}",
        from: ".k{padding-left:20px}",
        watch: [{ selector: ".k", props: ["padding-left"] }],
      },
      send
    )
    expect(sent[0]).toMatchObject({
      items: [{ prop: "padding-left", before: "20px", after: "8px" }],
    })
    expect(document.getElementById("lesson")!.textContent).toContain("8px")
  })
  it("attrs nastaví a odstráni atribút podľa cesty", async () => {
    render("<p title='a'></p>")
    const path = "body > p:nth-child(1)"
    await handlePatchCss(
      {
        type: "patch-css",
        id: "p",
        css: "",
        attrs: { [path]: { style: "color: green", title: null } },
      },
      send
    )
    const p = document.querySelector("p")!
    expect(p.getAttribute("style")).toBe("color: green")
    expect(p.hasAttribute("title")).toBe(false)
  })
  it("measure vráti vyžiadané vlastnosti", () => {
    render("<div></div>", "div{display:flex}")
    handleMeasure(
      { type: "measure", id: "m", selector: "div", props: ["display"] },
      send
    )
    expect(sent[0]).toMatchObject({ boxes: [{ styles: { display: "flex" } }] })
  })
})
