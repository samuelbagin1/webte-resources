/** Riadky panelu zmien reťaze: hodnoty, chyby a preskočenie. */

import type { ChainLink, ChainState } from "@/lib/scenario/trace-chain"

function row(link: ChainLink): string {
  const got = link.input ? `dostal ${link.input}` : ""
  if (link.status === "skipped") return `${link.label}: preskočený`
  if (link.status === "waiting") return `+ ${link.label}: čaká`
  const verb = link.status === "failed" ? "vyhodil" : "vrátil"
  const gave = link.output ? `${verb} ${link.output}` : ""
  return `${link.label}: ${[got, gave].filter(Boolean).join(", ") || "vykonaný"}`
}

/** Zmenené a nové články; viac nových čakajúcich sa spojí do jedného riadka. */
export function chainDiff(previous: ChainState, next: ChainState): string[] {
  const before = new Map(previous.links.map((l) => [l.id, l]))
  const changed = next.links.filter((l) => JSON.stringify(before.get(l.id)) !== JSON.stringify(l))
  const waiting = changed.filter((l) => !before.has(l.id) && l.status === "waiting")
  const merged = waiting.length > 2
  const rows = changed.filter((l) => !merged || !waiting.includes(l)).map(row)
  const added = merged ? [`+ články reťaze: ${waiting.length}, všetky čakajú`] : []
  return [...added, ...rows]
}
