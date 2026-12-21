// Vstup runtime-u, ktorý beží vnútri iframe. Dispatcher: jeden handler na typ správy.
import { requestSchema, type Reply } from "../protocol"
import { handlePatchCss } from "./handlers/patch-css"
import { handleRender } from "./handlers/render"

const send = (reply: Reply) => parent.postMessage(reply, "*")

window.addEventListener("message", (e: MessageEvent) => {
  if (e.source !== parent) return
  const parsed = requestSchema.safeParse(e.data)
  if (!parsed.success) return
  const msg = parsed.data
  try {
    switch (msg.type) {
      case "ping":
        send({ type: "ready" })
        send({ type: "result", id: msg.id })
        break
      case "render":
        handleRender(msg, send)
        break
      case "patch-css":
        handlePatchCss(msg, send)
        break
    }
  } catch (err) {
    send({
      type: "error",
      id: msg.id,
      message: err instanceof Error ? err.message : String(err),
    })
  }
})

send({ type: "ready" })
