// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"

import { createTestingStore, TESTING_KEY, TESTING_SCRIPT, type TestingStorage } from "@/lib/testing"

function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const storage: TestingStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  }
  return { data, storage }
}

describe("voľba testovania", () => {
  it("bez záznamu je zapnuté a ukladá iba vypnutie", () => {
    const { data, storage } = memory()
    const apply = vi.fn()
    const store = createTestingStore(() => storage, apply)
    expect(store.enabled()).toBe(true)
    store.set(false)
    expect(data.get(TESTING_KEY)).toBe("off")
    expect(store.enabled()).toBe(false)
    expect(apply).toHaveBeenLastCalledWith(false)
    store.set(true)
    expect(data.has(TESTING_KEY)).toBe(false)
    expect(apply).toHaveBeenLastCalledWith(true)
  })

  it("po zmene v inej karte prenesie stav a ohlási ho", () => {
    const { data, storage } = memory()
    const apply = vi.fn()
    const listener = vi.fn()
    const store = createTestingStore(() => storage, apply)
    store.subscribe(listener)
    data.set(TESTING_KEY, "off")
    store.sync()
    expect(apply).toHaveBeenLastCalledWith(false)
    expect(listener).toHaveBeenCalledOnce()
  })

  it("pri zakázanom úložisku platí voľba do zatvorenia stránky", () => {
    const store = createTestingStore(() => {
      throw new DOMException("blocked", "SecurityError")
    }, vi.fn())
    expect(store.enabled()).toBe(true)
    store.set(false)
    expect(store.enabled()).toBe(false)
    store.set(true)
    expect(store.enabled()).toBe(true)
  })

  it("skript pred prvým vykreslením nastaví atribút iba pri uloženom vypnutí", () => {
    const run = () => new Function(TESTING_SCRIPT)()
    run()
    expect(document.documentElement.hasAttribute("data-testing")).toBe(false)
    window.localStorage.setItem(TESTING_KEY, "off")
    run()
    expect(document.documentElement.getAttribute("data-testing")).toBe("off")
    window.localStorage.clear()
    document.documentElement.removeAttribute("data-testing")
  })
})
