import type { Reply, Request } from "../../protocol"
import { selectAll } from "../select"

const STYLE_ID = "sandbox-highlight"
const ATTR = "data-sbx-hl"
const timers = new Map<string, ReturnType<typeof setTimeout>>()

const CSS = `
[${ATTR}="target"] { outline: 2px solid #f59e0b; outline-offset: 2px; animation: sbx-pulse 0.9s ease-in-out infinite; }
[${ATTR}="hover"] { outline: 2px dashed #3b82f6; outline-offset: 2px; }
@keyframes sbx-pulse { 50% { outline-offset: 5px; } }
@media (prefers-reduced-motion: reduce) { [${ATTR}] { animation: none !important; } }`

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement("style")
  style.id = STYLE_ID
  style.textContent = CSS
  document.head.appendChild(style)
}

function clear(tone: string) {
  clearTimeout(timers.get(tone))
  timers.delete(tone)
  document.querySelectorAll(`[${ATTR}="${tone}"]`).forEach((el) => {
    el.removeAttribute(ATTR)
  })
}

/** Obrysuje prvky zhodné so selektorom na `ms` milisekúnd; `ms: 0` zvýraznenie daného druhu zruší. */
export function handleHighlight(
  msg: Extract<Request, { type: "highlight" }>,
  send: (r: Reply) => void
) {
  const found = selectAll(msg.selector)
  clear(msg.tone)
  if (msg.ms > 0) {
    ensureStyle()
    for (const el of found) el.setAttribute(ATTR, msg.tone)
    timers.set(
      msg.tone,
      setTimeout(() => clear(msg.tone), msg.ms)
    )
  }
  send({ type: "result", id: msg.id, count: found.length })
}
