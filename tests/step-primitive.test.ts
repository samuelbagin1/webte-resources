// @vitest-environment jsdom
import { checkDirection, checkServer, mount } from "@ui-sdk/core/testing"
import { describe, expect, it } from "vitest"

import { stepPlayer } from "@/components/learn/step-player/primitive"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}
globalThis.__UI_SDK_STRICT__ = true

const markup = `<root aria-label="Scéna">
  <step value="a" index="0" title="A">A</step>
  <step value="b" index="1" title="B">B</step>
  <step value="c" index="2" title="C">C</step>
  <prev aria-label="Späť">‹</prev><next aria-label="Ďalej">›</next>
</root>`

const open = () => mount(stepPlayer, { count: 3 }, markup)

type View = ReturnType<typeof open>

function part(
  view: View,
  slot: Parameters<View["part"]>[0],
  key?: string
): HTMLElement {
  const el = view.part(slot, key)
  if (!el) throw new Error(`Chýba časť ${slot}`)
  return el
}

describe("stepPlayer primitive", () => {
  it("prvý krok má aria-current a jediný tab stop, ostatné nie", () => {
    const view = open()
    try {
      expect(part(view, "step", "a").getAttribute("aria-current")).toBe("step")
      expect(part(view, "step", "b").getAttribute("aria-current")).toBeNull()
      expect(part(view, "step", "a").getAttribute("tabindex")).toBe("0")
      expect(part(view, "step", "b").getAttribute("tabindex")).toBe("-1")
    } finally {
      view.unmount()
    }
  })

  it("Ďalší posúva krok a hlási zmenu s dôvodom", async () => {
    const view = open()
    try {
      await view.click(part(view, "next"))
      expect(view.state.value).toBe(1)
      expect(view.changes.at(-1)).toMatchObject({
        key: "value",
        reason: "press",
      })
      expect(part(view, "step", "b").getAttribute("aria-current")).toBe("step")
    } finally {
      view.unmount()
    }
  })

  it("na prvom kroku je Späť aria-disabled a krok neklesne pod 0", async () => {
    const view = open()
    try {
      expect(part(view, "prev").getAttribute("aria-disabled")).toBe("true")
      await view.click(part(view, "prev"))
      expect(view.state.value).toBe(0)
    } finally {
      view.unmount()
    }
  })

  it("renderuje na serveri a funguje v oboch smeroch", async () => {
    checkServer(stepPlayer, { count: 3 }, markup)
    await checkDirection(stepPlayer, { count: 3 }, markup)
  })
})
