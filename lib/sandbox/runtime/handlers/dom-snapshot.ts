import { documentPath } from "../select"
import type { DomNode, DomSnapshot, DomValue } from "../../protocol"

/** Pomenované čítania, ktoré snímka DOM vyhodnotí. */
export type ReadValues = Record<string, () => unknown>

function description(value: unknown): string {
  if (value instanceof Element) return `<${value.localName}${value.id ? `#${value.id}` : ""}>`
  if (value instanceof Node) return value.nodeName
  if (typeof value === "string") return value
  return String(value)
}

function serialize(node: Node, id: string, parent: string | null, index: number): DomNode {
  const element = node instanceof Element ? node : null
  return {
    id, parent, index, connected: node.isConnected,
    nodeType: node.nodeType, nodeName: node.nodeName, nodeValue: node.nodeValue,
    attrs: Object.fromEntries(Array.from(element?.attributes ?? [], (a) => [a.name, a.value])),
    ...(element?.isConnected && { path: documentPath(element) }),
  }
}

/** Identita je stabilná v rámci prehratia aj medzi deterministickými prehratiami. */
export function createDomRecorder(implied: readonly string[], count?: (node: Node) => number) {
  const ids = new WeakMap<Node, string>()
  let sequence = 0
  let initial = true
  const detached = new Set<Node>()

  function identify(node: Node, place?: string) {
    let id = ids.get(node)
    if (!id) {
      id = initial && place ? `p:${place}` : `n${++sequence}`
      ids.set(node, id)
    }
    return id
  }

  function capture(read: ReadValues = {}): DomSnapshot {
    detached.clear()
    const nodes = new Map<string, DomNode>()
    function visit(node: Node, parent: string | null, index: number, position: string) {
      const id = identify(node, position)
      if (nodes.has(id)) return
      const item = serialize(node, id, parent, index)
      const listeners = count?.(node)
      if (listeners) item.listeners = listeners
      if (node instanceof Element && implied.some((selector) => node.matches(selector))) item.implied = true
      nodes.set(id, item)
      const siblings = new Map<string, number>()
      node.childNodes.forEach((child, i) => {
        const name = child.nodeType === 3 && !child.nodeValue?.trim() ? "space" : child.nodeName
        const slot = siblings.get(name) ?? 0
        siblings.set(name, slot + 1)
        visit(child, id, i, `${position}/${name}:${slot}`)
      })
    }

    function reference(node: Node) {
      const root = node.getRootNode()
      if (root !== document) {
        detached.add(root)
        visit(root, null, 0, "")
      }
      return identify(node)
    }

    visit(document, null, 0, "0")
    initial = false
    const values = Object.fromEntries(Object.entries(read).flatMap(([name, get]) => {
      try {
        return [[name, describeValue(get(), reference)]]
      } catch {
        return []
      }
    }))
    return { nodes: [...nodes.values()], values, console: [] }
  }

  return { capture, identify, detached }
}

function describeValue(value: unknown, reference: (node: Node) => string): DomValue {
  if (value instanceof Node) {
    return { type: value.constructor.name, text: description(value), nodes: [reference(value)] }
  }
  if (value instanceof HTMLCollection || value instanceof NodeList) {
    return {
      type: value.constructor.name, text: `${value.constructor.name}(${value.length})`,
      nodes: Array.from(value, reference), length: value.length,
    }
  }
  return { type: value === null ? "null" : typeof value, text: description(value), nodes: [] }
}
