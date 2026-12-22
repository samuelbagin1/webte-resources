// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { TestingSwitch } from "@/components/shell/testing/testing-switch"
import { TESTING_KEY } from "@/lib/testing"

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  document.documentElement.removeAttribute("data-testing")
})

const mount = () => render(<TestingSwitch />)

describe("prepínač testovania", () => {
  it("má rolu switch, predvolene je zapnutý a vypnutie uloží", () => {
    mount()
    const toggle = screen.getByRole("switch", { name: "Testovanie" })
    expect(toggle.getAttribute("aria-checked")).toBe("true")
    fireEvent.click(toggle)
    expect(toggle.getAttribute("aria-checked")).toBe("false")
    expect(window.localStorage.getItem(TESTING_KEY)).toBe("off")
    expect(document.documentElement.getAttribute("data-testing")).toBe("off")
  })

  it("prevezme zmenu z inej karty", () => {
    mount()
    act(() => {
      window.localStorage.setItem(TESTING_KEY, "off")
      window.dispatchEvent(new StorageEvent("storage", { key: TESTING_KEY }))
    })
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false")
    expect(document.documentElement.getAttribute("data-testing")).toBe("off")
  })
})
