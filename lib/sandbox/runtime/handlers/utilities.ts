import type { Reply, Request } from "../../protocol"

/** Text pravidiel vo vrstve `utilities` (aj vnorenej), v poradí dokumentu. */
function utilityRules(rules: CSSRuleList): string[] {
  return Array.from(rules).flatMap((rule) => {
    const group = rule as Partial<CSSLayerBlockRule>
    if (!group.cssRules) return []
    if (group.name !== "utilities") return utilityRules(group.cssRules)
    return Array.from(group.cssRules, (r) => r.cssText)
  })
}

/** Vráti CSS, ktoré Tailwind v prehliadači vygeneroval pre triedy v dokumente. */
export function handleUtilities(
  msg: Extract<Request, { type: "utilities" }>,
  send: (r: Reply) => void
) {
  const css = Array.from(document.styleSheets)
    .flatMap((sheet) => utilityRules(sheet.cssRules))
    .join("\n\n")
  send({ type: "result", id: msg.id, css })
}
