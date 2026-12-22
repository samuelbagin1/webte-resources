// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"

import type { Reply } from "@/lib/sandbox/protocol"
import { installEvents } from "@/lib/sandbox/runtime/events"

afterEach(() => vi.unstubAllGlobals())

describe("udalosti z iframe", () => {
  it("pošle rozmer dokumentu a pri kliknutí cestu prvku", () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      }
    )
    document.body.innerHTML = '<p>a</p><a href="#x">b</a>'
    const sent: Reply[] = []
    installEvents((r) => sent.push(r))
    expect(sent).toEqual([{ type: "size", w: 0, h: 0 }])

    const click = new MouseEvent("click", { bubbles: true, cancelable: true })
    document.querySelector("a")!.dispatchEvent(click)
    // Odkaz v náhľade nesmie odísť z dokumentu.
    expect(click.defaultPrevented).toBe(true)
    expect(sent[1]).toEqual({ type: "click", path: "body > a:nth-child(2)" })
  })

  it("rozmer hlási znova iba po zmene", () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
      }
    )
    document.body.innerHTML = "<p>a</p>"
    const sent: Reply[] = []
    const report = installEvents((r) => sent.push(r))
    report()
    expect(sent).toHaveLength(1)
  })

  it("posun dokumentu aj vnútorného prvku ohlási raz za snímku", () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
      }
    )
    const frames: (() => void)[] = []
    vi.stubGlobal("requestAnimationFrame", (f: () => void) => frames.push(f))
    document.body.innerHTML = "<div></div>"
    const sent: Reply[] = []
    installEvents((r) => sent.push(r))
    const inner = document.querySelector("div")!
    inner.dispatchEvent(new Event("scroll"))
    inner.dispatchEvent(new Event("scroll"))
    frames.forEach((f) => f())
    expect(sent.filter((r) => r.type === "scroll")).toHaveLength(1)
  })
})

describe("predvolené akcie v náhľade", () => {
  it("zachová natívne kontroly vrátane preklopenia z labelu", () => {
    document.body.innerHTML = `
      <label id="label">Voľba <input type="checkbox"></label>
      <input type="radio" name="skupina">
      <select><option>HTML</option><option>CSS</option></select>
      <details><summary>Viac</summary>Obsah</details>`
    const sent: Reply[] = []
    installEvents((reply) => sent.push(reply), false)
    const checkbox = document.querySelector<HTMLInputElement>("input[type=checkbox]")!
    const radio = document.querySelector<HTMLInputElement>("input[type=radio]")!
    const details = document.querySelector("details")!
    document.querySelector<HTMLElement>("#label")!.click()
    expect(checkbox.checked).toBe(true)
    checkbox.click()
    expect(checkbox.checked).toBe(false)
    radio.click()
    expect(radio.checked).toBe(true)
    details.querySelector("summary")!.click()
    expect(details.open).toBe(true)
    const click = new MouseEvent("click", { bubbles: true, cancelable: true })
    expect(document.querySelector("select")!.dispatchEvent(click)).toBe(true)
    expect(sent.some((reply) => reply.type === "click" && reply.path.endsWith(":nth-child(1)"))).toBe(true)
  })

  it("zruší aktiváciu potomka odkazu, mapy, SVG odkazu a pomocné kliknutie", () => {
    document.body.innerHTML = `
      <a href="#detail"><span>Detail</span></a>
      <a>Bez navigácie</a><map><area href="#oblast"></map>
      <svg><a xlink:href="#vektor"><circle r="4"/></a></svg>`
    const sent: Reply[] = []
    installEvents((reply) => sent.push(reply), false)
    for (const selector of ["span", "area", "circle"]) {
      const click = new MouseEvent("click", { bubbles: true, cancelable: true })
      const target = document.querySelector(selector)!
      // Zrušenie navigácie aj vtedy, keď ukážka zastaví bublanie.
      target.addEventListener("click", (event) => event.stopPropagation(), { once: true })
      expect(target.dispatchEvent(click)).toBe(false)
    }
    const aux = new MouseEvent("auxclick", { button: 1, bubbles: true, cancelable: true })
    expect(document.querySelector("span")!.dispatchEvent(aux)).toBe(false)
    const placeholder = document.querySelector("a:not([href])")!
    expect(placeholder.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))).toBe(true)
    expect(sent.filter((reply) => reply.type === "click")).toHaveLength(4)
  })

  it("zruší odoslanie formulára a ponechá udalosti tlačidla", () => {
    document.body.innerHTML = '<form><button type="submit">Odošli</button><button type="reset">Vynuluj</button><input value="prvá"></form>'
    const form = document.querySelector("form")!
    const submit = vi.fn<(event: Event) => void>()
    form.addEventListener("submit", submit)
    installEvents(() => {}, false)
    form.querySelector<HTMLButtonElement>("[type=submit]")!.click()
    form.requestSubmit()
    expect(submit).toHaveBeenCalledTimes(2)
    expect(submit.mock.calls.map(([event]) => event.defaultPrevented)).toEqual([true, true])
    const input = form.querySelector("input")!
    input.value = "druhá"
    form.querySelector<HTMLButtonElement>("[type=reset]")!.click()
    expect(input.value).toBe("prvá")
  })
})
