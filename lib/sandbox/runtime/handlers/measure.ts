import type { Box, Reply, Request, Sides } from "../../protocol"
import { selectAll } from "../select"

const px = (v: string) => parseFloat(v) || 0

function sides(cs: CSSStyleDeclaration, prefix: string, suffix = ""): Sides {
  const get = (side: string) =>
    px(cs.getPropertyValue(`${prefix}-${side}${suffix}`))
  return {
    top: get("top"),
    right: get("right"),
    bottom: get("bottom"),
    left: get("left"),
  }
}

/** Box metriky jedného prvku (px, border-box obdĺžnik vzhľadom na viewport iframe). */
export function measureElement(el: Element): Box {
  const cs = getComputedStyle(el)
  const r = el.getBoundingClientRect()
  const padding = sides(cs, "padding")
  const border = sides(cs, "border", "-width")
  return {
    content: {
      w: r.width - padding.left - padding.right - border.left - border.right,
      h: r.height - padding.top - padding.bottom - border.top - border.bottom,
    },
    padding,
    border,
    margin: sides(cs, "margin"),
    rect: { x: r.x, y: r.y, w: r.width, h: r.height },
    sizing: cs.boxSizing || "content-box",
  }
}

/** Vráti box metriky každého prvku zhodného so selektorom. */
export function handleMeasure(
  msg: Extract<Request, { type: "measure" }>,
  send: (r: Reply) => void
) {
  const boxes = selectAll(msg.selector).map(measureElement)
  send({ type: "result", id: msg.id, count: boxes.length, boxes })
}
