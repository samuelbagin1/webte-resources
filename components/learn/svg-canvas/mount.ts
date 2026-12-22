/** Vytvorí plochy z HTML scény a vykoná nad nimi zobrazený kód. */

const SIZE = { width: 200, height: 120 }

/** Obalí prvok rámom rovnakej veľkosti, ktorý oreže zväčšenie, a pridá popisok. */
function frame(element: Element, label: string) {
  const box = document.createElement("div")
  box.className = "flex flex-col items-center gap-1"
  const clip = document.createElement("div")
  clip.className = "overflow-hidden rounded-lg border bg-white text-black"
  clip.style.width = `${SIZE.width + 2}px`
  clip.style.height = `${SIZE.height + 2}px`
  const caption = document.createElement("span")
  caption.className = "font-mono text-xs text-muted-foreground"
  caption.textContent = label
  element.replaceWith(box)
  element.classList.add("block")
  clip.append(element)
  box.append(caption, clip)
}

/** Textová alternatíva plátna podľa kruhov, ktoré naň kód nakreslil. */
const canvasLabel = (code: string) => {
  const at = [...code.matchAll(/^draw\((\d+)\)/gm)].map((m) => Number(m[1]))
  // Posledné `clearRect` zmazalo všetko pred sebou.
  const cleared = code.includes("clearRect") ? at.slice(1) : at
  return `Canvas 200 × 120: nakreslené kruhy so stredom x = ${cleared.join(" a ")}, y = 60`
}

/** Nové prvky pri každom volaní, preto krok nezávisí od predošlých. */
export function mount(host: HTMLElement, html: string, code: string, log: (text: string) => void) {
  host.innerHTML = html
  const svg = host.querySelector("svg")!
  const canvas = host.querySelector("canvas")!
  frame(svg, "SVG")
  frame(canvas, "canvas")
  if (code) {
    const facade = { querySelector: (selector: string) => host.querySelector(selector) }
    new Function("document", "console", code)(facade, { log })
  }
  const circles = [...svg.querySelectorAll("circle")].map((c) => c.getAttribute("cx"))
  svg.setAttribute("role", "img")
  svg.setAttribute("aria-label", `SVG 200 × 120: kruhy so stredom x = ${circles.join(" a ")}, y = 60`)
  canvas.setAttribute("role", "img")
  canvas.setAttribute("aria-label", canvasLabel(code))
  return { circles, canvasChildren: canvas.children.length }
}

/** Klik v bode plôch zadanom v ich súradniciach, aj pri zväčšení. */
export function clickAt(host: HTMLElement, x: number, y: number) {
  const svg = host.querySelector("svg")!
  const canvas = host.querySelector("canvas")!
  const hit = [...svg.querySelectorAll("circle")].find(
    (c) => Math.hypot(x - Number(c.getAttribute("cx")), y - 60) <= 30
  )
  ;(hit ?? svg).dispatchEvent(new MouseEvent("click", { bubbles: true }))
  const rect = canvas.getBoundingClientRect()
  canvas.dispatchEvent(
    new MouseEvent("click", {
      bubbles: true,
      clientX: rect.left + (x * rect.width) / SIZE.width,
      clientY: rect.top + (y * rect.height) / SIZE.height,
    })
  )
}
