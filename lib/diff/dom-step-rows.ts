import { domLabel, domValueText, isWhitespace } from "../dom/labels"
import type { DomCursor, DomNode, DomSnapshot } from "../dom/types"
import { domDiff, domResultRows, type DomChange } from "./dom-diff"
import type { ChangeRow } from "./style-diff"

type Step = {
  before: DomSnapshot
  snapshot: DomSnapshot
  liveBefore?: DomSnapshot
  formatBefore?: DomSnapshot
  cursor?: DomCursor
  previousCursor?: DomCursor
}

const ADD = "Pridaný uzol"
const REMOVE = "Odstránený uzol"
const MOVES = new Set(["Presunutý uzol", "Pripojený uzol", "Odpojený uzol"])
const DASH = "—"

function descendants(count: number) {
  if (count === 0) return ""
  return ` · +${count} ${count === 1 ? "vnorený uzol" : count < 5 ? "vnorené uzly" : "vnorených uzlov"}`
}

function subtreeRoot(node: DomNode, nodes: Map<string, DomNode>, visible: Set<string>): string {
  const parent = node.parent && nodes.get(node.parent)
  return visible.has(node.id) || !parent ? node.id : subtreeRoot(parent, nodes, visible)
}

function subtrees(changes: DomChange[], nodes: DomNode[], added: boolean, pinned: readonly string[] = []) {
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const changedNodes = new Map(changes.map(({ id }) => [id, byId.get(id)!]))
  const roots = new Set(changes.filter(({ id }) => {
    const node = changedNodes.get(id)!
    return !changedNodes.has(node.parent ?? "") || pinned.includes(id)
  }).map(({ id }) => id))
  const counts = new Map<string, number>()
  for (const [id, node] of changedNodes) {
    if (roots.has(id)) continue
    const root = subtreeRoot(node, changedNodes, roots)
    counts.set(root, (counts.get(root) ?? 0) + 1)
  }
  return changes.filter(({ id }) => roots.has(id) && !isWhitespace(byId.get(id)!)).map((row) => {
    const node = byId.get(row.id)!
    const name = node.nodeType === 3 ? `text ${JSON.stringify(node.nodeValue)}` : `uzol ${row.selector}`
    const mark = added ? "+" : "−"
    const implied = node.implied && added ? " · pridal parser" : ""
    return { ...row, summary: `${mark} ${name}${implied}${descendants(counts.get(row.id) ?? 0)}` }
  })
}

/** Rovnaké riadky (viac pridaných položiek naraz) spojí do jedného s počtom. */
function mergeSame<T extends ChangeRow>(rows: T[]): T[] {
  const counts = new Map<string | undefined, number>()
  for (const { summary } of rows) counts.set(summary, (counts.get(summary) ?? 0) + 1)
  return rows.filter((row, i) => rows.findIndex(({ summary }) => summary === row.summary) === i).map((row) => {
    const count = counts.get(row.summary)!
    return count > 1 ? { ...row, summary: `${row.summary} (${count}×)` } : row
  })
}

function structureRows(changes: DomChange[], before: DomSnapshot, after: DomSnapshot) {
  const focus = after.focus ?? []
  const pinned = after.nodes.filter((node) => node.implied && focus.includes(node.id)).map((node) => node.id)
  const added = subtrees(changes.filter((row) => row.label === ADD), after.nodes, true, pinned)
  const removed = subtrees(changes.filter((row) => row.label === REMOVE), before.nodes, false)
  const moved = changes.filter((row) => MOVES.has(row.label)).map((row) => ({
    ...row, summary: `${row.label} ${row.selector} · ${row.before} → ${row.after}`,
  }))
  const rows = mergeSame([...added, ...removed, ...moved])
  return rows.sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)))
}

function cursorRows({ snapshot, cursor, previousCursor }: Step): ChangeRow[] {
  if (!previousCursor || !cursor) return []
  const nodeOf = (id: string | null) => snapshot.nodes.find((node) => node.id === id)
  const previous = nodeOf(previousCursor.id)
  const current = nodeOf(cursor.id)
  return (["nodeName", "nodeType", "nodeValue"] as const).map((field) => ({
    selector: "Kurzor", prop: field, label: field, count: 1,
    before: JSON.stringify(previous?.[field] ?? null),
    after: JSON.stringify(current?.[field] ?? null),
  })).filter((row) => row.before !== row.after)
}

function note(summary: string): ChangeRow {
  return { selector: "", label: "", prop: summary, before: DASH, after: DASH, count: 1, summary }
}

function parserRows(step: Step, before: DomSnapshot, structural: ChangeRow[], initial: boolean, complete: boolean) {
  const implied = step.snapshot.nodes.filter((node) => node.implied)
  if (initial && implied.length) {
    const root = step.snapshot.nodes.find((node) => node.nodeName === "HTML" && !node.implied)
    const prefix = root ? `Koreň ${domLabel(root)} · parser doplnil` : "Parser doplnil"
    return [note(`${prefix} ${implied.map(domLabel).join(", ")}`), ...structural]
  }
  if (structural.length) return structural
  const body = step.snapshot.nodes.find((node) => node.nodeName === "BODY")
  const children = step.snapshot.nodes.filter((node) => body && node.parent === body.id && node.nodeType === 1)
  if (complete && body) return [note(`Obsah <body>: ${children.map(domLabel).join(", ") || "bez prvkov"}`)]
  return domResultRows(before, step.snapshot)
}

function detailRows(step: Step, before: DomSnapshot, changes: DomChange[]) {
  const layout = new Set([ADD, REMOVE, ...MOVES])
  const content = step.snapshot.nodes.filter((node) => !isWhitespace(node)).map((node) => node.id)
  const updates = changes.filter((row) => !layout.has(row.label) && content.includes(row.id))
  const results = domResultRows(before, step.snapshot, !!step.liveBefore)
  const visible = step.snapshot.error ? results.filter((row) => !row.label.startsWith("console.")) : results
  return [...cursorRows(step), ...visible, ...updates]
}

function featuredRows(names: string[], before: DomSnapshot, after: DomSnapshot) {
  return names.flatMap((name) => {
    const value = after.values[name]
    if (!value) return []
    const previous = before.values[name]
    const text = domValueText(value)
    if (text === DASH) return []
    const old = previous && domValueText(previous)
    return [{
      selector: name, prop: name, label: "", count: 1,
      before: old ?? DASH, after: text,
      summary: old === undefined ? `${name} · ${text}` : old === text ? `${name} · ostáva ${text}` : undefined,
    }]
  })
}

function scriptRows(step: Step, before: DomSnapshot, changes: DomChange[], structural: ChangeRow[], result: string[] | undefined, liveStructure: boolean) {
  if (result === undefined) return [...structural, ...detailRows(step, before, changes)]
  const content = changes.filter((row) => row.label.startsWith("Atribút ") || row.label === "Text")
  const featured = featuredRows(result, before, step.snapshot)
  const rows = [...structural.map((row) => row.label === ADD && row.after === "Mimo stromu"
    ? { ...row, summary: `${row.summary} · mimo stromu` } : row), ...content]
  if (liveStructure && step.liveBefore && rows.length) return rows
  // Po kliknutí v náhľade nezmenené výsledky iba zakrývajú to, čo sa naozaj stalo.
  if (step.liveBefore) {
    const updated = featured.filter((row) => row.before !== row.after)
    if (updated.length) return updated
    if (rows.length) return rows
  }
  return result.length ? featured : rows
}

/** Zoradí didaktické zmeny zo skutočných snímok a zosumarizuje celé podstromy. */
export function domStepRows(step: Step, { parser = false, initial = false, complete = false, result, liveStructure = false }: { parser?: boolean; initial?: boolean; complete?: boolean; result?: string[]; liveStructure?: boolean } = {}) {
  const before = step.liveBefore ?? step.formatBefore ?? step.before
  const changes = domDiff(before, step.snapshot)
  const structural = structureRows(changes, before, step.snapshot)
  const rows = parser ? parserRows(step, before, structural, initial, complete) : scriptRows(step, before, changes, structural, result, liveStructure)
  return { rows, changed: [...structural, ...changes].map(({ id }) => id) }
}
