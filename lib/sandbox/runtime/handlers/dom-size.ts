import type { Reply } from "../../protocol"

/** Zmeria obsah náhľadu bez úpravy atribútov alebo vkladania uzlov. */
export function observeDomSize(send: (reply: Reply) => void) {
  let last = ""
  const report = () => {
    const body = document.body
    if (!body) return
    const box = body.getBoundingClientRect()
    const margin = parseFloat(getComputedStyle(body).marginBottom) || 0
    // V quirks režime je scrollHeight tela aspoň výška samotného iframe.
    const bottom = document.compatMode === "BackCompat" ? box.bottom : Math.max(box.bottom, box.top + body.scrollHeight)
    const h = Math.ceil(bottom + margin)
    const w = document.documentElement.clientWidth
    const key = `${w}/${h}`
    if (key === last) return
    last = key
    send({ type: "size", w, h })
  }
  report()
  if (typeof ResizeObserver === "undefined" || !document.body) return () => {}
  const observer = new ResizeObserver(report)
  observer.observe(document.body)
  return () => observer.disconnect()
}
