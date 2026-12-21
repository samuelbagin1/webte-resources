/**
 * Orientačné body (landmarks), ktoré z HTML vzniknú v strome prístupnosti,
 * podľa HTML Accessibility API Mappings: `header` a `footer` iba mimo
 * `article`, `aside`, `main`, `nav` a `section`; `section` a `form` iba s
 * prístupným názvom; `article` nie je orientačný bod.
 */

import { domTree, type DomNode } from "@/lib/css/dom-tree"

const SCOPING = new Set(["article", "aside", "main", "nav", "section"])
const SECTIONING = new Set(["article", "aside", "nav", "section"])
const NAMED = /\saria-(label|labelledby)\s*=|\stitle\s*=/i

/** Orientačný bod a prvok, ktorý ho vytvoril. */
export interface Landmark {
  role: string
  tag: string
}

const ALWAYS: Record<string, string> = { nav: "navigation", main: "main" }
const TOP_ONLY: Record<string, string> = {
  header: "banner",
  footer: "contentinfo",
}
const IF_NAMED: Record<string, string> = { section: "region", form: "form" }

/** Rola prvku s predkami `ancestors`, ak je orientačným bodom. */
export function landmarkRole(
  node: Pick<DomNode, "tag" | "attrs">,
  ancestors: readonly string[]
): string | null {
  const { tag } = node
  const named = NAMED.test(` ${node.attrs}`)
  if (tag in TOP_ONLY) {
    return ancestors.some((a) => SCOPING.has(a)) ? null : TOP_ONLY[tag]
  }
  if (tag === "aside") {
    const nested = ancestors.some((a) => SECTIONING.has(a))
    return nested && !named ? null : "complementary"
  }
  if (tag in IF_NAMED) return named ? IF_NAMED[tag] : null
  return ALWAYS[tag] ?? null
}

/** Orientačné body dokumentu v poradí, v akom sú v HTML. */
export function landmarks(html: string): Landmark[] {
  const out: Landmark[] = []
  const walk = (nodes: readonly DomNode[], ancestors: string[]) => {
    for (const node of nodes) {
      const role = landmarkRole(node, ancestors)
      if (role) out.push({ role, tag: node.tag })
      walk(node.children, [...ancestors, node.tag])
    }
  }
  walk(domTree(html), [])
  return out
}
