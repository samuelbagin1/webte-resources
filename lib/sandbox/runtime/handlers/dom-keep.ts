import type { DomKept, DomNode, DomSnapshot } from "../../protocol"

/** Sleduje deti, ktoré v kontajneri `selector` pribudli po prehratí kódu, a vie ich vrátiť do nového prehratia. */
export function createKeeper(selector?: string) {
  const box = selector ? document.querySelector(selector) : null
  const original = new Set(box?.children)
  return {
    restore({ start, end }: DomKept) {
      box?.insertAdjacentHTML("afterbegin", start)
      box?.insertAdjacentHTML("beforeend", end)
    },
    /** HTML detí pridaných pred prvé pôvodné dieťa a za neho; `undefined`, keď scéna nič nedrží. */
    added(): DomKept | undefined {
      if (!box) return undefined
      const children = Array.from(box.children)
      const first = children.findIndex((child) => original.has(child))
      const html = (list: Element[]) => list.filter((child) => !original.has(child)).map((child) => child.outerHTML).join("")
      return { start: html(children.slice(0, Math.max(first, 0))), end: html(children.slice(Math.max(first, 0))) }
    },
  }
}

/**
 * Doplní do snímky pred krokom prvky, ktoré používateľ pridal skôr. Rozdiel oproti
 * `restored` tak ukáže iba to, čo urobil krok, nie vrátené prvky.
 *
 * @param before snímka pred krokom bez vrátených prvkov
 * @param after snímka po kroku bez vrátených prvkov
 * @param restored snímka po kroku s vrátenými prvkami
 */
export function withRestored(before: DomSnapshot, after: DomSnapshot, restored: DomSnapshot): DomSnapshot {
  const known = new Set(after.nodes.map((node) => node.id))
  const same = (name: string) => JSON.stringify(before.values[name]) === JSON.stringify(after.values[name])
  return {
    ...before,
    nodes: insertRestored(before.nodes, restored.nodes, known),
    values: Object.fromEntries(Object.entries(before.values).map(([name, value]) =>
      [name, same(name) ? restored.values[name] : value])),
  }
}

/** Prvky vrátené na začiatok posunú pôvodných súrodencov, prvky vrátené na koniec idú až za nich. */
function insertRestored(before: DomNode[], restored: DomNode[], known: Set<string>) {
  const added = restored.filter((node) => !known.has(node.id))
  const atStart = (node: DomNode) => !restored.some((other) =>
    other.parent === node.parent && known.has(other.id) && other.index < node.index)
  const shift = (node: DomNode) => added.filter((other) => other.parent === node.parent && atStart(other)).length
  return [
    ...before.map((node) => ({ ...node, index: node.index + shift(node) })),
    ...added.map((node) => atStart(node) ? node : { ...node, index: node.index + before.length }),
  ]
}
