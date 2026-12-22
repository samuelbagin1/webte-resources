/** Kreslenie bodov dvoma spôsobmi; obe funkcie vrátia prekreslenie jednej snímky. */

import { AREA, pointAt } from "@/lib/perf/points"

/** Technológia merania. */
export type Technology = "svg" | "canvas"

/** Jeden `<circle>` na bod; snímka mení atribúty. */
function svgSurface(host: HTMLElement, count: number, amplitude: number) {
  const ns = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(ns, "svg")
  svg.setAttribute("viewBox", `0 0 ${AREA.width} ${AREA.height}`)
  svg.setAttribute("class", "block w-full")
  const circles = Array.from({ length: count }, () => {
    const circle = document.createElementNS(ns, "circle")
    circle.setAttribute("r", "1")
    return svg.appendChild(circle)
  })
  host.replaceChildren(svg)
  return (frame: number) =>
    circles.forEach((circle, i) => {
      const [x, y] = pointAt(i, count, frame, amplitude)
      circle.setAttribute("cx", String(x))
      circle.setAttribute("cy", String(y))
    })
}

/** Jeden `<canvas>`; snímka ho zmaže a nakreslí všetky body. */
function canvasSurface(host: HTMLElement, count: number, amplitude: number) {
  const canvas = document.createElement("canvas")
  const density = window.devicePixelRatio || 1
  const width = host.clientWidth || AREA.width
  canvas.width = Math.round(width * density)
  canvas.height = Math.round((width * density * AREA.height) / AREA.width)
  canvas.className = "block w-full"
  host.replaceChildren(canvas)
  const ctx = canvas.getContext("2d")
  ctx?.setTransform(canvas.width / AREA.width, 0, 0, canvas.height / AREA.height, 0, 0)
  return (frame: number) => {
    if (!ctx) return
    ctx.clearRect(0, 0, AREA.width, AREA.height)
    ctx.beginPath()
    for (let i = 0; i < count; i++) {
      const [x, y] = pointAt(i, count, frame, amplitude)
      ctx.moveTo(x + 1, y)
      ctx.arc(x, y, 1, 0, 2 * Math.PI)
    }
    ctx.fill()
  }
}

/** Pripraví plochu danej technológie. */
export function surface(kind: Technology, host: HTMLElement, count: number, amplitude: number) {
  return (kind === "svg" ? svgSurface : canvasSurface)(host, count, amplitude)
}
