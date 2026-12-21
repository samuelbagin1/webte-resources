import {
  autoplayTick,
  DEFAULT_AUTOPLAY_MS,
  playStartIndex,
} from "@/lib/step/state"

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
    interval: () => context.options().autoplayMs ?? DEFAULT_AUTOPLAY_MS,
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

  return { play, pause, toggle }
}
