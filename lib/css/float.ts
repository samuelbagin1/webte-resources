/** Karta `float`: obrázok, ktorý obteká text, a zobrazený kód. */

export const FLOATS = ["none", "left", "right"] as const
export type FloatSide = (typeof FLOATS)[number]

export type FloatState = { side: FloatSide; clear: boolean }

/** HTML k zápisu v CSS. */
export const FLOAT_HTML = `<img class="obrazok"
  src="foto.jpg" alt="Fotka">
<p>Prvý odsek…</p>
<p class="druhy">Druhý odsek…</p>`

/** CSS pre zvolenú stranu a `clear`. */
export function floatCss({ side, clear }: FloatState): string {
  const image = `.obrazok {\n  float: ${side};\n  margin: 8px;\n}`
  return clear ? `${image}\n.druhy {\n  clear: both;\n}` : image
}

/** To isté triedami Tailwindu v HTML. */
export function floatHtml({ side, clear }: FloatState): string {
  return `<img class="float-${side} m-2"
  src="foto.jpg" alt="Fotka">
<p>Prvý odsek…</p>
<p${clear ? ' class="clear-both"' : ""}>Druhý odsek…</p>`
}

/** Čo práve vidno v ukážke a prečo. */
export function floatExplain({ side, clear }: FloatState): string {
  if (side === "none")
    return clear
      ? "Nič nepláva, preto `clear: both` nemá čo urobiť. Zapni `left` alebo `right`."
      : "Bez `float` má obrázok vlastné miesto a text začne až pod ním. Zapni `left` alebo `right`."
  if (clear)
    return "`clear: both` pošle druhý odsek až pod obrázok, na žiadnej strane vedľa neho nezačne. Hodí sa, keď k obrázku patrí iba prvý odsek."
  const edge = side === "left" ? "ľavému" : "pravému"
  return `Obrázok sa posunie k ${edge} okraju a text ho obteká. Pod obrázkom sa riadky vrátia na celú šírku. Obteká iba text: žlté pozadie druhého odseku siaha aj za obrázok.`
}
