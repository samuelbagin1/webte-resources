import type { DomNode, DomValue } from "./types"

/** Textová podoba uzla aj pre biele znaky a komentáre. */
export function domLabel(node: DomNode): string {
  switch (node.nodeType) {
    case 1: return `<${node.nodeName.toLowerCase()}${node.attrs.id ? `#${node.attrs.id}` : ""}>`
    case 3: return `#text ${JSON.stringify(node.nodeValue)}`
    case 8: return `<!--${node.nodeValue}-->`
    case 10: return `<!DOCTYPE ${node.nodeName}>`
    default: return node.nodeName
  }
}

/** Textový uzol zložený iba z bielych znakov HTML. */
export const isWhitespace = (node: DomNode) =>
  node.nodeType === 3 && /^[\t\n\f\r ]+$/.test(node.nodeValue ?? "")

/** Zachová viditeľnú podobu reťazca s bielymi znakmi na okrajoch. */
export function domValueText(value: DomValue): string {
  return value.type === "string" && (value.text === "" || value.text.trim() !== value.text)
    ? JSON.stringify(value.text)
    : value.text
}
