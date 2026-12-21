import type { Reply, Request } from "../../protocol"
import { cssPath, selectAll } from "../select"

/** Vráti počet zhôd a ich cesty; neplatný selektor skončí chybou (zachytí ju dispatcher). */
export function handleQuery(
  msg: Extract<Request, { type: "query" }>,
  send: (r: Reply) => void
) {
  const found = selectAll(msg.selector)
  send({
    type: "result",
    id: msg.id,
    count: found.length,
    paths: found.map(cssPath),
  })
}
