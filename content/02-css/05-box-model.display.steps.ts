import { cssPlayground } from "@/lib/scenario/playground"

/** Obrysy so štítkami značiek. Štítky sú absolútne, takže rozmery nemenia. */
const base = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 12px 0 0; color: #111; font: 16px/24px system-ui, sans-serif; }
  p { margin: 0; }
  div, p, span, li { position: relative; outline: 1px dashed #1d4ed8; outline-offset: -1px; }
  div::after, p::after, span::after, li::after {
    position: absolute; top: 0; right: 0; padding: 0 3px; background: #1d4ed8;
    color: #fff; font: 10px/12px ui-monospace, monospace;
  }
  div::after { content: "div"; }
  p::after { content: "p"; }
  li::after { content: "li"; }
  span::after { content: "span"; top: -10px; }
}`

const TRIEDY: Record<string, string> = { none: "hidden" }
const volby = (...values: string[]) => values.map((value) => ({ value, tw: TRIEDY[value] ?? value }))

const posuvnik = (prop: string, min: number, max: number, tw: string) => ({
  type: "slider" as const,
  selector: ".slovo",
  prop,
  label: `span: ${prop}`,
  min,
  max,
  step: 4,
  tw,
})

/** Ihrisko: `display` rodiča, slova v texte a položiek zoznamu. */
export const ihrisko = cssPlayground({
  html: `<div class="rodic">
  <div>Prvé dieťa</div>
  <div>Druhé dieťa</div>
</div>
<p>
  Text pred
  <span class="slovo">slovo</span>
  a text za ním.
</p>
<ul>
  <li>Prvá položka</li>
  <li>Druhá položka</li>
</ul>`,
  base,
  css: `.rodic { display: block; }
.slovo {
  display: inline;
  width: 160px;
  height: 40px;
  margin-top: 16px;
}
li { display: list-item; }`,
  tw: { ".rodic": "block", ".slovo": "inline w-[160px] h-[40px] mt-[16px]", li: "list-item" },
  watch: { selector: ".slovo", props: ["display", "box-width", "box-height"] },
  explain:
    "**block:** celý riadok, rozmery platia.\n\n**inline:** v riadku textu, `width`, `height` ani zvislý `margin` rozloženie nezmenia.\n\n**inline-block:** v riadku textu, rozmery platia.\n\n**flex:** celý riadok, deti sú vedľa seba.\n\n**grid:** celý riadok, deti sú v mriežke. Bez zadaných stĺpcov je jeden, preto sú pod sebou.\n\n**inline-flex:** deti sú vedľa seba, rodič je široký iba podľa nich.\n\n**list-item:** ako `block`, navyše s odrážkou.\n\n**none:** prvok nemá žiadny box a nečíta ho ani čítačka obrazovky.",
  controls: [
    {
      type: "select",
      selector: ".rodic",
      prop: "display",
      label: "rodič: display",
      options: volby("block", "flex", "grid", "inline-block", "inline-flex", "none"),
    },
    {
      type: "select",
      selector: ".slovo",
      prop: "display",
      label: "span: display",
      options: volby("inline", "inline-block", "block", "none"),
    },
    {
      type: "select",
      selector: "li",
      prop: "display",
      label: "li: display",
      options: volby("list-item", "block", "inline", "inline-block", "none"),
    },
    posuvnik("width", 80, 240, "w-[{value}]"),
    posuvnik("height", 24, 80, "h-[{value}]"),
    posuvnik("margin-top", 0, 40, "mt-[{value}]"),
  ],
})
