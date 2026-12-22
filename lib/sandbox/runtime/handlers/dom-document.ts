/** Nahradí kostru skutočným výsledkom HTML parsera vrátane uzlov dokumentu. */
export function loadDom(html: string, css = "") {
  const parsed = new DOMParser().parseFromString(html, "text/html")
  document.replaceChildren()
  for (const node of Array.from(parsed.childNodes)) document.appendChild(document.adoptNode(node))
  // Konštruovaný štýl nie je uzlom dokumentu ani zhodou selektora.
  if (typeof CSSStyleSheet.prototype.replaceSync === "function") {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(`@layer preview { body { font-family: system-ui, sans-serif; }
      button, input, select, textarea { font-family: inherit; } }\n${css}`)
    document.adoptedStyleSheets = [sheet]
  }
}
