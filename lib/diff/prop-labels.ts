/** Slovenské názvy CSS vlastností pre panel „Čo sa zmenilo“. */

const SIDES: Record<string, string> = {
  top: "hore",
  right: "vpravo",
  bottom: "dole",
  left: "vľavo",
}

const LABELS: Record<string, string> = {
  width: "šírka",
  height: "výška",
  "box-width": "šírka boxu",
  "box-height": "výška boxu",
  "min-width": "min. šírka",
  "max-width": "max. šírka",
  "min-height": "min. výška",
  "max-height": "max. výška",
  color: "farba",
  "font-size": "veľkosť písma",
  "font-weight": "hrúbka písma",
  "line-height": "výška riadku",
  "background-color": "pozadie",
  background: "pozadie",
  "text-align": "zarovnanie textu",
  "text-transform": "veľkosť písmen",
  "border-radius": "zaoblenie",
  "border-color": "farba okraja",
  "border-width": "šírka okraja",
  "border-style": "štýl okraja",
  opacity: "priehľadnosť",
  display: "zobrazenie",
  "text-decoration-line": "čiara textu",
  "text-decoration-thickness": "hrúbka podčiarknutia",
  "text-underline-offset": "odstup podčiarknutia",
  "font-style": "štýl písma",
  "font-family": "písmo",
  "vertical-align": "zvislé zarovnanie",
  "white-space": "medzery a zalomenie",
  position: "pozícia",
  gap: "medzera",
  padding: "padding",
  margin: "margin",
}

/** Názov vlastnosti po slovensky; neznáma vlastnosť sa vráti nezmenená. */
export function propLabel(prop: string): string {
  const direct = LABELS[prop]
  if (direct) return direct
  const spacing = /^(padding|margin)-(top|right|bottom|left)$/.exec(prop)
  if (spacing) return `${spacing[1]} ${SIDES[spacing[2]]}`
  const border = /^border-(top|right|bottom|left)-(width|style|color)$/.exec(
    prop
  )
  if (border) {
    return `${LABELS[`border-${border[2]}`]} ${SIDES[border[1]]}`
  }
  return prop
}
