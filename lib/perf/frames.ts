/** Meranie snímok: FPS po oknách a najdlhší rozostup dvoch snímok. */

/** Dĺžka jedného okna v ms. */
export const FRAME_WINDOW = 250
/** Koľko posledných okien sa uchováva. */
export const HISTORY = 24

/** Priebežný stav merania. */
export interface FrameStats {
  windowStart: number
  frames: number
  last: number
  /** FPS uzavretých okien, najnovšie na konci. */
  samples: number[]
  /** Najdlhší rozostup snímok v ms od posledného vynulovania. */
  longest: number
}

/** Začiatok merania v čase `now`; históriu si po prestávke ponechá. */
export function startFrames(now: number, samples: number[] = [], longest = 0): FrameStats {
  return { windowStart: now, frames: 0, last: now, samples, longest }
}

/** Pridá snímku. Okná bez jedinej snímky (zablokované vlákno) majú 0 FPS. */
export function addFrame(stats: FrameStats, now: number): FrameStats {
  const longest = Math.max(stats.longest, now - stats.last)
  const passed = Math.floor((now - stats.windowStart) / FRAME_WINDOW)
  // Prvá snímka môže mať čas tesne pred `windowStart` (`performance.now()` je novší).
  if (passed < 1) return { ...stats, frames: stats.frames + 1, last: now, longest }
  const closed = Math.round((stats.frames * 1000) / FRAME_WINDOW)
  const empty = Array<number>(Math.min(passed - 1, HISTORY)).fill(0)
  return {
    windowStart: stats.windowStart + passed * FRAME_WINDOW,
    frames: 1,
    last: now,
    longest,
    samples: [...stats.samples, closed, ...empty].slice(-HISTORY),
  }
}
