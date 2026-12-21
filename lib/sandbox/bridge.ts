import {
  replySchema,
  type Reply,
  type RequestInput,
  type Response,
} from "./protocol"

/** Predvolený limit čakania na odpoveď iframe (ms). */
export const DEFAULT_TIMEOUT_MS = 3000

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

export type BridgeOptions = {
  /** Okno iframe, resp. funkcia ho vracajúca (iframe nemusí byť ešte pripojený). */
  target: TargetWindow | (() => TargetWindow | null)
  /** Okno rodiča, na ktorom počúvame (predvolene `window`). */
  host?: ListenerHost
  timeoutMs?: number
  /** Volá sa pri správach bez čakajúcej požiadavky (`ready`, `error` bez `id`). */
  onEvent?: (reply: Reply) => void
}

export type Bridge = {
  /** Pošle správu a vráti odpoveď s rovnakým `id`; po vypršaní limitu odmietne. */
  request(message: RequestInput): Promise<Response>
  /** Odpojí poslucháča a odmietne čakajúce požiadavky. */
  dispose(): void
}

type Pending = {
  resolve: (r: Response) => void
  reject: (e: Error) => void
  timer: ReturnType<typeof setTimeout>
}

/**
 * Vytvorí rodičovskú stranu mosta: posiela požiadavky do iframe a páruje odpovede podľa `id`.
 * Správy z iných zdrojov než `target` ignoruje a prichádzajúce dáta validuje cez zod schémy.
 */
export function createBridge(options: BridgeOptions): Bridge {
  const host: ListenerHost = options.host ?? window
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const pending = new Map<string, Pending>()
  let counter = 0

  const getTarget = () =>
    typeof options.target === "function" ? options.target() : options.target

  const settle = (id: string, fn: (p: Pending) => void) => {
    const p = pending.get(id)
    if (!p) return
    pending.delete(id)
    clearTimeout(p.timer)
    fn(p)
  }

  const onMessage = (e: MessageEvent) => {
    const target = getTarget()
    if (!target || e.source !== target) return
    const parsed = replySchema.safeParse(e.data)
    if (!parsed.success) return
    const reply = parsed.data
    if (reply.type === "result" || reply.type === "changes") {
      settle(reply.id, (p) => p.resolve(reply))
    } else if (
      reply.type === "error" &&
      reply.id !== undefined &&
      pending.has(reply.id)
    ) {
      settle(reply.id, (p) => p.reject(new Error(reply.message)))
    } else {
      options.onEvent?.(reply)
    }
  }
  host.addEventListener("message", onMessage)

  return {
    request(message) {
      const target = getTarget()
      if (!target) return Promise.reject(new Error("Iframe nie je pripravený"))
      const id = `m${++counter}`
      return new Promise<Response>((resolve, reject) => {
        const timer = setTimeout(
          () =>
            settle(id, (p) =>
              p.reject(new Error(`Vypršal limit odpovede (${message.type})`))
            ),
          timeoutMs
        )
        pending.set(id, { resolve, reject, timer })
        // Iframe má nepriehľadný origin, preto cieľový origin nemožno zúžiť.
        target.postMessage({ ...message, id }, "*")
      })
    },
    dispose() {
      host.removeEventListener("message", onMessage)
      for (const id of [...pending.keys()])
        settle(id, (p) => p.reject(new Error("Most bol zrušený")))
    },
  }
}
