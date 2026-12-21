/** Požiadavka HTTP a jej hlavičky v poradí zápisu. */
export type NetworkRequest = {
  method: string
  path: string
  headers: readonly (readonly [name: string, value: string])[]
  body?: string
}

/** Odpoveď HTTP vrátane tela použitého v simulácii. */
export type NetworkResponse = {
  status: number
  reason: string
  headers: NetworkRequest["headers"]
  body: string
}

/** Kedy a prečo vznikla ďalšia požiadavka, napríklad pri čítaní HTML. */
export type NetworkDependency = { from: string; at: number; reason: string }

/** Jedna výmena. Časy sú v ms od začiatku simulácie, bez DNS a otvorenia spojenia. */
export type NetworkExchange = {
  id: string
  request: NetworkRequest
  start: number
  wait: number
  dependency?: NetworkDependency
} & (
  | { response: NetworkResponse; download: number; failure?: never }
  | { failure: string; response?: never; download?: never }
)

/** Začiatok odpovede alebo okamih, keď sa prejavila chyba spojenia. */
export const headersAt = (exchange: NetworkExchange) =>
  exchange.start + exchange.wait

/** Koniec sťahovania alebo okamih chyby bez odpovede. */
export const endsAt = (exchange: NetworkExchange) =>
  headersAt(exchange) + (exchange.download ?? 0)

/** Riadok časovej osi v zadanom okamihu. */
export type NetworkTiming = {
  id: string
  request: NetworkRequest
  start: number
  waiting: number
  downloading: number
  phase: "waiting" | "downloading" | "complete" | "failed"
  status?: number
  failure?: string
  dependency?: { path: string; at: number; reason: string }
}

/** Vráti iba začaté výmeny. Časy orezáva na kurzore a stav pred hlavičkami neprezradí. */
export function networkAt(
  exchanges: readonly NetworkExchange[],
  at: number
): NetworkTiming[] {
  return exchanges
    .filter((e) => e.start <= at)
    .sort((a, b) => a.start - b.start)
    .map((e) => timingAt(e, at, exchanges))
}

function timingAt(
  e: NetworkExchange,
  at: number,
  exchanges: readonly NetworkExchange[]
): NetworkTiming {
  const hasHeaders = at >= headersAt(e)
  const ended = at >= endsAt(e)
  const source = exchanges.find((x) => x.id === e.dependency?.from)
  return {
    id: e.id,
    request: e.request,
    start: e.start,
    waiting: Math.min(e.wait, at - e.start),
    downloading: Math.max(0, Math.min(e.download ?? 0, at - headersAt(e))),
    phase: ended
      ? e.failure
        ? "failed"
        : "complete"
      : hasHeaders
        ? "downloading"
        : "waiting",
    status: hasHeaders ? e.response?.status : undefined,
    failure: ended ? e.failure : undefined,
    dependency: source &&
      e.dependency && {
        path: source.request.path,
        at: e.dependency.at,
        reason: e.dependency.reason,
      },
  }
}

/** Overí identitu, časovanie a to, že závislosť vznikne až po začiatku zdrojovej odpovede. */
export function validateNetwork(exchanges: readonly NetworkExchange[]): void {
  const entries = new Map(exchanges.map((e) => [e.id, e]))
  if (entries.size !== exchanges.length)
    throw new Error("Duplicitné id požiadavky.")
  for (const e of exchanges) {
    if (
      !e.id.trim() ||
      ![e.start, e.wait, endsAt(e), e.download ?? 0].every(
        (ms) => Number.isFinite(ms) && ms >= 0
      )
    ) {
      throw new Error(`Požiadavka „${e.id}“ má neplatné id alebo časovanie.`)
    }
    validateDependency(e, entries)
  }
}

function validateDependency(
  e: NetworkExchange,
  entries: Map<string, NetworkExchange>
) {
  const dep = e.dependency
  if (!dep) return
  const source = entries.get(dep.from)
  if (
    !source?.response ||
    source.start >= e.start ||
    !(headersAt(source) <= dep.at && dep.at <= e.start) ||
    !dep.reason.trim()
  ) {
    throw new Error(`Požiadavka „${e.id}“ má neplatnú závislosť „${dep.from}“.`)
  }
}
