/** Vyberie prvky podľa selektora; neplatný selektor premení na zrozumiteľnú chybu po slovensky. */
export function selectAll(selector: string): Element[] {
  try {
    return Array.from(document.querySelectorAll(selector))
  } catch {
    // `querySelectorAll` zlyhá iba na neplatnej syntaxi (DOMException `SyntaxError`).
    throw new Error(`Neplatný selektor: ${selector}`)
  }
}

/** Stabilná CSS cesta k prvku od `body`, napr. `body > div:nth-child(2) > p:nth-child(1)`. */
export function cssPath(el: Element): string {
  const parts: string[] = []
  let node: Element | null = el
  while (node && node !== document.body && node !== document.documentElement) {
    const parent: Element | null = node.parentElement
    const index = parent ? Array.from(parent.children).indexOf(node) + 1 : 1
    parts.unshift(`${node.localName}:nth-child(${index})`)
    node = parent
  }
  const root = node === document.documentElement ? "html" : "body"
  return [root, ...parts].join(" > ")
}

/** Cesta elementov od koreňa vrátane prvkov v head. */
export function documentPath(element: Element): string {
  const parent = element.parentElement
  if (!parent) return ":root"
  const index = Array.from(parent.children).indexOf(element) + 1
  return `${documentPath(parent)} > :nth-child(${index})`
}
