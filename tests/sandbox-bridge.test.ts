import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createBridge, type ListenerHost } from "@/lib/sandbox/bridge"
import { createClient } from "@/lib/sandbox/client"

function setup(timeoutMs = 100) {
  let listener: (e: MessageEvent) => void = () => {}
  const host: ListenerHost = {
    addEventListener: (_t, l) => void (listener = l),
    removeEventListener: () => {},
  }
  const sent: { id: string; type: string }[] = []
  const target = {
    postMessage: (m: unknown) =>
      void sent.push(m as { id: string; type: string }),
  }
  const bridge = createBridge({ target, host, timeoutMs })
  const emit = (data: unknown, source: unknown = target) =>
    listener({ data, source } as MessageEvent)
  return { bridge, sent, emit }
}

describe("bridge", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("páruje odpoveď podľa id", async () => {
    const { bridge, sent, emit } = setup()
    const a = bridge.request({ type: "patch-css", css: "" })
    const b = bridge.request({ type: "patch-css", css: "" })
    expect(sent[0].id).not.toBe(sent[1].id)
    emit({ type: "result", id: sent[1].id })
    emit({ type: "changes", id: sent[0].id, items: [] })
    expect((await b).type).toBe("result")
    expect((await a).type).toBe("changes")
  })

  it("ignoruje správy z iného zdroja a neplatné správy", async () => {
    const { bridge, sent, emit } = setup()
    const p = bridge.request({ type: "patch-css", css: "" })
    emit({ type: "result", id: sent[0].id }, {})
    emit({ garbage: true })
    emit({ type: "result", id: sent[0].id })
    expect((await p).type).toBe("result")
  })

  it("odmietne po vypršaní limitu", async () => {
    const { bridge } = setup(50)
    const p = bridge.request({ type: "patch-css", css: "" })
    const assertion = expect(p).rejects.toThrow(/limit/)
    vi.advanceTimersByTime(60)
    await assertion
  })

  it("požiadavka môže mať vlastný, dlhší limit", async () => {
    const { bridge, sent, emit } = setup(50)
    const pending = bridge.request({ type: "query", selector: "a" }, 200)
    vi.advanceTimersByTime(150)
    emit({ type: "result", id: sent[0].id, count: 1 })
    await expect(pending).resolves.toMatchObject({ count: 1 })
  })

  it("error s id odmietne požiadavku", async () => {
    const { bridge, sent, emit } = setup()
    const p = bridge.request({ type: "patch-css", css: "" })
    emit({ type: "error", id: sent[0].id, message: "zle" })
    await expect(p).rejects.toThrow("zle")
  })
})

describe("bridge odbery a klient", () => {
  it("doručí click a size odberateľom a odhlásenie funguje", () => {
    const { bridge, emit } = setup()
    const got: string[] = []
    const off = bridge.subscribe((e) => got.push(e.type))
    emit({ type: "click", path: "body" })
    emit({ type: "size", w: 1, h: 2 })
    off()
    emit({ type: "size", w: 3, h: 4 })
    expect(got).toEqual(["click", "size"])
  })

  it("doručí aj scroll odberateľom", () => {
    const { bridge, emit } = setup()
    const got: string[] = []
    bridge.subscribe((e) => got.push(e.type))
    emit({ type: "scroll" })
    expect(got).toEqual(["scroll"])
  })

  it("klient vracia typované odpovede", async () => {
    const { bridge, sent, emit } = setup()
    const client = createClient(bridge)
    const reply = async (data: object, call: () => Promise<unknown>) => {
      const p = call()
      emit({ ...data, id: sent[sent.length - 1].id })
      return p
    }
    expect(
      await reply({ type: "result", count: 2, paths: ["a", "b"] }, () =>
        client.query("li")
      )
    ).toEqual({ count: 2, paths: ["a", "b"] })
    expect(
      await reply({ type: "result", count: 3 }, () =>
        client.highlight("li", "target", 100)
      )
    ).toBe(3)
    expect(
      await reply({ type: "changes", items: [] }, () =>
        client.setClasses({ a: "b" })
      )
    ).toEqual([])
    expect(
      await reply({ type: "result", boxes: [] }, () => client.measure("a"))
    ).toEqual([])
    expect(sent.map((m) => m.type)).toEqual([
      "query",
      "highlight",
      "set-classes",
      "measure",
    ])
  })

  it("klient prenesie chybu z iframe", async () => {
    const { bridge, sent, emit } = setup()
    const p = createClient(bridge).query("[")
    emit({ type: "error", id: sent[0].id, message: "Neplatný selektor: [" })
    await expect(p).rejects.toThrow("Neplatný selektor")
  })
})
