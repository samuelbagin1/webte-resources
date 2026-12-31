import {
  replySchema,
  type Reply,
  type RequestInput,
  type Response,
  type SandboxEvent,
} from "./protocol"

/** Predvolený limit čakania na odpoveď iframe (ms). */
export const DEFAULT_TIMEOUT_MS = 3000

/** Limit pre prehratie DOM scény (ms): na vyťaženom počítači sa oneskorená odpoveď ešte použije. */
export const DOM_RENDER_TIMEOUT_MS = 30_000

/** Minimálne rozhranie okna, ktoré most potrebuje (uľahčuje testovanie). */
export type TargetWindow = {
  postMessage(message: unknown, targetOrigin: string): void
}

/** Minimálne rozhranie rodičovského okna na počúvanie správ. */
export type ListenerHost = {
  addEventListener(type: "message", listener: (e: MessageEvent) => void): void
  removeEventListener(
    type: "message",
    listener: (e: MessageEvent) => void
  ): void
}

/** Voľby mosta: cieľové okno, okno rodiča a časový limit. */
export type BridgeOptions = {
  /** Okno iframe, resp. funkcia ho vracajúca (iframe nemusí byť ešte pripojený). */
  target: TargetWindow | (() => TargetWindow | null)
  /** Okno rodiča, na ktorom počúvame (predvolene `window`). */
  host?: ListenerHost
  timeoutMs?: number
  /** Volá sa pri správach bez čakajúcej požiadavky (`ready`, `error` bez `id`). */
  onEvent?: (reply: Reply) => void
}

/** Most medzi stránkou a iframe. */
export type Bridge = {
  /** Pošle správu a vráti odpoveď s rovnakým `id`; po vypršaní limitu (predvolene limit mosta) odmietne. */
  request(message: RequestInput, limitMs?: number): Promise<Response>
  /** Prihlási odber nepožadovaných správ (`ready`, `click`, `size`); vráti funkciu na odhlásenie. */
  subscribe(listener: (event: SandboxEvent) => void): () => void
  /** Odpojí poslucháča a odmietne čakajúce požiadavky. */
  dispose(): void
}

type Pending = {
  resolve: (r: Response) => void
  reject: (e: Error) => void
  timer: ReturnType<typeof setTimeout>
}

/** Čakajúce požiadavky podľa `id`; `settle` ich vyberie a zruší časovač. */
function createPendingStore() {
  const pending = new Map<string, Pending>()
  return {
    has: (id: string) => pending.has(id),
    add: (id: string, p: Pending) => void pending.set(id, p),
    ids: () => [...pending.keys()],
    settle(id: string, fn: (p: Pending) => void) {
      const p = pending.get(id)
      if (!p) return
      pending.delete(id)
      clearTimeout(p.timer)
      fn(p)
    },
  }
}

const isEvent = (reply: Reply): reply is SandboxEvent =>
  ["ready", "click", "size", "scroll", "mutation"].includes(reply.type)

/**
 * Vytvorí rodičovskú stranu mosta: posiela požiadavky do iframe a páruje odpovede podľa `id`.
 * Správy z iných zdrojov než `target` ignoruje a prichádzajúce dáta validuje cez schémy protokolu.
 */
export function createBridge(options: BridgeOptions): Bridge {
  const host: ListenerHost = options.host ?? window
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const store = createPendingStore()
  const listeners = new Set<(event: SandboxEvent) => void>()
  let counter = 0

  const getTarget = () =>
    typeof options.target === "function" ? options.target() : options.target

  const route = (reply: Reply) => {
    if (reply.type === "result" || reply.type === "changes") {
      store.settle(reply.id, (p) => p.resolve(reply))
    } else if (reply.type === "error" && reply.id && store.has(reply.id)) {
      store.settle(reply.id, (p) => p.reject(new Error(reply.message)))
    } else {
      options.onEvent?.(reply)
      if (isEvent(reply)) listeners.forEach((l) => l(reply))
    }
  }

  const onMessage = (e: MessageEvent) => {
    const target = getTarget()
    if (!target || e.source !== target) return
    const parsed = replySchema.safeParse(e.data)
    if (parsed.success) route(parsed.data)
  }
  host.addEventListener("message", onMessage)

  return {
    request(message, limitMs = timeoutMs) {
      const target = getTarget()
      if (!target) return Promise.reject(new Error("Iframe nie je pripravený"))
      const id = `m${++counter}`
      return new Promise<Response>((resolve, reject) => {
        const timer = setTimeout(
          () =>
            store.settle(id, (p) =>
              p.reject(new Error(`Vypršal limit odpovede (${message.type})`))
            ),
          limitMs
        )
        store.add(id, { resolve, reject, timer })
        // Iframe má nepriehľadný origin, preto cieľový origin nemožno zúžiť.
        target.postMessage({ ...message, id }, "*")
      })
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    dispose() {
      host.removeEventListener("message", onMessage)
      listeners.clear()
      for (const id of store.ids())
        store.settle(id, (p) => p.reject(new Error("Most bol zrušený")))
    },
  }
}
