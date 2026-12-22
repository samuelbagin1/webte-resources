// Vstup runtime-u, ktorý beží vnútri iframe. Dispatcher: jeden handler na typ správy.
import { requestSchema, type Reply, type Request } from "../protocol"
import { installEvents } from "./events"
import { handleDomCommand, handleDomNavigate, handleDomRender, refreshDom } from "./handlers/dom-render"
import { handleHighlight } from "./handlers/highlight"
import { handleInspectRendering } from "./handlers/inspect-rendering"
import { handleMeasure } from "./handlers/measure"
import { handlePatchCss } from "./handlers/patch-css"
import { handleQuery } from "./handlers/query"
import { handleRender } from "./handlers/render"
import { handleSetClasses } from "./handlers/set-classes"
import { handleUtilities } from "./handlers/utilities"

type Send = (reply: Reply) => void

/** Tabuľka handlerov: kľúč je typ správy, hodnota funkcia, ktorá ju obslúži. */
const handlers: {
  [T in Request["type"]]: (
    msg: Extract<Request, { type: T }>,
    send: Send
  ) => void
} = {
  ping: (msg, send) => {
    send({ type: "ready" })
    send({ type: "result", id: msg.id })
  },
  render: handleRender,
  "dom-render": handleDomRender,
  "dom-navigate": handleDomNavigate,
  "dom-command": handleDomCommand,
  "patch-css": handlePatchCss,
  "set-classes": handleSetClasses,
  highlight: handleHighlight,
  query: handleQuery,
  measure: handleMeasure,
  utilities: handleUtilities,
  "inspect-rendering": handleInspectRendering,
}

const send: Send = (reply) => parent.postMessage(reply, "*")

/** Obslúži jednu požiadavku; výnimku (napr. neplatný selektor) vráti ako `error` s `id`. */
async function dispatch(msg: Request) {
  try {
    // Kľúč a handler sa zhodujú podľa typu `msg.type`; TypeScript to cez index nevie spojiť.
    await (handlers[msg.type] as (m: Request, s: Send) => void | Promise<void>)(
      msg,
      send
    )
  } catch (err) {
    send({
      type: "error",
      id: msg.id,
      message: err instanceof Error ? err.message : String(err),
    })
  }
  reportSize()
}

window.addEventListener("message", (e: MessageEvent) => {
  if (e.source !== parent) return
  const parsed = requestSchema.safeParse(e.data)
  if (parsed.success) void dispatch(parsed.data)
})

send({ type: "ready" })
const reportSize = installEvents(send, !document.currentScript?.hasAttribute("data-dom"), refreshDom)
