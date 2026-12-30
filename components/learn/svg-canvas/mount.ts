/** Vytvorí plochu z jej HTML a vykoná nad ňou zobrazený kód. */

import type { CompareSide } from "@/lib/scenario/compare"

/** Rozmery oboch plôch v ich vlastných súradniciach. */
export const SIZE = { width: 400, height: 240 }
const CENTER_Y = 120

const sizeText = `${SIZE.width} × ${SIZE.height}`

/** Textová alternatíva plátna podľa kruhov, ktoré naň kód nakreslil. */
const canvasLabel = (code: string) => {
  const at = [...code.matchAll(/^draw\((\d+)\)/gm)].map((m) => Number(m[1]))
  // Posledné `clearRect` zmazalo všetko pred sebou.
  const cleared = code.includes("clearRect") ? at.slice(1) : at
  return `Canvas ${sizeText}: nakreslené kruhy so stredom x = ${cleared.join(" a ")}, y = ${CENTER_Y}`
}

const cxOf = (host: HTMLElement) =>
  [...host.querySelectorAll("circle")].map((c) => c.getAttribute("cx"))

/** Nové prvky pri každom volaní, preto krok nezávisí od predošlých. Vráti, čo z plochy vidí DOM. */
export function mount(host: HTMLElement, { html, code }: CompareSide): string {
  host.innerHTML = html
  const element = host.firstElementChild!
  element.classList.add("block")
  if (code) {
    const facade = { querySelector: (selector: string) => host.querySelector(selector) }
    new Function("document", code)(facade)
  }
  const circles = cxOf(host)
  element.setAttribute("role", "img")
  if (element instanceof HTMLCanvasElement) {
    element.setAttribute("aria-label", canvasLabel(code))
    return `<canvas>, tvary v ňom: ${element.children.length}`
  }
  element.setAttribute("aria-label", `SVG ${sizeText}: kruhy so stredom x = ${circles.join(" a ")}, y = ${CENTER_Y}`)
  return circles.map((x) => `<circle cx="${x}">`).join(", ")
}
