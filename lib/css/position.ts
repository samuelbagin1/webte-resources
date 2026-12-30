/** Štyri hodnoty `position` v karte s posuvníkmi: rozsahy, texty a zobrazený kód. */

export type Offset = { top: number; left: number }

/** Rozsah posuvníka v px; krok je 4 px, aby mala každá hodnota triedu Tailwindu. */
export type Range = { min: number; max: number }

export type PositionValue = {
  id: "relative" | "absolute" | "fixed" | "sticky"
  /** Hlavná myšlienka jednou vetou, stojí pri nadpise. */
  gist: string
  explain: string
  start: Offset
  top: Range
  /** Chýba, ak posun do strany nemá v ukážke účinok. */
  left?: Range
  /** Ukážka má dlhý obsah a dá sa posúvať. */
  scroll?: boolean
}

export const STEP = 4

export const POSITIONS: readonly PositionValue[] = [
  {
    id: "relative",
    gist: "Posunie sa od svojho pôvodného miesta.",
    explain:
      "Pôvodné miesto (čiarkované) ostane prázdne, preto sa tretí blok nepohne. Pri `top: 0` a `left: 0` je štítok presne tam, kde by bol bez `position`.",
    start: { top: 12, left: 40 },
    top: { min: -40, max: 80 },
    left: { min: -40, max: 160 },
  },
  {
    id: "absolute",
    gist: "Vypadne z toku a meria sa od najbližšieho pozicovaného predka.",
    explain:
      "Tretí blok zaberie miesto štítka. Žltý rodič nemá `position`, preto sa `top` a `left` merajú od rohu stránky. Zapni prepínač a štítok sa začne merať od rodiča.",
    start: { top: 0, left: 0 },
    top: { min: 0, max: 120 },
    left: { min: 0, max: 200 },
  },
  {
    id: "fixed",
    gist: "Drží sa okna, aj keď stránku posúvaš.",
    explain:
      "Posúvaj obsah ukážky: štítok ostane na mieste. Aj tu vypadne z toku. Hodí sa na tlačidlo, ktoré má byť stále po ruke.",
    start: { top: 120, left: 180 },
    top: { min: 0, max: 144 },
    left: { min: 0, max: 200 },
    scroll: true,
  },
  {
    id: "sticky",
    gist: "Ide s textom a pri okraji sa prilepí.",
    explain:
      "Posúvaj obsah ukážky: štítok sa zastaví vo vzdialenosti `top` od horného okraja. Bez `top` by sa neprilepil. Hodí sa na menu alebo hlavičku tabuľky.",
    start: { top: 0, left: 0 },
    top: { min: 0, max: 80 },
    scroll: true,
  },
]

/** Vysvetlenie pre `absolute`, keď má rodič `position: relative`. */
export const IN_PARENT =
  "Rodič má `position: relative`, preto sa `top` a `left` merajú od jeho rohu. Štítok ostane pri rodičovi, nech je na stránke kdekoľvek. Takto sa robí napríklad odznak na karte."

const px = (value: number) => (value === 0 ? "0" : `${value}px`)

const spacing = (side: string, value: number) =>
  `${value < 0 ? "-" : ""}${side}-${Math.abs(value) / STEP}`

/** HTML k zápisu v CSS; je rovnaké pri všetkých hodnotách. */
export const POSITION_HTML = `<div class="obal">
  <div>Prvý blok</div>
  <div class="stitok">Štítok</div>
  <div>Tretí blok</div>
</div>`

/** CSS ukážky pre nastavený posun. */
export function positionCss(
  { id, left }: PositionValue,
  offset: Offset,
  inParent: boolean
): string {
  const lines = [`  position: ${id};`, `  top: ${px(offset.top)};`]
  if (left) lines.push(`  left: ${px(offset.left)};`)
  const tag = `.stitok {\n${lines.join("\n")}\n}`
  return inParent ? `.obal {\n  position: relative;\n}\n${tag}` : tag
}

/** To isté triedami Tailwindu v HTML. */
export function positionHtml(
  { id, left }: PositionValue,
  offset: Offset,
  inParent: boolean
): string {
  const classes = [
    id,
    spacing("top", offset.top),
    ...(left ? [spacing("left", offset.left)] : []),
  ].join(" ")
  return `<div${inParent ? ' class="relative"' : ""}>
  <div>Prvý blok</div>
  <div class="${classes}">
    Štítok
  </div>
  <div>Tretí blok</div>
</div>`
}
