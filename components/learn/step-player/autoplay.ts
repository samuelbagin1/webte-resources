/** Časovač autoplayu: opakuje `step`, kým vracia `true`. Nepozná React ani UI SDK. */
export type Autoplay = {
  start(): void
  stop(): void
  readonly running: boolean
}

/** Vytvorí časovač. `interval` sa číta pri každom tiku, takže každý krok môže trvať inak dlho. */
export function createAutoplay(options: {
  interval: () => number
  step: () => boolean
}): Autoplay {
  let timer: ReturnType<typeof setTimeout> | undefined

  const schedule = () => {
    timer = setTimeout(() => {
      timer = undefined
      if (options.step()) schedule()
    }, options.interval())
  }

  const stop = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }

  return {
    start() {
      stop()
      schedule()
    },
    stop,
    get running() {
      return timer !== undefined
    },
  }
}
