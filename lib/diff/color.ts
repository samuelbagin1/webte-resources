/**
 * Čitateľný zápis farieb z `getComputedStyle`: `rgb(219, 234, 254)` → `#dbeafe`,
 * `rgba(0, 0, 0, 0.5)` → `rgba(0,0,0,0.5)`, plne priehľadná → `transparent`.
 * Hex zvolený preto, že takto farby píšu aj autori v CSS scenára.
 */

const RGB =
  /rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)(?:\s*[,/]\s*(\d*\.?\d+%?))?\s*\)/g

function channel(n: string): number {
  return Math.min(255, Math.max(0, Math.round(Number(n))))
}

function alpha(raw: string | undefined): number {
  if (raw === undefined) return 1
  return raw.endsWith("%") ? Number.parseFloat(raw) / 100 : Number(raw)
}

function formatColor(r: string, g: string, b: string, a?: string): string {
  const [R, G, B] = [r, g, b].map(channel)
  const alp = alpha(a)
  if (alp === 0) return "transparent"
  if (alp < 1) return `rgba(${R},${G},${B},${+alp.toFixed(2)})`
  return `#${[R, G, B].map((c) => c.toString(16).padStart(2, "0")).join("")}`
}

/** Nahradí všetky `rgb()` a `rgba()` v hodnote krátkym zápisom. */
export function normalizeColors(value: string): string {
  return value.replace(RGB, (_, r, g, b, a) => formatColor(r, g, b, a))
}
