import type { Reply, Request } from "../../protocol"
import { selectAll } from "../select"
import { applyAndReport } from "../snapshot"

/** Nahradí atribút `class` prvkov zhodných so selektorom (kumulatívne kroky posielajú celý reťazec tried). */
export async function handleSetClasses(
  msg: Extract<Request, { type: "set-classes" }>,
  send: (r: Reply) => void
) {
  await applyAndReport(
    msg.id,
    msg.watch,
    () => {
      for (const [selector, classes] of Object.entries(msg.map))
        for (const el of selectAll(selector)) el.setAttribute("class", classes)
    },
    send,
    true
  )
}
