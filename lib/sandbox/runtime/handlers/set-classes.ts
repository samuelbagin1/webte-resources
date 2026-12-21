import type { Reply, Request } from "../../protocol"
import { selectAll } from "../select"
import { applyAndReport, applyAttrs } from "../snapshot"

/** Nahradí atribút `class` prvkov zhodných so selektorom (kumulatívne kroky posielajú celý reťazec tried). */
export async function handleSetClasses(
  msg: Extract<Request, { type: "set-classes" }>,
  send: (r: Reply) => void
) {
  const set = (map: Record<string, string>, attrs = msg.attrs) => {
    for (const [selector, classes] of Object.entries(map))
      for (const el of selectAll(selector)) el.setAttribute("class", classes)
    applyAttrs(attrs)
  }
  const { from } = msg
  await applyAndReport(
    msg.id,
    msg.watch,
    {
      apply: () => set(msg.map),
      from: from && (() => set(from, msg.fromAttrs)),
      settle: true,
    },
    send
  )
}
