/**
 * Inštrumentácia okna ukážky: zaznamenáva, ktoré poslucháče a intervaly sú
 * stále registrované. Volania posúva pôvodným funkciám okna.
 */

/** Registrácie, ktoré okno práve drží. */
export function probeWindow(target: Window & typeof globalThis) {
  const listeners = new Map<object, () => void>()
  const intervals = new Set<number>()
  const totals = { added: 0, dropped: 0, started: 0, stopped: 0 }
  const add = target.addEventListener.bind(target)
  const remove = target.removeEventListener.bind(target)
  const start = target.setInterval.bind(target)
  const stop = target.clearInterval.bind(target)
  let calls = 0

  target.addEventListener = ((type: string, handler: EventListener, options?: AddEventListenerOptions) => {
    const counted = (event: Event) => {
      calls++
      handler(event)
    }
    const key = {}
    const drop = () => {
      remove(type, counted, options)
      listeners.delete(key)
    }
    totals.added++
    if (options?.signal?.aborted) return
    add(type, counted, options)
    listeners.set(key, drop)
    options?.signal?.addEventListener("abort", () => {
      if (listeners.delete(key)) totals.dropped++
    })
  }) as typeof target.addEventListener
  target.setInterval = ((handler: TimerHandler, delay?: number) => {
    const id = start(handler, delay)
    totals.started++
    intervals.add(id)
    return id
  }) as typeof target.setInterval
  target.clearInterval = ((id: number) => {
    if (intervals.delete(id)) totals.stopped++
    stop(id)
  }) as typeof target.clearInterval

  return {
    totals,
    listeners: () => listeners.size,
    intervals: () => intervals.size,
    /** Vyšle jednu udalosť `resize` a vráti, koľko poslucháčov sa vykonalo. */
    resize() {
      calls = 0
      target.dispatchEvent(new target.Event("resize"))
      return calls
    },
    /** Zruší všetko, čo ukážka zaregistrovala. */
    dispose() {
      listeners.forEach((drop) => drop())
      intervals.forEach((id) => stop(id))
      intervals.clear()
    },
  }
}
