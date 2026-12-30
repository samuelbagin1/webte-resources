/** Texty a zobrazený kód kariet lekcie Grid: `auto-fit` a `@media`. */

const GAP = 8

const cardsHtml = (list: string, count: number) => {
  const rows = Array.from(
    { length: count },
    (_, i) => `  <div>Karta ${i + 1}</div>`
  )
  return `<div class="${list}">\n${rows.join("\n")}\n</div>`
}

/** Počet kariet v každej mriežke karty `auto-fit`. */
export const FIT_CARDS = 4

/** Najmenšia šírka, do ktorej sa zmestí `count` stĺpcov po aspoň `min` px. */
export const neededFor = (count: number, min: number) =>
  count * min + (count - 1) * GAP

/** Koľko stĺpcov po aspoň `min` px sa zmestí do šírky `width`. */
export const fitColumns = (width: number, min: number) =>
  Math.max(1, Math.floor((width + GAP) / (min + GAP)))

/** HTML karty `auto-fit`: mriežka s tromi stĺpcami a s `auto-fit`. */
export const FIT_HTML = `${cardsHtml("karty pevne", FIT_CARDS)}\n${cardsHtml("karty pruzne", FIT_CARDS)}`

/** CSS karty `auto-fit`. */
export const fitCss = (min: number) => `.karty {
  display: grid;
  gap: 8px;
}
.pevne {
  grid-template-columns: repeat(3, 1fr);
}
.pruzne {
  grid-template-columns:
    repeat(auto-fit, minmax(${min}px, 1fr));
}`

/** To isté triedami Tailwindu v HTML. */
export const fitTailwind = (
  min: number
) => `${cardsHtml("grid gap-2 grid-cols-3", FIT_CARDS)}
${cardsHtml(`\n  grid gap-2\n  grid-cols-[repeat(auto-fit,minmax(${min}px,1fr))]\n`, FIT_CARDS)}`

const fits = (count: number) => {
  if (count === 1) return "sa zmestí 1 stĺpec"
  return count < 5 ? `sa zmestia ${count} stĺpce` : `sa zmestí ${count} stĺpcov`
}

/** Veta pod mriežkou s pevným počtom stĺpcov. */
export const fixedExplain = (card?: number) =>
  `Stĺpce sú vždy 3, mení sa iba ich šírka. Karta má teraz ${card} px.`

/** Veta pod mriežkou s `auto-fit`: prečo má práve toľko stĺpcov. */
export function autoFitExplain(
  width: number,
  min: number,
  card?: number
): string {
  const count = fitColumns(width, min)
  const next = neededFor(count + 1, min)
  return `Do ${width} px ${fits(count)} po aspoň ${min} px, ďalší by potreboval ${next} px. Zvyšok miesta rozdelí \`1fr\`, preto má karta ${card} px.`
}

/** Šírky, od ktorých pribudne stĺpec. */
export const BREAKPOINTS = [600, 900] as const

/** CSS karty `@media`; beží v `iframe` presne takto. */
export const MEDIA_CSS = `.karty {
  display: grid;
  gap: 8px;
}

@media (min-width: 600px) {
  .karty {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 900px) {
  .karty {
    grid-template-columns: 1fr 1fr 1fr;
  }
}`

/** HTML karty `@media`. */
export const MEDIA_HTML = cardsHtml("karty", 6)

/** To isté triedami Tailwindu v HTML. */
export const MEDIA_TAILWIND = cardsHtml(
  "\n  grid gap-2\n  min-[600px]:grid-cols-[1fr_1fr]\n  min-[900px]:grid-cols-[1fr_1fr_1fr]\n",
  6
)

/** Stránka v `iframe`: zobrazený kód a vzhľad kariet. */
export const MEDIA_DOC = `<!doctype html><html lang="sk"><head><meta charset="utf-8"><title>Karty</title><style>
*, ::before, ::after { box-sizing: border-box; }
body { margin: 0; padding: 8px; color: #111827; font: 14px/20px system-ui, sans-serif; }
.karty > div { padding: 8px; border: 1px solid #1d4ed8; background: #bfdbfe; }
${MEDIA_CSS}
</style></head><body>${MEDIA_HTML}</body></html>`

/** Riadky podmienok, ktoré pri šírke `width` platia; bez platnej podmienky `undefined`. */
export function mediaMark(width: number): RegExp | undefined {
  const active = BREAKPOINTS.filter((from) => width >= from)
  return active.length ? new RegExp(`\\b(${active.join("|")})px`) : undefined
}

const MOBILE_FIRST =
  "Základ bez podmienky je pre mobil a `min-width` pridáva pravidlá pre väčšie šírky. Tento postup sa volá mobile first."

/** Čo pri šírke `width` platí a prečo je stĺpcov práve toľko. */
export function mediaExplain(width: number): string {
  const [two, three] = BREAKPOINTS
  const now =
    width < two
      ? `Okno má ${width} px, žiadna podmienka neplatí. Ostáva základ: jeden stĺpec, karty idú pod seba.`
      : width < three
        ? `Okno má ${width} px, platí iba \`min-width: ${two}px\`. Mriežka má dva stĺpce.`
        : `Okno má ${width} px, platia obe podmienky. Nastavujú tú istú vlastnosť, preto rozhodne pravidlo, ktoré je v CSS nižšie: tri stĺpce.`
  return `${now}\n\n${MOBILE_FIRST}`
}
