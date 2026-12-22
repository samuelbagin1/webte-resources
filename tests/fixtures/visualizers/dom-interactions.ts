import type { DomSnapshot } from "@/lib/dom/types"
import { orderQuestion } from "@/lib/scenario/order-question"

import { domTreeFixture } from "./dom"

export const layerStackFixture: NonNullable<DomSnapshot["prototype"]> = {
  layers: [
    { name: "EventTarget", members: ["addEventListener"] },
    { name: "Node", members: ["appendChild"] },
    { name: "Element", members: ["classList"] },
    { name: "HTMLElement", members: ["click"] },
    { name: "HTMLButtonElement", members: ["disabled"] },
  ],
  active: ["click", "disabled"], revision: 1,
}

export const eventPathFixture: Pick<DomSnapshot, "event" | "nodes"> = {
  nodes: domTreeFixture.nodes.map((node) => node.id === "p" ? { ...node, listeners: 2 } : node),
  event: {
    type: "click", target: "<button>", clientX: 24, revision: 1,
    path: ["<button>", "<p>", "<body>", "<html>", "#document", "window"],
    visits: [
      { currentTarget: "<p>", phase: 1, pathIndex: 1 },
      { currentTarget: "<button>", phase: 2, pathIndex: 0 },
      { currentTarget: "<p>", phase: 3, pathIndex: 1 },
    ],
  },
}

export const orderQuizFixture = orderQuestion({
  items: [{ id: "c", label: "Bublanie" }, { id: "a", label: "Zachytávanie" }, { id: "b", label: "Cieľ" }],
  answer: ["a", "b", "c"],
  explain: "Bublanie nasleduje po poslucháčoch na cieli.",
})
