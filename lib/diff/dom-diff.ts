import { domLabel, domValueText, isWhitespace } from "../dom/labels"
import type { DomNode, DomSnapshot, DomValue } from "../dom/types"
import type { ChangeRow } from "./style-diff"

const absent = "—"

/** Riadok DOM zmeny môže súčasne označiť dotknutý uzol v strome. */
export interface DomChange extends ChangeRow {
  id: string
}

function row(id: string, selector: string, label: string, before: string, after: string): DomChange {
  return { id, selector, prop: id ? `${label}:${id}` : label, label, before, after, count: 1 }
}

function sameParent(node: DomNode, other?: DomNode) {
  return other?.parent === node.parent
}

/** Najdlhšia rastúca podpostupnosť drží stabilné poradie preživších súrodencov. */
function stationary(before: DomNode[], after: DomNode[]): Set<string> {
  const ranks = new Map(before.map((node, i) => [node.id, i]))
  const ends: number[] = []
  const prev: number[] = []
  after.forEach(({ id }, i) => {
    const rank = ranks.get(id)!
    let low = 0
    let high = ends.length
    while (low < high) {
      const mid = (low + high) >>> 1
      if (ranks.get(after[ends[mid]].id)! < rank) low = mid + 1
      else high = mid
    }
    prev[i] = low ? ends[low - 1] : -1
    ends[low] = i
  })
  const stable = new Set<string>()
  for (let i = ends.at(-1) ?? -1; i >= 0; i = prev[i]) stable.add(after[i].id)
  return stable
}

function siblingGroups(nodes: DomNode[], other: Map<string, DomNode>) {
  const groups = new Map<string, DomNode[]>()
  for (const node of nodes) {
    if (!node.parent || !sameParent(node, other.get(node.id))) continue
    const group = groups.get(node.parent) ?? []
    group.push(node)
    groups.set(node.parent, group)
  }
  for (const group of groups.values()) group.sort((a, b) => a.index - b.index)
  return groups
}

/** Miesto prvku medzi súrodencami, ktoré sú prvkami: biele znaky medzi značkami čitateľ nevidí. Ostatné uzly majú index v childNodes. */
function placement(node: DomNode, nodes: Map<string, DomNode>) {
  const parent = node.parent && nodes.get(node.parent)
  if (!parent) return node.connected ? "Dokument" : "Mimo stromu"
  if (node.nodeType !== 1) return `${domLabel(parent)} [${node.index}]`
  const earlier = [...nodes.values()].filter((other) =>
    other.parent === node.parent && other.nodeType === 1 && other.index < node.index)
  return `${earlier.length + 1}. v ${domLabel(parent)}`
}

function changedNode(node: DomNode, old: DomNode) {
  const changes: DomChange[] = []
  const add = (label: string, a: string, b: string) => changes.push(row(node.id, domLabel(node), label, a, b))
  const attribute = (value?: string) => value === "" ? '""' : value ?? absent
  for (const key of new Set([...Object.keys(old.attrs), ...Object.keys(node.attrs)])) {
    if (old.attrs[key] !== node.attrs[key]) add(`Atribút ${key}`, attribute(old.attrs[key]), attribute(node.attrs[key]))
  }
  if (old.nodeValue !== node.nodeValue) {
    add(node.nodeType === 8 ? "Komentár" : "Text", JSON.stringify(old.nodeValue), JSON.stringify(node.nodeValue))
  }
  return changes
}

/** Porovná skutočné snímky podľa identity bez falošných presunov pri vložení súrodenca. */
export function domDiff(before: DomSnapshot, after: DomSnapshot): DomChange[] {
  const old = new Map(before.nodes.map((node) => [node.id, node]))
  const now = new Map(after.nodes.map((node) => [node.id, node]))
  const oldGroups = siblingGroups(before.nodes, now)
  const moved = new Set([...siblingGroups(after.nodes, old)].flatMap(([parent, nodes]) => {
    const stable = stationary(oldGroups.get(parent) ?? [], nodes)
    return nodes.filter((node) => !stable.has(node.id)).map((node) => node.id)
  }))
  const removed = before.nodes.filter((node) => !now.has(node.id)).map((node) =>
    row(node.id, domLabel(node), "Odstránený uzol", placement(node, old), absent))
  return [...after.nodes.flatMap((node) => compareNode(node, old, now, moved)), ...removed]
}

function compareNode(node: DomNode, old: Map<string, DomNode>, now: Map<string, DomNode>, moved: Set<string>) {
  const previous = old.get(node.id)
  const place = placement(node, now)
  if (!previous) return [row(node.id, domLabel(node), "Pridaný uzol", absent, place)]
  const rows = changedNode(node, previous)
  const relocated = !sameParent(node, previous) || moved.has(node.id)
  if (relocated) {
    const label = previous.connected === node.connected
      ? "Presunutý uzol"
      : node.connected ? "Pripojený uzol" : "Odpojený uzol"
    rows.unshift(row(node.id, domLabel(node), label, placement(previous, old), place))
  }
  return rows
}

/** Doplňujúce výsledky čítania DOM, konzoly a počtu bielych uzlov. */
export function domResultRows(before: DomSnapshot, after: DomSnapshot, live = false): ChangeRow[] {
  const rows: ChangeRow[] = []
  const add = (selector: string, prop: string, a: string, b: string) => rows.push(row("", selector, prop, a, b))
  const oldCount = before.nodes.filter(isWhitespace).length
  const count = after.nodes.filter(isWhitespace).length
  if (count !== oldCount) add("#text", "Biele znaky – počet uzlov", String(oldCount), String(count))
  for (const [name, value] of Object.entries(after.values)) {
    const previous = before.values[name]
    if (JSON.stringify(value) !== JSON.stringify(previous) || (live && value.length !== undefined)) {
      rows.push(valueRow(name, value, previous))
    }
  }
  after.console.slice(before.console.length).forEach(({ level, args, line }, index) => {
    rows.push({ ...row("", `Riadok ${line}`, `console.${level}`, absent, args.join(" ")), prop: `console-${line}-${index}` })
  })
  const { error } = after
  if (error) rows.push({ ...row("", `Riadok ${error.line}`, error.name, absent, error.message), failure: true })
  return rows
}

/** Nová premenná ukáže celú hodnotu, už známa kolekcia iba dĺžku, aj keď sa nezmenila. */
function valueRow(name: string, value: DomValue, previous?: DomValue): ChangeRow {
  if (!previous) return row("", name, "Výsledok", absent, domValueText(value))
  const change = row("", name, value.length === undefined ? "Výsledok" : "Dĺžka", valueText(previous), valueText(value))
  const same = value.length !== undefined && value.length === previous.length
  return same ? { ...change, summary: `${name} · dĺžka ostáva ${value.length}` } : change
}

function valueText(value: DomValue) {
  return value.length?.toString() ?? domValueText(value)
}
