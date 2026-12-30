import { renderingScenario, type RenderingFiles } from "@/lib/scenario/rendering"

const karta: RenderingFiles = {
  html: `<div id="ukazka">
  Oznam
  <span>Koncept</span>
</div>`,
  css: `#ukazka {
  width: 140px;
  padding: 8px;
  background-color: #e0f2fe;
  color: #0c4a6e;
}
#ukazka span { display: none; }`,
}

export const vykreslovanie = renderingScenario({
  mode: "pipeline",
  steps: [
    { id: "dom", title: "HTML → DOM", files: karta, focus: [9, 10, 11, 12],
      explain: "Parser z HTML vytvorí prvky a textové uzly. V podstrome oznamu je aj prvok `span` s textom Koncept." },
    { id: "cssom", title: "CSS → CSSOM", files: karta, focus: [1, 7],
      explain: "Prehliadač spracuje CSS na pravidlá v CSSOM. Zhodné selektory a kaskáda určia, ktoré deklarácie sa na prvok uplatnia." },
    { id: "render", title: "Render tree", files: karta, focus: [7],
      explain: "`display: none` vynechá box prvku aj jeho potomkov. Uzly prvku a textu Koncept ostávajú v DOM." },
    { id: "layout", title: "Layout", files: karta, focus: [2, 3],
      explain: "Layout určí polohu a rozmery boxu. K šírke obsahu 140 px sa pripočíta po 8 px paddingu na oboch stranách." },
    { id: "paint", title: "Paint", files: karta, focus: [4, 5],
      explain: "Pri paint prehliadač pripraví vykreslenie pozadia a textu na určených miestach. Farby ukážky vychádzajú z vypočítaných štýlov." },
  ],
})

export const kviz = [
  { question: "Kde prečítaš CSS pravidlá ukážky?", options: ["V `CSSStyleSheet.cssRules`", "V `getBoundingClientRect()`"], answer: 0,
    explain: "`cssRules` sprístupní spracované pravidlá štýlov. `getBoundingClientRect()` odmeria box." },
  { question: "Ktorý zápis skryje prvok aj pred čítačkou a pritom zachová jeho miesto?", options: ["`opacity: 0`", "`display: none`", "`visibility: hidden`"], answer: 2,
    explain: "`visibility: hidden` zachová miesto v layoute a skrytý prvok vyradí zo stromu prístupnosti." },
  { question: "Čo sa stane s tlačidlom, ktoré dostane `opacity: 0`?", options: ["Zmizne z DOM", "Stratí miesto na stránke", "Nevidno ho, ale kliknutie aj Tab stále fungujú"], answer: 2,
    explain: "`opacity: 0` prvok iba spriehľadní. Box, fokus aj reakcia na kliknutie ostanú." },
]

export const tahak = `<!-- Vidno ho, čítačka ho preskočí -->
<span aria-hidden="true">★</span>

<!-- Bez miesta v layoute -->
<p hidden>Koncept</p>

<style>
  /* Zachová miesto, skryje obsah */
  .skryty { visibility: hidden; }

  /* Priehľadný, stále reaguje na vstup */
  .priehladny { opacity: 0; }
</style>`
