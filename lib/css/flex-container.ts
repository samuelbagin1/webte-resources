/** Karta flex kontajnera: zobrazený kód a vysvetlenie podľa zvolených hodnôt. */

import { listHtml } from "./flex-list"

export const DIRECTIONS = ["row", "column"] as const
export const JUSTIFY = [
  "flex-start",
  "center",
  "flex-end",
  "space-between",
  "space-evenly",
] as const
export const ALIGN = ["stretch", "flex-start", "center", "flex-end"] as const

export type ContainerState = {
  direction: (typeof DIRECTIONS)[number]
  justify: (typeof JUSTIFY)[number]
  align: (typeof ALIGN)[number]
  /** Násobok 4 px, aby mal triedu Tailwindu. */
  gap: number
}

const tw = (value: string) => value.replace("flex-", "").replace("space-", "")

export const CONTAINER_HTML = listHtml("lista", () => "")

/** CSS kontajnera so všetkými zvolenými hodnotami. */
export function containerCss({
  direction,
  justify,
  align,
  gap,
}: ContainerState): string {
  return `.lista {
  display: flex;
  flex-direction: ${direction};
  justify-content: ${justify};
  align-items: ${align};
  gap: ${gap}px;
  height: 240px;
}`
}

/** To isté triedami Tailwindu v HTML. */
export function containerTailwind({
  direction,
  justify,
  align,
  gap,
}: ContainerState): string {
  const main = `flex ${direction === "row" ? "flex-row" : "flex-col"} justify-${tw(justify)}`
  return listHtml(
    `\n  ${main}\n  items-${tw(align)} gap-${gap / 4} h-60\n`,
    () => ""
  )
}

/** Kam sa položky posunú po hlavnej osi. */
function justifyText({ direction, justify }: ContainerState): string {
  const row = direction === "row"
  return {
    "flex-start": `položky sú na začiatku, ${row ? "vľavo" : "hore"}`,
    center: `položky sú v strede ${row ? "vodorovne" : "zvisle"}`,
    "flex-end": `položky sú na konci, ${row ? "vpravo" : "dole"}`,
    "space-between":
      "prvá a posledná položka sú na okrajoch a voľné miesto je medzi nimi",
    "space-evenly":
      "voľné miesto sa rozdelí rovnako pred položky, medzi ne aj za ne",
  }[justify]
}

/** Kam sa položky posunú po priečnej osi. */
function alignText({ direction, align }: ContainerState): string {
  const [size, start, end] =
    direction === "row"
      ? ["výšku", "hore", "dole"]
      : ["šírku", "vľavo", "vpravo"]
  if (align === "stretch") return `položky sa roztiahnu na celú ${size}`
  const where = { "flex-start": start, center: "v strede", "flex-end": end }[
    align
  ]
  return `položky majú iba ${size} svojho obsahu a sú ${where}`
}

/** Čo práve robia obe osi. */
export function containerExplain(state: ContainerState): string {
  const [main, cross] =
    state.direction === "row"
      ? ["zľava doprava", "zhora nadol"]
      : ["zhora nadol", "zľava doprava"]
  return [
    `Hlavná os ide ${main}, priečna ${cross}.`,
    `\`justify-content\` pracuje po hlavnej osi: ${justifyText(state)}.`,
    `\`align-items\` pracuje po priečnej osi: ${alignText(state)}.`,
    state.gap > 0 &&
      `\`gap\` drží medzi susedmi aspoň ${state.gap} px, na okraje kontajnera nič nepridá.`,
  ]
    .filter(Boolean)
    .join("\n\n")
}
