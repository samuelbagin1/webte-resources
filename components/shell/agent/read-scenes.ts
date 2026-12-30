/** Číta zo stránky stav scén pre nástroje WebMCP. Berie iba text, ktorý vykreslil web. */

import type { AgentScene } from "@/lib/agent"

const HIDDEN_LINES = ["dim", "removed", "gone"]

/** Text riadku bez popisu stavu pre čítače obrazovky. */
function lineText(line: Element): string {
  const code = line.querySelector("[data-code]")?.cloneNode(true) as Element | undefined
  code?.querySelectorAll(".sr-only").forEach((hidden) => hidden.remove())
  return code?.textContent ?? ""
}

/** Riadky platné v kroku: bez budúcich, odstránených a vypnutých. */
function codeOf(panel: Element | null): string {
  if (!panel) return ""
  return [...panel.querySelectorAll("[data-line]")]
    .filter((line) => !HIDDEN_LINES.includes(line.getAttribute("data-mark") ?? ""))
    .filter((line) => !line.querySelector("[data-off]"))
    .map(lineText)
    .join("\n")
}

/** Zmeny a vysvetlenie zobrazeného kroku. */
function resultOf(root: Element): Pick<AgentScene, "changes" | "explanation" | "note"> {
  const explanation = root.querySelector("[data-step-explain]")?.textContent ?? null
  // Do mini konzoly píše používateľ, jeho text sa agentovi neposiela.
  if (root.querySelector("[data-user-input]")) {
    return { changes: null, explanation, note: "Scéna má konzolu, zmeny sa neposielajú." }
  }
  const panels = [...root.querySelectorAll("[data-step-changes]")]
  if (!panels.length || panels.some((p) => p.getAttribute("aria-busy") === "true")) {
    return { changes: null, explanation }
  }
  const changes = panels.flatMap((p) => [...p.querySelectorAll("[data-change]")])
  return { changes: changes.map((c) => c.getAttribute("data-change")!.trim()), explanation }
}

function sceneOf(root: Element): AgentScene {
  // Pri HTML a JavaScripte vedľa seba sa krokuje JavaScript.
  const panel = root.querySelector('[data-code-tab="js"]') ?? root.querySelector("[data-code-tab]")
  const pair = [...root.querySelectorAll("[data-code-pair] [data-code-tab]")]
  return {
    scene: root.getAttribute("data-step-scene")!,
    title: root.getAttribute("aria-label") ?? "",
    step: Number(root.getAttribute("data-step")),
    steps: Number(root.getAttribute("data-step-count")),
    stepTitle: root.getAttribute("data-step-title") ?? "",
    language: panel?.getAttribute("data-code-tab") ?? null,
    // Dva kódy vedľa seba patria k jednému kroku.
    code: pair.length ? pair.map(codeOf).join("\n\n") : codeOf(panel),
    ...resultOf(root),
  }
}

/** Všetky krokované scény na stránke v poradí zobrazenia. */
export function readScenes(document: Document): AgentScene[] {
  return [...document.querySelectorAll("[data-step-scene]")].map(sceneOf)
}
