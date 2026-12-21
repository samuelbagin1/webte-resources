/**
 * Selektorový golf: vyhodnotí selektor nad HTML výzvy. Pracuje s prvkom
 * (`body` dokumentu z `DOMParser`), cesty majú rovnaký tvar ako `domTree`.
 */

function pathOf(el: Element, root: Element): string {
  const parts: string[] = []
  for (let node = el; node !== root; node = node.parentElement!) {
    const index = Array.from(node.parentElement!.children).indexOf(node) + 1
    parts.unshift(`${node.localName}:nth-child(${index})`)
  }
  return ["body", ...parts].join(" > ")
}

/** Cesty prvkov pod `root`, ktoré selektor vyberie; `null` pri neplatnom zápise. */
export function matchPaths(root: Element, selector: string): string[] | null {
  try {
    return Array.from(root.querySelectorAll(selector), (el) => pathOf(el, root))
  } catch {
    return null
  }
}

/** Vybral selektor presne tie isté prvky ako cieľ? */
export function sameMatches(
  paths: readonly string[],
  goal: readonly string[]
): boolean {
  return paths.length === goal.length && paths.every((p) => goal.includes(p))
}
