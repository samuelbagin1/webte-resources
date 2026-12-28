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

describe.each([
  ["Testovanie", "webte:testing", "data-testing"],
  ["Vysvetlenie", "webte:explanations", "data-explanations"],
])("prepínač %s", (name, key, attribute) => {
  const toggle = () => screen.getByRole("switch", { name })

  it("je predvolene zapnutý a vypnutie uloží bez vplyvu na druhý", () => {
    render(<LessonSwitches />)
    expect(toggle().getAttribute("aria-checked")).toBe("true")
    fireEvent.click(toggle())
    expect(toggle().getAttribute("aria-checked")).toBe("false")
    expect(window.localStorage.getItem(key)).toBe("off")
    expect(html.getAttributeNames()).toEqual([attribute])
    expect(screen.getAllByRole("switch", { checked: true })).toHaveLength(1)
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
