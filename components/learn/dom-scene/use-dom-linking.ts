import { useCallback, useEffect, useMemo } from "react"

import type { CodeTabId } from "@/lib/code/tabs"
import type { DomNode } from "@/lib/dom/types"
import type { DomScenario } from "@/lib/scenario/dom"

import { useLineFlash } from "../use-line-flash"
import type { useDomStep } from "./use-dom-step"

type Preview = ReturnType<typeof useDomStep>

function pathOf(node: DomNode, nodes: DomNode[]): string | undefined {
  if (node.path) return node.path
  const parent = nodes.find((candidate) => candidate.id === node.parent)
  return parent ? pathOf(parent, nodes) : undefined
}

function htmlLines(html: string, node?: DomNode) {
  if (node?.nodeType !== 1) return []
  const tag = new RegExp(`<${node.nodeName.toLowerCase()}(?=[\\s>/])`, "i")
  const id = node.attrs.id
  return html.split("\n").flatMap((line, i) => {
    const matchesId = !id || line.includes(`id="${id}"`) || line.includes(`id='${id}'`)
    return tag.test(line) && matchesId ? [i] : []
  })
}

/** Prepája aktuálne výsledky a riadky kódu s elementmi v náhľade. */
export function useDomLinking(preview: Preview, scenario: DomScenario, index: number, focus: readonly string[], html: string) {
  const { root, flash } = useLineFlash()
  const { shown, client } = preview
  const paths = (shown?.snapshot.nodes ?? []).filter((n) => focus.includes(n.id) && n.path).map((n) => n.path)
  const selector = paths.join(", ")
  const lines = useMemo(() => scenario.code.introducedAt.flatMap(
    (step, i) => step === index ? [i] : []
  ), [scenario, index])

  const flashNode = useCallback((node?: DomNode) => {
    if (scenario.mode === "parser") return flash(lines)
    // Panel, ktorý práve nie je vykreslený (záložka na mobile), sa preskočí.
    flash(htmlLines(html, node), "html")
    flash(lines, "js")
  }, [flash, scenario, html, lines])

  useEffect(() => {
    if (!shown) return
    void client.highlight(selector || ":root", "target", selector ? -1 : 0, true).catch(() => {})
  }, [client, shown, selector])

  useEffect(() => client.on((event) => {
    if (event.type !== "click" || !shown) return
    flashNode(shown.snapshot.nodes.find((node) => node.path === event.path))
  }), [client, flashNode, shown])

  function highlight(target?: string) {
    if (shown) void client.highlight(target ?? ":root", "hover", target ? 1200 : 0, true).catch(() => {})
  }

  return {
    root,
    select(node: DomNode) {
      if (shown) highlight(pathOf(node, shown.snapshot.nodes))
      flashNode(node)
    },
    hover(line: number | null, tab: CodeTabId) {
      if (line === null) return highlight()
      if (tab === "html" && scenario.mode === "js") {
        const tag = /<([a-z][\w-]*)\b/i.exec(html.split("\n")[line])?.[1]
        return highlight(tag)
      }
      highlight(scenario.code.introducedAt[line] === index ? selector || undefined : undefined)
    },
  }
}
