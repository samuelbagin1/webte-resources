import type { Change, Reply, Watch } from "../protocol"
import { selectAll } from "./select"

type Snapshot = Map<string, string>

/** Zachytí vypočítané hodnoty sledovaných vlastností a rozmery prvkov zhodných so selektorom. */
export function snapshot(watch: Watch): Snapshot {
  const out: Snapshot = new Map()
  selectAll(watch.selector).forEach((el, i) => {
    const key = `${watch.selector}#${i}`
    const cs = getComputedStyle(el)
    for (const prop of watch.props)
      out.set(`${key}|${prop}`, cs.getPropertyValue(prop))
    const r = el.getBoundingClientRect()
    out.set(`${key}|box-width`, `${r.width}px`)
    out.set(`${key}|box-height`, `${r.height}px`)
  })
  return out
}

/** Vráti iba hodnoty, ktoré sa medzi snímkami líšia. */
export function diff(
  selector: string,
  before: Snapshot,
  after: Snapshot
): Change[] {
  const items: Change[] = []
  for (const [key, b] of before) {
    const a = after.get(key) ?? ""
    if (a !== b)
      items.push({ selector, prop: key.split("|")[1], before: b, after: a })
  }
  return items
}

/** Čas (ms), ktorý dostane Tailwind v prehliadači na vygenerovanie štýlov po zmene tried. */
export const SETTLE_MS = 80

/**
 * Spustí `apply` a odpovie: s `watch` správou `changes` (rozdiel pred a po), inak `result`.
 * Spoločná časť `patch-css` a `set-classes`. S `settle` počká pred odpoveďou,
 * aby sa stihli prejaviť asynchrónne generované štýly (Tailwind): aj bez `watch`,
 * lebo ďalšia správa z tohto stavu vyrába snímku „pred“.
 */
export async function applyAndReport(
  id: string,
  watch: Watch | undefined,
  apply: () => void,
  send: (r: Reply) => void,
  settle = false
) {
  const before = watch ? snapshot(watch) : null
  apply()
  if (settle) await new Promise((r) => setTimeout(r, SETTLE_MS))
  if (watch && before) {
    send({
      type: "changes",
      id,
      items: diff(watch.selector, before, snapshot(watch)),
    })
  } else {
    send({ type: "result", id })
  }
}
