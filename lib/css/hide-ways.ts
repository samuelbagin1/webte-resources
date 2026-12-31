/** Spôsoby skrytia prvku: fakty do tabuľky, texty a zobrazený kód karty `HideCard`. */

/** Kľúč spôsobu skrytia; `none` je tlačidlo bez zmeny. */
export type HideId =
  "none" | "display" | "hidden" | "visibility" | "opacity" | "aria"

/** Jeden riadok tabuľky. */
export type HideWay = {
  id: HideId
  /** Zápis v kóde. */
  label: string
  /** Vidno ho, drží miesto, reaguje na klik a Tab, prečíta ho čítačka. */
  facts: readonly [
    seen: boolean,
    space: boolean,
    input: boolean,
    reader: boolean,
  ]
  explain: string
  /** Riadky kódu, ktoré skrytie robia. */
  mark?: RegExp
}

/** Všetky spôsoby v poradí tabuľky. */
export const HIDE_WAYS: readonly HideWay[] = [
  {
    id: "none",
    label: "bez skrytia",
    facts: [true, true, true, true],
    explain:
      "Tlačidlo Uložiť vidno, drží si miesto a reaguje na klik aj na Tab.\n\nVyber v tabuľke zápis a klikni v ukážke na miesto, kde tlačidlo bolo.",
  },
  {
    id: "display",
    label: "display: none",
    facts: [false, false, false, false],
    explain:
      "Prvok nemá box, preto sa Zrušiť posunulo na jeho miesto. V DOM ostáva, v render tree chýba.\n\nPoužiješ ho na obsah, ktorý teraz nemá byť pre nikoho: zatvorené menu alebo neaktívna záložka.",
    mark: /display: none|\bhidden\b/,
  },
  {
    id: "hidden",
    label: "hidden",
    facts: [false, false, false, false],
    explain:
      "Atribút `hidden` urobí to isté čo `display: none`, iba priamo v HTML. Ak však prvku v CSS nastavíš iné `display`, atribút ho prestane skrývať.\n\nPoužiješ ho, keď prvok prepínaš v JavaScripte: `prvok.hidden = true`.",
    mark: /\bhidden\b/,
  },
  {
    id: "visibility",
    label: "visibility: hidden",
    facts: [false, true, false, false],
    explain:
      "Box ostal, preto sa Zrušiť nepohlo. Klik na prázdne miesto dostane stránka, nie tlačidlo.\n\nPoužiješ ho, keď sa po skrytí nesmie pohnúť zvyšok stránky.",
    mark: /visibility|invisible/,
  },
  {
    id: "opacity",
    label: "opacity: 0",
    facts: [false, true, true, true],
    explain:
      "Tlačidlo je iba priehľadné. Klikni na čiarkované miesto: stále reaguje a dostane sa naň aj Tab.\n\nPoužiješ ho na plynulé zmiznutie. Ak má prvok ostať skrytý, pridaj aj `visibility: hidden`.",
    mark: /opacity/,
  },
  {
    id: "aria",
    label: 'aria-hidden="true"',
    facts: [true, true, true, false],
    explain:
      "Na obrazovke sa nič nezmenilo. Atribút má iba hviezdička a čítačka ju vynechá.\n\nPoužiješ ho na ozdobné ikony. Na celé tlačidlo nepatrí: Tab by naň prišiel, ale čítačka by nepovedala, kde je.",
    mark: /aria-hidden/,
  },
]

const DECLARATIONS: Partial<Record<HideId, string>> = {
  display: "display: none",
  visibility: "visibility: hidden",
  opacity: "opacity: 0",
}

const CLASSES: Partial<Record<HideId, string>> = {
  display: "hidden",
  visibility: "invisible",
  opacity: "opacity-0",
}

const markup = (id: HideId, box: string, save: string) =>
  `<div class="${box}">
  <button class="${save}"${id === "hidden" ? " hidden" : ""}>
    <span${id === "aria" ? ' aria-hidden="true"' : ""}>★</span>
    Uložiť
  </button>
  <button>Zrušiť</button>
</div>`

/** CSS zvoleného spôsobu. */
export const hideCss = (id: HideId) => `.tlacidla {
  display: flex;
  gap: 8px;
}
.ulozit {${DECLARATIONS[id] ? `\n  ${DECLARATIONS[id]};` : ""}
  width: 112px;
}`

/** HTML zvoleného spôsobu. */
export const hideHtml = (id: HideId) => markup(id, "tlacidla", "ulozit")

/** To isté triedami Tailwindu v HTML. */
export const hideTailwind = (id: HideId) =>
  markup(id, "flex gap-2", ["w-28", CLASSES[id]].filter(Boolean).join(" "))

/** Čo povie čítačka: zjednodušený odhad, znak hviezdičky číta každá inak. */
export function hideReader(id: HideId): string {
  const save = HIDE_WAYS.find((way) => way.id === id)!.facts[3]
    ? "★ Uložiť, tlačidlo"
    : id === "aria"
      ? "Uložiť, tlačidlo"
      : null
  return [save, "Zrušiť, tlačidlo"].filter(Boolean).join(" · ")
}

/** Kto dostal klik: tlačidlo, alebo stránka pod ním. */
export function clickNote(
  id: HideId,
  target: "save" | "cancel" | "page",
  count: number
): string {
  const way = HIDE_WAYS.find((one) => one.id === id)!
  if (target === "save")
    return `Klik dostalo Uložiť${way.facts[0] ? "" : ", hoci ho nevidno"}. Spolu: ${count}`
  if (target === "cancel")
    return `Klik dostalo Zrušiť${way.facts[1] ? "" : ", stojí na mieste Uložiť"}.`
  return "Klik dostala stránka, žiadne tlačidlo."
}
