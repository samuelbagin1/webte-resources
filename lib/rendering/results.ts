import type { ChangeRow } from "../diff/style-diff"
import type { AriaStage, PipelineStage } from "../scenario/rendering"
import type { RenderingInspection } from "./inspection"

const absent = "—"
/** Slovenský popis logickej hodnoty. */
export const yesNo = (value: boolean) => value ? "áno" : "nie"
/** Zaokrúhli súradnice na desatinu CSS pixelu. */
export const rounded = (px: number) => Number(px.toFixed(1))
/** Zapíše rozmery CSS boxu v pixeloch. */
export const size = ({ w, h }: RenderingInspection["rect"]) => `${rounded(w)} × ${rounded(h)} px`

function row(label: string, after: string, before = absent): ChangeRow {
  return { selector: "", label, prop: label, count: 1, before, after }
}

/** Odvodí členstvo v oboch modeloch pre prvok tejto ukážky. */
export function treeMembership(snapshot: RenderingInspection) {
  const render = snapshot.display !== "none"
  return {
    DOM: snapshot.nodes.length > 0,
    Render: render,
    Accessibility: render && snapshot.visibility === "visible" && !snapshot.ariaHidden,
  }
}

/** Vyberie hlavné merania pre aktuálnu stanicu. */
export function pipelineRows(stage: PipelineStage, s: RenderingInspection): ChangeRow[] {
  switch (stage) {
    case "dom":
      return [row("Uzly v ukážke", String(s.nodes.length))]
    case "cssom":
      return [row("Pravidlá CSSOM", String(s.rules.length))]
    case "render":
      return [row("Box prvku span", yesNo(s.nodes.some((node) => node.label === "<span>" && node.box))), row("span v DOM", yesNo(s.nodes.some((node) => node.label === "<span>")))]
    case "layout":
      return [row("Rozmer boxu", size(s.rect))]
    case "paint":
      return [row("Pozadie", s.background), row("Text", s.color)]
  }
}

function presence(value: boolean) {
  return value ? "je v strome" : "chýba v strome"
}

/** Uprednostní zmeny členstva pri porovnaní dvoch stavov. */
export function treeRows(current: RenderingInspection, previous?: RenderingInspection): ChangeRow[] {
  if (!previous) return [{ ...row("Stav", absent), summary: "Zatiaľ bez zmien. Vyskúšaj niektorý prepínač." }]
  const trees = treeMembership(current)
  const before = treeMembership(previous)
  const rows = (Object.keys(trees) as (keyof typeof trees)[]).flatMap((key) => {
    if (before[key] === trees[key]) return []
    return [row(key, presence(trees[key]), presence(before[key]))]
  })
  if (rows.length) return rows
  const facts = [
    ["Priehľadnosť", current.opacity, previous.opacity],
    ["Fokus cez Tab", yesNo(current.tabStop), yesNo(previous.tabStop)],
    ["display", current.display, previous.display],
    ["visibility", current.visibility, previous.visibility],
  ] as const
  const changed = facts.find(([, after, from]) => after !== from)
  return [changed ? row(changed[0], changed[1], changed[2]) : row("Prítomnosť v stromoch", "bez zmeny", "rovnaká")]
}

/** Odvodí rolu a názov pre dve konkrétne značky ukážky. */
export function ariaFacts(s: RenderingInspection) {
  const role = s.role ?? (s.tag === "button" ? "button" : absent)
  const name = s.label ?? (role === "button" ? s.text : absent)
  const expanded = s.expanded === null ? absent : s.expanded === "true" ? "rozbalené" : "zbalené"
  return { role, name, expanded, tab: yesNo(s.tabStop), native: s.tag === "button" }
}

/** Odčítané hodnoty, ktoré ilustrujú zmenu aktuálneho kroku. */
export function ariaRows(stage: AriaStage, s: RenderingInspection): ChangeRow[] {
  const facts = ariaFacts(s)
  switch (stage) {
    case "click":
      return [row("Prvok", `<${s.tag}>`), row("Fokus cez Tab", facts.tab)]
    case "role":
      return [row("Rola", facts.role)]
    case "tabindex":
      return [row("Fokus cez Tab", facts.tab, "nie")]
    case "label":
      return [row("Názov", facts.name, s.text)]
    case "expanded":
      return [row("Stav menu", facts.expanded)]
    case "native":
      return [row("Prvok", `<${s.tag}>`, "<div>"), row("Aktivácia Enterom a medzerníkom", yesNo(facts.native), "nie")]
  }
}

/** Zloží výkladový text z údajov prvku pre hlasovú ukážku. */
export function readerText(s: RenderingInspection) {
  const { role, name, expanded } = ariaFacts(s)
  if (role !== "button") return s.text
  return [name, "tlačidlo", s.expanded !== null && expanded].filter(Boolean).join(", ")
}
