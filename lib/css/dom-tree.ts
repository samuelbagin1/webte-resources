/**
 * Strom prvkov zo zdrojového HTML scenára s rovnakými cestami, aké posiela
 * iframe (`body > ul:nth-child(1) > li:nth-child(2)`). HTML preto píš tak,
 * ako ho vidí prehliadač (s `<tbody>`, bez neuzavretých značiek).
 */

import { scanElements, type HtmlElement } from "@/lib/scenario/html-match"

/** Prvok stromu. */
export interface DomNode {
  path: string
  tag: string
  id?: string
  classes: string[]
  /** Atribúty okrem `class` a `id` ako text, napr. `href="https://…"`. */
  attrs: string
  /** Text priamo za otváracou značkou (skrátený). */
  text: string
  children: DomNode[]
}

function textAfter(html: string, end: number): string {
  const text = html.slice(end, html.indexOf("<", end)).trim()
  return text.length > 24 ? `${text.slice(0, 23)}…` : text
}

/** Postaví strom prvkov pod `body`. */
export function domTree(html: string): DomNode[] {
  const roots: DomNode[] = []
  const made = new Map<HtmlElement, DomNode>()
  for (const el of scanElements(html)) {
    const parent = made.get(el.ancestors.at(-1)!)
    const siblings = parent ? parent.children : roots
    const step = `${el.name}:nth-child(${siblings.length + 1})`
    const node: DomNode = {
      path: `${parent?.path ?? "body"} > ${step}`,
      tag: el.name,
      id: el.id,
      classes: el.classes,
      attrs: el.otherAttrs.replace(/\sid\s*=\s*("[^"]*"|'[^']*')/i, "").trim(),
      text: textAfter(html, el.end),
      children: [],
    }
    made.set(el, node)
    siblings.push(node)
  }
  return roots
}

/** Nájde prvok podľa cesty. */
export function findNode(
  nodes: readonly DomNode[],
  path: string
): DomNode | undefined {
  for (const node of nodes) {
    if (node.path === path) return node
    const inner = findNode(node.children, path)
    if (inner) return inner
  }
  return undefined
}

/** Krátky zápis prvku ako selektor: `li#akcia.cena`. */
export function nodeLabel(node: Pick<DomNode, "tag" | "id" | "classes">) {
  const id = node.id ? `#${node.id}` : ""
  return `${node.tag}${id}${node.classes.map((c) => `.${c}`).join("")}`
}
