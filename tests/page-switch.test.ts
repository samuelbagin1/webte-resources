// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"

import { createSwitchStore, explanationsSwitch, PAGE_SWITCH_SCRIPT, sidebarSwitch, testingSwitch, type SwitchStorage } from "@/lib/page-switch"

const KEY = "webte:voľba"

function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const storage: SwitchStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  }
  return { data, storage }
}

describe("voľba nad úložiskom", () => {
  it("bez záznamu je zapnuté a ukladá iba vypnutie", () => {
    const { data, storage } = memory()
    const apply = vi.fn()
    const store = createSwitchStore(KEY, () => storage, apply)
    expect(store.enabled()).toBe(true)
    store.set(false)
    expect(data.get(KEY)).toBe("off")
    expect(store.enabled()).toBe(false)
    expect(apply).toHaveBeenLastCalledWith(false)
    store.set(true)
    expect(data.has(KEY)).toBe(false)
    expect(apply).toHaveBeenLastCalledWith(true)
  })

  it("po zmene v inej karte prenesie stav a ohlási ho", () => {
    const { data, storage } = memory()
    const apply = vi.fn()
    const listener = vi.fn()
    const store = createSwitchStore(KEY, () => storage, apply)
    store.subscribe(listener)
    data.set(KEY, "off")
    store.sync()
    expect(apply).toHaveBeenLastCalledWith(false)
    expect(listener).toHaveBeenCalledOnce()
  })

  it("pri zakázanom úložisku platí voľba do zatvorenia stránky", () => {
    const store = createSwitchStore(KEY, () => {
      throw new DOMException("blocked", "SecurityError")
    }, vi.fn())
    expect(store.enabled()).toBe(true)
    store.set(false)
    expect(store.enabled()).toBe(false)
    store.set(true)
    expect(store.enabled()).toBe(true)
  })

  it.each([
    [testingSwitch, "data-testing"],
    [explanationsSwitch, "data-explanations"],
    [sidebarSwitch, "data-sidebar-open"],
  ])("$key: skript pred prvým vykreslením nastaví iba svoj atribút", (store, attribute) => {
    const html = document.documentElement
    const run = () => new Function(PAGE_SWITCH_SCRIPT)()
    run()
    expect(html.getAttributeNames()).toEqual([])
    window.localStorage.setItem(store.key, "off")
    run()
    expect(html.getAttributeNames()).toEqual([attribute])
    expect(html.getAttribute(attribute)).toBe("off")
    store.set(true)
    expect(html.getAttributeNames()).toEqual([])
    expect(window.localStorage.length).toBe(0)
  })
})
