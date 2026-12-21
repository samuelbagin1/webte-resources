import type { Attrs, Change, Reply, Watch } from "../protocol"
import { selectAll } from "./select"

/** Hodnoty po kľúči `sledovanie#prvok|vlastnosť`. */
type Snapshot = Map<string, string>

/** Zachytí vypočítané hodnoty sledovaných vlastností a rozmery prvkov zhodných so selektorom. */
export function snapshot(watches: Watch[]): Snapshot {
  const out: Snapshot = new Map()
  watches.forEach((watch, w) => {
    selectAll(watch.selector).forEach((el, i) => {
      const key = `${w}#${i}`
      const cs = getComputedStyle(el)
      for (const prop of watch.props)
        out.set(`${key}|${prop}`, cs.getPropertyValue(prop))
      const r = el.getBoundingClientRect()
      out.set(`${key}|box-width`, `${r.width}px`)
      out.set(`${key}|box-height`, `${r.height}px`)
    })
  })
  return out
}

/** Vráti iba hodnoty, ktoré sa medzi snímkami líšia. */
export function diff(
  watches: Watch[],
  before: Snapshot,
  after: Snapshot
): Change[] {
  const items: Change[] = []
  for (const [key, b] of before) {
    const a = after.get(key) ?? ""
    if (a === b) continue
    const { selector } = watches[parseInt(key, 10)]
    items.push({ selector, prop: key.split("|")[1], before: b, after: a })
  }
  return items
}

/** Nastaví atribúty prvkom podľa cesty. */
export function applyAttrs(attrs: Attrs = {}) {
  for (const [path, values] of Object.entries(attrs)) {
    const el = selectAll(path)[0]
    if (!el) continue
    for (const [name, value] of Object.entries(values)) {
      if (value === null) el.removeAttribute(name)
      else el.setAttribute(name, value)
    }
  }
}

/** Čas (ms), ktorý dostane Tailwind v prehliadači na vygenerovanie štýlov po zmene tried. */
export const SETTLE_MS = 80

/** Čo a ako aplikovať. */
export type Apply = {
  apply: () => void
  /** Uvedie náhľad do stavu, voči ktorému sa rátajú zmeny. */
  from?: () => void
  /** Počkať na asynchrónne generované štýly (Tailwind). */
  settle?: boolean
}

/**
 * Aplikuje stav a odpovie: s `watch` správou `changes` (rozdiel pred a po),
 * inak `result`. Spoločná časť `patch-css` a `set-classes`. S `settle` počká
 * pred odpoveďou aj bez `watch`, lebo ďalšia správa z tohto stavu vyrába
 * snímku „pred“. S `from` sa snímka „pred“ urobí v tom stave a hneď sa vráti
 * nový, takže medzi nimi prehliadač nič neprekreslí.
 */
export async function applyAndReport(
  id: string,
  watch: Watch | Watch[] | undefined,
  { apply, from, settle }: Apply,
  send: (r: Reply) => void
) {
  const watches = watch && [watch].flat()
  let before = watches && !from ? snapshot(watches) : null
  apply()
  if (settle) await new Promise((r) => setTimeout(r, SETTLE_MS))
  if (watches && from) {
    from()
    before = snapshot(watches)
    apply()
  }
  if (watches && before) {
    send({
      type: "changes",
      id,
      items: diff(watches, before, snapshot(watches)),
    })
  } else {
    send({ type: "result", id })
  }
}
