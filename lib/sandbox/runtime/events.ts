import type { Reply } from "../protocol"
import { cssPath, documentPath } from "./select"

/** Ohlási posun dokumentu aj vnútorných prvkov, najviac raz za snímku. */
function reportScroll(send: (r: Reply) => void) {
  let queued = false
  const onScroll = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      send({ type: "scroll" })
    })
  }
  document.addEventListener("scroll", onScroll, {
    capture: true,
    passive: true,
  })
}

/**
 * Najmenšia šírka viewportu, do ktorej sa obsah zmestí bez vodorovného posunu
 * (min-content dokumentu a prípadný zvislý posuvník). Meria sa dočasným
 * zúžením `<html>` v tej istej úlohe, takže prehliadač medzistav nevykreslí.
 */
function contentWidth(): number {
  const root = document.documentElement
  const previous = root.style.width
  root.style.width = "min-content"
  const width = root.getBoundingClientRect().width
  root.style.width = previous
  const bar = root.clientWidth > 0 ? window.innerWidth - root.clientWidth : 0
  return Math.ceil(width + bar)
}

/**
 * Vyrobí hlásenie rozmerov: `w` je potrebná šírka obsahu, `h` výška `<body>`.
 * Správa ide iba po zmene (aj po zmene šírky `<body>`, aby prekrytia zmerali
 * polohy znova).
 */
export function createSizeReporter(send: (r: Reply) => void) {
  let last = ""
  return () => {
    if (!document.body) return
    const r = document.body.getBoundingClientRect()
    const w = contentWidth()
    const h = Math.ceil(r.height)
    const key = `${w}x${h}x${Math.ceil(r.width)}`
    if (key === last) return
    last = key
    send({ type: "size", w, h })
  }
}

function linkActivation(event: Event) {
  return event.composedPath().some((node) =>
    node instanceof Element && (node.localName === "a" || node.localName === "area") &&
    (node.hasAttribute("href") || node.hasAttributeNS("http://www.w3.org/1999/xlink", "href")))
}

function installPreviewActivation(send: (r: Reply) => void, measure: boolean, onInteraction?: () => void) {
  // Capture aj pri stopPropagation v lekcii. Samotné obsluhy kliknutia pokračujú.
  document.addEventListener("click", (event) => {
    if (linkActivation(event)) event.preventDefault()
    if (event.target instanceof Element) {
      send({ type: "click", path: measure ? cssPath(event.target) : documentPath(event.target) })
    }
    onInteraction?.()
  }, true)
  document.addEventListener("auxclick", (event) => {
    if (linkActivation(event)) event.preventDefault()
  }, true)
  document.addEventListener("submit", (event) => event.preventDefault(), true)
  if (onInteraction) {
    document.addEventListener("input", onInteraction, true)
    document.addEventListener("change", onInteraction, true)
  }
}

/**
 * Nepožadované správy do rodiča: klik na prvok v náhľade, rozmery dokumentu a
 * posun. Vráti funkciu, ktorou dispatcher ohlási rozmery po každej požiadavke
 * (zmena šírky obsahu nemusí zmeniť rozmer `<body>`).
 */
export function installEvents(send: (r: Reply) => void, measure = true, onInteraction?: () => void) {
  installPreviewActivation(send, measure, onInteraction)
  reportScroll(send)
  if (!measure) return () => {}
  const report = createSizeReporter(send)
  // `body` v čase načítania skriptu (v `<head>`) ešte nemusí existovať.
  const observer = new ResizeObserver(report)
  const start = () => {
    observer.observe(document.body)
    report()
  }
  if (document.body) start()
  else document.addEventListener("DOMContentLoaded", start)
  return report
}
