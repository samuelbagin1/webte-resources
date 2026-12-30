/** Vlastné tlačidlo s ARIA a natívny `button`, vyradené z lekcie Od HTML k pixelom. Drží režim `aria` otestovaný. */

import { renderingScenario, type RenderingFiles } from "@/lib/scenario/rendering"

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
