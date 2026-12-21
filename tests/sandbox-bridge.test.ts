import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createBridge, type ListenerHost } from "@/lib/sandbox/bridge"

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

  it("error s id odmietne požiadavku", async () => {
    const { bridge, sent, emit } = setup()
    const p = bridge.request({ type: "patch-css", css: "" })
    emit({ type: "error", id: sent[0].id, message: "zle" })
    await expect(p).rejects.toThrow("zle")
  })
})
