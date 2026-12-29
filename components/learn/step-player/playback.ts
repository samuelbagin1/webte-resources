import { stepMs } from "@/lib/step/line-time"
import { autoplayTick, playStartIndex } from "@/lib/step/state"

import { createAutoplay } from "./autoplay"
import type { StepContext, createCursor } from "./cursor"

/** Prehrávanie: `play`, `pause` a prepínač. Stav `playing` drží v store primitivu. */
export function createPlayback(
  context: StepContext,
  cursor: ReturnType<typeof createCursor>,
  count: () => number
) {
  const setPlaying = (playing: boolean) => {
    if (context.store.get().playing !== playing) context.store.set({ playing })
  }

  const autoplay = createAutoplay({
    interval: () => stepMs(context.options().linesAt?.(cursor.current()) ?? 1),
    step: () => {
      const tick = autoplayTick(cursor.current(), count())
      cursor.moveTo(tick.index, "timeout")
      setPlaying(tick.playing)
      return tick.playing
    },
  })
  context.onDestroy(autoplay.stop)

  const pause = () => {
    autoplay.stop()
    setPlaying(false)
  }

  const play = () => {
    const total = count()
    if (total < 2) return
    cursor.moveTo(playStartIndex(cursor.current(), total), "imperative")
    setPlaying(true)
    autoplay.start()
  }

  const toggle = () => (context.store.get().playing ? pause() : play())

  /** Po ručnom posune počas prehrávania dostane nový krok celý svoj čas. */
  const restart = () => {
    if (autoplay.running) autoplay.start()
  }

  return { play, pause, toggle, restart }
}
