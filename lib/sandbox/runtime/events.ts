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

/**
 * Nepožadované správy do rodiča: klik na prvok v náhľade, rozmery dokumentu a
 * posun. Vráti funkciu, ktorou dispatcher ohlási rozmery po každej požiadavke
 * (zmena šírky obsahu nemusí zmeniť rozmer `<body>`).
 */
export function installEvents(send: (r: Reply) => void, measure = true) {
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return
    e.preventDefault()
    send({ type: "click", path: measure ? cssPath(e.target) : documentPath(e.target) })
  })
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
