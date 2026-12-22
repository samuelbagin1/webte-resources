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
      predict: { question: "Bude mať `span` s `display: none` svoj box?", options: ["Áno", "Nie"], answer: 1 },
      explain: "`display: none` vynechá box prvku aj jeho potomkov. Uzly prvku a textu Koncept ostávajú v DOM." },
    { id: "layout", title: "Layout", files: karta, focus: [2, 3],
      explain: "Layout určí polohu a rozmery boxu. K šírke obsahu 140 px sa pripočíta po 8 px paddingu na oboch stranách." },
    { id: "paint", title: "Paint", files: karta, focus: [4, 5],
      explain: "Pri paint prehliadač pripraví vykreslenie pozadia a textu na určených miestach. Farby ukážky vychádzajú z vypočítaných štýlov." },
  ],
})

function menu(attributes: string[], native = false): RenderingFiles {
  const tag = native ? "button" : "div"
  const reportsState = attributes.includes(expanded)
  const js = [
    'const menu = document.querySelector("#menu");',
    reportsState ? "window.prepni = (prvok) => {" : "window.prepni = () => {",
    "  menu.hidden = !menu.hidden;",
    reportsState && '  prvok.setAttribute("aria-expanded",',
    reportsState && "    String(!menu.hidden));",
    "};",
  ].filter(Boolean).join("\n")
  return {
    html: [
      `<${tag} id="ukazka"`,
      ...attributes,
      reportsState ? '  onclick="prepni(this)">' : '  onclick="prepni()">',
      `  ☰</${tag}>`,
      '<div id="menu" hidden>Obsah menu</div>',
    ].join("\n"),
    js,
  }
}

const role = '  role="button"'
const tabindex = '  tabindex="0"'
const label = '  aria-label="Menu"'
const expanded = '  aria-expanded="false"'

export const aria = renderingScenario({
  mode: "aria",
  steps: [
    { id: "click", title: "Klikateľný div", files: menu([]), focus: [0, 1],
      explain: "`onclick` reaguje na kliknutie. Prvok `div` nemá predvolenú rolu tlačidla ani zastávku pri stlačení Tab." },
    { id: "role", title: "Pridaj rolu", files: menu([role]), focus: [1],
      explain: '`role="button"` priradí prvku sémantiku tlačidla. Tab ho zatiaľ preskočí.' },
    { id: "tabindex", title: "Pridaj fokus", files: menu([role, tabindex]), focus: [2],
      explain: '`tabindex="0"` pridá prvok do poradia klávesu Tab. Enter ani medzerník na tomto `div` nevyvolajú kliknutie.' },
    { id: "label", title: "Pomenuj tlačidlo", files: menu([role, tabindex, label]), focus: [3],
      explain: "`aria-label` dá tlačidlu zrozumiteľný názov bez zmeny ikony." },
    { id: "expanded", title: "Oznám stav", files: menu([role, tabindex, label, expanded]), focus: [4],
      explain: "`aria-expanded` oznamuje stav obsahu. Obsluha kliknutia mení viditeľnosť menu aj hodnotu atribútu." },
    { id: "native", title: "Použi button", files: menu(['  type="button"', label, expanded], true), focus: [0, 1, 5],
      explain: "Natívny `button` má rolu aj zastávku Tab už v HTML. Enter aj medzerník na ňom vyvolajú kliknutie a spustia tú istú obsluhu." },
  ],
})

export const kviz = [
  { question: "Kde prečítaš CSS pravidlá ukážky?", options: ["V `CSSStyleSheet.cssRules`", "V `getBoundingClientRect()`"], answer: 0,
    explain: "`cssRules` sprístupní spracované pravidlá štýlov. `getBoundingClientRect()` odmeria box." },
  { question: "Ktorý zápis skryje prvok aj pred čítačkou a pritom zachová jeho miesto?", options: ["`opacity: 0`", "`display: none`", "`visibility: hidden`"], answer: 2,
    explain: "`visibility: hidden` zachová miesto v layoute a skrytý prvok vyradí zo stromu prístupnosti." },
  { question: "Ktorý prvok s `onclick` funguje s Enter aj medzerníkom hneď?", options: ["`<div role=\"button\" tabindex=\"0\">`", "`<button type=\"button\">`"], answer: 1,
    explain: "`button` má klávesovú aktiváciu zabudovanú v prehliadači." },
]

export const tahak = `<!-- Čitateľný názov pre tlačidlo s ikonou -->
<button type="button" aria-label="Menu">
  ☰
</button>

<!-- Bez miesta v layoute -->
<p hidden>Koncept</p>

<style>
  /* Zachová miesto, skryje obsah */
  .skryty { visibility: hidden; }

  /* Priehľadný, stále reaguje na vstup */
  .priehladny { opacity: 0; }
</style>`
