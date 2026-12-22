// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { findStepScene, revealStep } from "@/components/shell/step-link/reveal-step"
import { useStepLink } from "@/components/shell/step-link/use-step-link"

const scroll = vi.fn()

function scene(id: string, count = 5) {
  const el = document.createElement("div")
  el.dataset.stepScene = id
  el.dataset.stepCount = String(count)
  document.body.append(el)
  return el
}

beforeEach(() => {
  Element.prototype.scrollIntoView = scroll
})
afterEach(() => {
  cleanup()
  document.body.replaceChildren()
  window.history.replaceState(null, "", "/")
  scroll.mockClear()
})

describe("odkaz na krok", () => {
  it("nájde scénu podľa hashu", () => {
    scene("a", 3)
    const second = scene("a-polia")
    expect(findStepScene("#krok-a-polia-2")).toBe(second)
    expect(findStepScene("#krok-a-4")).toBeUndefined()
    expect(findStepScene("#kviz-a")).toBeUndefined()
  })

  it("posunie na scénu bez animácie a presunie fokus", () => {
    const el = scene("b")
    revealStep("#krok-b-2")()
    expect(scroll).toHaveBeenCalledWith({ block: "start", behavior: "instant" })
    expect(document.activeElement).toBe(el)
  })

  it("počká na scénu, ktorá sa pripojí neskôr, a po vstupe používateľa prestane", async () => {
    const stop = revealStep("#krok-c-2")
    scene("c")
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(scroll).toHaveBeenCalledTimes(1)
    stop()
    revealStep("#krok-d-2")
    window.dispatchEvent(new Event("wheel"))
    scene("d")
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(scroll).toHaveBeenCalledTimes(1)
  })

  it("posúva po načítaní a po hashchange, nie po replaceState", () => {
    scene("a")
    window.history.replaceState(null, "", "/x/#krok-a-2")
    renderHook(() => useStepLink("/x/"))
    expect(scroll).toHaveBeenCalledTimes(1)
    window.history.replaceState(null, "", "/x/#krok-a-3")
    expect(scroll).toHaveBeenCalledTimes(1)
    window.dispatchEvent(new HashChangeEvent("hashchange"))
    expect(scroll).toHaveBeenCalledTimes(2)
  })

  it("po návrate v histórii polohu neprepisuje", () => {
    scene("a")
    const { rerender } = renderHook(({ path }) => useStepLink(path), { initialProps: { path: "/x/" } })
    window.history.replaceState(null, "", "/y/#krok-a-2")
    window.dispatchEvent(new PopStateEvent("popstate"))
    rerender({ path: "/y/" })
    expect(scroll).not.toHaveBeenCalled()
  })
})
