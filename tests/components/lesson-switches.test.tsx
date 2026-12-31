// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { LessonSwitches } from "@/components/shell/switches/lesson-switches"

const html = document.documentElement

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  for (const name of html.getAttributeNames()) html.removeAttribute(name)
})

describe("prepínač Vysvetlenie", () => {
  const key = "webte:explanations"
  const attribute = "data-explanations"
  const toggle = () => screen.getByRole("switch", { name: "Vysvetlenie" })

  it("je jediný, predvolene zapnutý a vypnutie uloží", () => {
    render(<LessonSwitches />)
    expect(toggle().getAttribute("aria-checked")).toBe("true")
    fireEvent.click(toggle())
    expect(toggle().getAttribute("aria-checked")).toBe("false")
    expect(window.localStorage.getItem(key)).toBe("off")
    expect(html.getAttributeNames()).toEqual([attribute])
    expect(screen.getAllByRole("switch")).toHaveLength(1)
  })

  it("prevezme zmenu z inej karty", () => {
    render(<LessonSwitches />)
    act(() => {
      window.localStorage.setItem(key, "off")
      window.dispatchEvent(new StorageEvent("storage", { key }))
    })
    expect(toggle().getAttribute("aria-checked")).toBe("false")
    expect(html.getAttribute(attribute)).toBe("off")
  })
})
