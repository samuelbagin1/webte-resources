/** Body pre meranie SVG a canvasu a súhrn nameraných snímok. */

/** Technológia merania. */
export type Technology = "svg" | "canvas"

/** Výsledok jedného behu. */
export type BenchResult = { kind: Technology; count: number; fps: number; longest: number }

/** Počty bodov v poradí merania; horná hranica bráni dlhému zamrznutiu stránky. */
export const POINT_COUNTS = [1000, 5000, 10000] as const
/** Trvanie merania jednej technológie v ms. */
export const RUN_MS = 2500
/** Behy v poradí: pri každom počte najprv SVG, potom canvas. */
export const RUNS = POINT_COUNTS.flatMap((count) => [
  { kind: "svg" as Technology, count },
  { kind: "canvas" as Technology, count },
])
/** Menší rozdiel FPS je bežné kolísanie merania. */
const NOTABLE_FPS = 5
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

/** Medzera po tisícoch; `sk-SK` štvorciferné čísla nezoskupuje. */
export const formatCount = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0")

/** Veta s výsledkom pre najväčší počet bodov, pri ktorom sú namerané obe strany. */
export function verdict(results: readonly BenchResult[]): string | null {
  const fpsOf = (kind: Technology, count: number) => results.find((r) => r.kind === kind && r.count === count)?.fps
  for (const count of [...POINT_COUNTS].reverse()) {
    const svg = fpsOf("svg", count)
    const canvas = fpsOf("canvas", count)
    if (svg === undefined || canvas === undefined) continue
    const where = `Pri ${formatCount(count)} bodoch`
    if (Math.abs(svg - canvas) < NOTABLE_FPS) return `${where} nie je na tomto zariadení viditeľný rozdiel: SVG ${svg} FPS, canvas ${canvas} FPS.`
    return canvas > svg
      ? `${where} je plynulejší canvas: ${canvas} FPS oproti ${svg} FPS v SVG.`
      : `${where} je plynulejšie SVG: ${svg} FPS oproti ${canvas} FPS na canvase.`
  }
  return null
}
