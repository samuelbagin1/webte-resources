/** Riadky panelu „Čo sa zmenilo“ z dvoch odčítaní inštrumentácie. */

import type { LeakCounts } from "./leak-run"
import type { LeakId, LeakVariant } from "./leak-sources"

type Row = [label: string, key: keyof LeakCounts]

const ROWS: Record<LeakId, Row[]> = {
  listener: [
    ["zadržané polia pole", "retained"],
    ["jedna udalosť resize spustí obslúh", "handlers"],
    ["volania addEventListener", "added"],
    ["registrácie zrušené cez signal", "dropped"],
  ],
  interval: [
    ["zadržané polia pole", "retained"],
    ["volania setInterval", "started"],
    ["volania clearInterval", "stopped"],
  ],
  detached: [
    ["odpojené prvky li v poli", "retained"],
    ["prvky li vytvorené a odobraté", "runs"],
  ],
  global: [["volania nacitaj()", "runs"]],
}

/** Iba hodnoty, ktoré sa zmenili; najprv to, čo krok učí. */
export function leakRows(leak: LeakId, variant: LeakVariant, before: LeakCounts, after: LeakCounts): string[] {
  const rows = ROWS[leak].flatMap(([label, key]) =>
    before[key] === after[key] ? [] : [`${label}: ${before[key]} → ${after[key]}`]
  )
  if (leak !== "global" || variant !== "unik") return rows
  if (before.retained !== after.retained) return ["window.data: neexistuje → pole s 1000 prvkami", ...rows]
  return after.runs === before.runs ? rows : ["window.data: nové pole, predošlé už nič nedrží", ...rows]
}
