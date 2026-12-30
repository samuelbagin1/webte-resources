/** Karty flex položiek: zobrazený kód a vysvetlenia podľa zvolených a nameraných hodnôt. */

import { listHtml } from "./flex-list"

/** Šírka položky v karte `flex-wrap`. */
export const ITEM_PX = 96

/** Najmenšia šírka, do ktorej sa zmestia všetky štyri položky. */
export const FIT_PX = 4 * ITEM_PX + 3 * 8

export type WrapState = {
  /** `flex-shrink: 0` na logu v ukážke bez zalomenia. */
  keepLogo: boolean
  /** `flex-grow: 1` na položkách v ukážke so zalomením. */
  fill: boolean
}

/** Čo sa v ukážke naozaj nameralo. */
export type FlexMeasure = {
  /** Vnútorná šírka kontajnera v px; 0, kým sa nemeralo. */
  inner: number
  widths: readonly number[]
  rows: number
  overflow: boolean
}

const wrapItem = (name: string) =>
  name === "Logo" ? "polozka logo" : "polozka"

export const WRAP_HTML = `${listHtml("lista nowrap", wrapItem)}\n${listHtml("lista wrap", wrapItem)}`

/** CSS karty `flex-wrap`: dva zoznamy, ktoré sa líšia iba touto vlastnosťou. */
export function wrapCss({ keepLogo, fill }: WrapState): string {
  const lines = [
    ".lista {\n  display: flex;\n  gap: 8px;\n}",
    `.polozka { width: ${ITEM_PX}px; }`,
    ".nowrap { flex-wrap: nowrap; }",
    ".wrap { flex-wrap: wrap; }",
  ]
  if (keepLogo) lines.push(".nowrap .logo { flex-shrink: 0; }")
  if (fill) lines.push(".wrap .polozka { flex-grow: 1; }")
  return lines.join("\n")
}

/** To isté triedami Tailwindu v HTML. */
export function wrapTailwind({ keepLogo, fill }: WrapState): string {
  const first = listHtml("flex flex-nowrap gap-2", (name) =>
    keepLogo && name === "Logo" ? "w-24 shrink-0" : "w-24"
  )
  const second = listHtml("flex flex-wrap gap-2", () =>
    fill ? "w-24 grow" : "w-24"
  )
  return `${first}\n${second}`
}

/** Čo sa stalo bez zalomenia; vychádza z nameraných šírok. */
export function nowrapExplain(
  keepLogo: boolean,
  { widths, overflow }: FlexMeasure
): string {
  const others = widths.slice(keepLogo ? 1 : 0)
  const [min, max] = [Math.min(...others), Math.max(...others)]
  if (min >= ITEM_PX) {
    const text = `Všetky položky sa zmestili po ${ITEM_PX} px, netreba nič zmenšiť.`
    return keepLogo
      ? `${text} \`flex-shrink: 0\` sa prejaví až v užšom kontajneri.`
      : text
  }
  const size = min === max ? `${min} px` : `${min} až ${max} px`
  const text = keepLogo
    ? `Logo ostalo na ${ITEM_PX} px, ostatné položky sa zmenšili na ${size}.`
    : `Položky ostali v jednom riadku, preto sa zmenšili z ${ITEM_PX} na ${size}.`
  return overflow
    ? `${text} Menšie než ich text už byť nemôžu, preto pretŕčajú z kontajnera.`
    : text
}

/** Čo sa stalo so zalomením. */
export function wrapExplain(fill: boolean, { rows }: FlexMeasure): string {
  if (rows === 1)
    return fill
      ? "Všetky položky sa zmestili do jedného riadku a spolu ho vyplnili."
      : `Všetky položky sa zmestili po ${ITEM_PX} px, netreba nič zalomiť.`
  return fill
    ? `Riadky sú ${rows} a položky v každom z nich vyplnia celú šírku. Takto sa skladajú napríklad karty produktov.`
    : `Čo sa nezmestí, prejde do ďalšieho riadku. Riadky sú ${rows} a každá položka má stále ${ITEM_PX} px.`
}

export const AUTO = ["žiadna", "Domov", "Kontakt"] as const
export type AutoItem = (typeof AUTO)[number]

export const AUTO_HTML = listHtml("lista", (name) =>
  name === "Domov" || name === "Kontakt" ? name.toLowerCase() : ""
)

/** CSS karty `margin-left: auto`. */
export function autoCss(item: AutoItem): string {
  const base = ".lista {\n  display: flex;\n  gap: 8px;\n}"
  return item === "žiadna"
    ? base
    : `${base}\n.${item.toLowerCase()} {\n  margin-left: auto;\n}`
}

/** To isté triedami Tailwindu v HTML. */
export function autoTailwind(item: AutoItem): string {
  return listHtml("flex gap-2", (name) => (name === item ? "ml-auto" : ""))
}

/** Kto sa posunul a prečo. */
export function autoExplain(item: AutoItem): string {
  if (item === "žiadna")
    return "Položky stoja na začiatku a voľné miesto ostane vpravo. Vyber položku, ktorá dostane `margin-left: auto`."
  const start = `Automatický okraj pohltí všetko voľné miesto naľavo od položky ${item}.`
  return item === "Domov"
    ? `${start} Logo ostane vľavo, Domov a všetko za ním sa odsunie doprava. Takto vyzerá väčšina menu.`
    : `${start} Odsunie sa preto na pravý okraj iba ona, ostatné ostanú vľavo.`
}

export const GROW_ITEMS = [
  { name: "A", width: 40 },
  { name: "B", width: 80 },
  { name: "C", width: 120 },
] as const

/** Súčet medzier medzi tromi položkami. */
const GAPS = 16

export type GrowState = { grow: readonly number[]; basis0: boolean }

export const GROW_HTML = `<div class="lista">
${GROW_ITEMS.map(({ name }) => `  <div class="polozka ${name.toLowerCase()}">${name}</div>`).join("\n")}
</div>`

/** CSS karty `flex-grow`. */
export function growCss({ grow, basis0 }: GrowState): string {
  const items = GROW_ITEMS.map(
    ({ name, width }, i) =>
      `.${name.toLowerCase()} { width: ${width}px; flex-grow: ${grow[i]}; }`
  )
  const lines = [".lista {\n  display: flex;\n  gap: 8px;\n}", ...items]
  if (basis0) lines.push(".polozka { flex-basis: 0; }")
  return lines.join("\n")
}

/** To isté triedami Tailwindu v HTML. */
export function growTailwind({ grow, basis0 }: GrowState): string {
  const items = GROW_ITEMS.map(
    ({ name, width }, i) =>
      `  <div class="w-${width / 4} grow-${grow[i]}${basis0 ? " basis-0" : ""}">${name}</div>`
  )
  return `<div class="flex gap-2">\n${items.join("\n")}\n</div>`
}

/** Z čoho vznikli namerané šírky. */
export function growExplain(
  { grow, basis0 }: GrowState,
  inner: number
): string {
  const ratio = grow.join(" : ")
  const zero = grow.includes(0)
  if (grow.every((g) => g === 0))
    return basis0
      ? "Žiadna položka nerastie a základ je 0, preto má každá iba šírku svojho textu."
      : "Žiadna položka nerastie. Ostali na svojej šírke 40, 80 a 120 px a vpravo je voľné miesto."
  const px = (value: number) => (inner > 0 ? ` (${value} px)` : "")
  const free = GROW_ITEMS.reduce(
    (rest, { width }) => rest - width,
    inner - GAPS
  )
  const text = basis0
    ? `Základ je 0, preto sa nedelí iba zvyšok, ale celé miesto${zero ? "" : px(inner - GAPS)} v pomere ${ratio}.`
    : `Základ je \`width\`: 40, 80 a 120 px. Voľné miesto${px(free)} sa rozdelí v pomere ${ratio} a pripočíta sa k nemu.`
  if (zero) return `${text} Položka s 0 nerastie.`
  return basis0 && new Set(grow).size === 1
    ? `${text} Položky sú rovnako široké. Kratší zápis je \`flex: 1\`.`
    : text
}
