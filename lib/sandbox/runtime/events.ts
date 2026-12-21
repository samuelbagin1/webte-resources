import type { Reply } from "../protocol"
import { cssPath } from "./select"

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

/** Nepožadované správy do rodiča: klik na prvok v náhľade, rozmery dokumentu a posun. */
export function installEvents(send: (r: Reply) => void) {
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return
    e.preventDefault()
    send({ type: "click", path: cssPath(e.target) })
  })
  reportScroll(send)
  let last = ""
  const report = () => {
    const r = document.body.getBoundingClientRect()
    const w = Math.ceil(r.width)
    const h = Math.ceil(r.height)
    if (`${w}x${h}` === last) return
    last = `${w}x${h}`
    send({ type: "size", w, h })
  }
  // `body` v čase načítania skriptu (v `<head>`) ešte nemusí existovať.
  const observer = new ResizeObserver(report)
  const start = () => {
    observer.observe(document.body)
    report()
  }
  if (document.body) start()
  else document.addEventListener("DOMContentLoaded", start)
}
