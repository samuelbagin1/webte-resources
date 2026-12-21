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
