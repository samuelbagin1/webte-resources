import type { RenderingInspection, Reply, Request } from "../../protocol"
import { cssPath } from "../select"
import { measureElement } from "./measure"

function readNodes(node: Node, depth = 0, parentBox = true): RenderingInspection["nodes"] {
  if (node instanceof Element) {
    const display = getComputedStyle(node).display
    const box = parentBox && display !== "none"
    const label = `<${node.localName}${node.id ? `#${node.id}` : ""}>`
    return [{ depth, label, display, box }, ...Array.from(node.childNodes).flatMap(
      (child) => readNodes(child, depth + 1, box)
    )]
  }
  const text = node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
  return text ? [{ depth, label: JSON.stringify(text), box: parentBox }] : []
}

function inTabOrder(element: HTMLElement, display: string, visibility: string) {
  return element.tabIndex >= 0 && !element.matches(":disabled") &&
    display !== "none" && visibility === "visible" && element.getClientRects().length > 0
}

/** Odčíta stav malého podstromu a CSS pravidlá ukážky z existujúceho iframe. */
export function handleInspectRendering(
  msg: Extract<Request, { type: "inspect-rendering" }>,
  send: (reply: Reply) => void
) {
  const element = document.querySelector<HTMLElement>(msg.selector)
  if (!element) throw new Error("V náhľade chýba sledovaný prvok.")
  const sheet = document.querySelector<HTMLStyleElement>("style#lesson")?.sheet
  const { rect, padding, content, styles = {} } = measureElement(element, [
    "display", "visibility", "opacity", "background-color", "color",
  ])
  const { display, visibility, opacity, color } = styles
  send({
    id: msg.id, type: "result",
    rendering: {
      nodes: readNodes(element),
      rules: Array.from(sheet?.cssRules ?? [], (rule) => rule.cssText),
      display, visibility, opacity, color, background: styles["background-color"],
      text: (element.innerText ?? element.textContent).trim(),
      previewHeight: Math.ceil(document.body.getBoundingClientRect().height),
      rect, padding, content, tag: element.localName, path: cssPath(element),
      role: element.getAttribute("role"), label: element.getAttribute("aria-label"),
      expanded: element.getAttribute("aria-expanded"),
      ariaHidden: element.getAttribute("aria-hidden") === "true",
      tabStop: inTabOrder(element, display, visibility),
    },
  })
}
