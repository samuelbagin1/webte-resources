/** Body pre meranie SVG a canvasu a súhrn nameraných snímok. */

/** Ponúkané počty bodov; horná hranica bráni dlhému zamrznutiu stránky. */
export const POINT_COUNTS = [1000, 5000, 10000] as const
/** Trvanie merania jednej technológie v ms. */
export const RUN_MS = 2500
/** Rozmery plochy. */
export const AREA = { width: 300, height: 150 }

/** Poloha bodu `i` v snímke `frame`: mriežka s malým kmitaním `amplitude`. */
export function pointAt(i: number, count: number, frame: number, amplitude: number) {
  const columns = Math.ceil(Math.sqrt(count * (AREA.width / AREA.height)))
  const rows = Math.ceil(count / columns)
  const phase = (frame + i) / 8
  return [
    (((i % columns) + 0.5) * AREA.width) / columns + amplitude * Math.sin(phase),
    ((Math.floor(i / columns) + 0.5) * AREA.height) / rows + amplitude * Math.cos(phase),
  ] as const
}

/** Priemerné FPS a najdlhší rozostup z časov snímok; bez dvoch snímok nič. */
export function summarize(times: readonly number[]) {
  if (times.length < 2) return null
  const gaps = times.slice(1).map((t, i) => t - times[i])
  return {
    fps: Math.round((gaps.length * 1000) / (times[times.length - 1] - times[0])),
    longest: Math.round(Math.max(...gaps)),
  }
}
