import { domScenario } from "@/lib/scenario/dom"

export const hierarchia = domScenario({
  lab: "prototype",
  html: `<!doctype html><html lang="sk"><head><title>Rozhrania DOM</title></head><body>
<button type="button" id="tlacidlo">Zvýrazni reťaz</button>
<label id="vyber" hidden>Uzol <select><option>button</option><option>input</option><option>a</option><option>div</option></select></label>
<div id="prvky" hidden><input aria-label="Vzorové pole" value="Vstup"><a>Odkaz</a><div id="text">Text</div></div>
</body></html>`,
  css: "button, select { margin: 0.125rem; } #prvky { margin-top: .25rem; } input { max-width: 100%; }",
  steps: [
    { id: "vrstvy", title: "Reťaz prototypov", code: `const tlacidlo =
  document.querySelector("#tlacidlo");
let uzol = tlacidlo;
Object.getPrototypeOf(uzol);`,
      after: `const obnova = () => domLab.prototype(uzol);
obnova();
tlacidlo.onclick = obnova;`,
      inspect: { uzol: "uzol", Reťaz: 'domLab.layers().map(({ name }) => name).join(" → ")' },
      focus: "uzol", result: ["Reťaz"],
      explain: "`Object.getPrototypeOf` vráti bezprostredný prototyp tlačidla. Každé ďalšie volanie na získanom prototype pokračuje o vrstvu vyššie." },
    { id: "cleny", title: "Vlastníci členov", code: `"click" in uzol;
Object.hasOwn(HTMLElement.prototype, "click");
Object.hasOwn(
  HTMLButtonElement.prototype, "disabled",
);`,
      after: `const cleny = ["addEventListener", "appendChild", "classList", "click", "disabled"];
const ukaz = () => domLab.prototype(uzol, cleny, cleny);
ukaz();
tlacidlo.onclick = ukaz;`,
      inspect: { uzol: "uzol",
        "click()": 'domLab.layers().find(({ members }) => members.includes("click")).name',
        disabled: 'domLab.layers().find(({ members }) => members.includes("disabled")).name' },
      focus: "uzol", result: ["click()", "disabled"],
      predict: { question: "Ktorý prototyp vlastní `click()`?", options: ["`HTMLElement.prototype`", "`HTMLButtonElement.prototype`"], answer: 0 },
      explain: "`in` overí dostupnosť člena vrátane dedenia. `Object.hasOwn` overí, či skúmaný prototyp člena priamo vlastní." },
    { id: "instanceof", title: "Kontrola pomocou instanceof", code: `uzol instanceof EventTarget;
uzol instanceof Node;
uzol instanceof Element;
uzol instanceof HTMLElement;
uzol instanceof HTMLButtonElement;`,
      inspect: { uzol: "uzol", "Najkonkrétnejšie rozhranie": "domLab.layers().at(-1).name",
        instanceof: '[EventTarget, Node, Element, HTMLElement, HTMLButtonElement].map((typ) => typ.name + ": " + (uzol instanceof typ)).join(" · ")' },
      result: ["instanceof"], focus: "uzol",
      explain: "`instanceof` hľadá prototyp konštruktora v reťazi objektu. Všetkých päť testov vráti `true`." },
    { id: "prvky", title: "Iný HTML prvok", code: `uzol = document.querySelector("#prvky input");
Object.getPrototypeOf(uzol);`,
      after: `const vyber = document.querySelector("select");
const prvky = document.querySelector("#prvky");
vyber.parentElement.hidden = false;
prvky.hidden = false;
function zvolPrvok(nazov) {
  uzol = nazov === "button" ? tlacidlo : prvky.querySelector(nazov);
  for (const prvok of prvky.children) prvok.hidden = prvok !== uzol;
}
vyber.onchange = () => { zvolPrvok(vyber.value); ukaz(); };
vyber.value = "input";
zvolPrvok(vyber.value);
ukaz();`,
      inspect: { uzol: "uzol", "Najkonkrétnejšie rozhranie": "domLab.layers().at(-1).name" },
      focus: "uzol", result: ["Najkonkrétnejšie rozhranie"],
      explain: "`input`, `a` a `div` zdieľajú vrstvy až po `HTMLElement`. Výber prvku zmení najkonkrétnejšie rozhranie." },
    { id: "text", title: "Textový uzol", code: `const blok = document.querySelector("#text");
uzol = blok.firstChild;
Object.getPrototypeOf(uzol);
"classList" in uzol;`,
      after: `vyber.add(new Option("Textový uzol", "text"));
function zvol(nazov) {
  zvolPrvok(nazov === "text" ? "div" : nazov);
  if (nazov === "text") uzol = blok.firstChild;
  ukaz();
}
vyber.onchange = () => zvol(vyber.value);
vyber.value = "text";
zvol(vyber.value);`,
      inspect: { uzol: "uzol", "Najkonkrétnejšie rozhranie": "domLab.layers().at(-1).name", classList: '"classList" in uzol' },
      focus: "uzol", result: ["Najkonkrétnejšie rozhranie", "classList"],
      explain: "Text má po vrstve `Node` prototypy `CharacterData` a `Text`. Keďže v reťazi chýba `Element`, textový uzol nemá `classList`." },
  ],
})

export const kviz = [
  { question: "Kde je definovaná metóda `addEventListener()`?", options: ["`Node`", "`EventTarget`", "`HTMLElement`"], answer: 1,
    explain: "`Node` dedí `addEventListener()` cez `EventTarget.prototype`." },
  { question: "Čo vráti `document.createTextNode('a') instanceof Element`?", options: ["`true`", "`false`"], answer: 1,
    explain: "V reťazi textového uzla je `Node` a `CharacterData`. `Element.prototype` v nej chýba." },
  { question: "Ktoré rozhranie vlastní `disabled` na tlačidle?", options: ["`HTMLElement`", "`HTMLButtonElement`"], answer: 1,
    explain: "`disabled` je vlastný člen `HTMLButtonElement.prototype`." },
]

export const tahak = `const prototype = Object.getPrototypeOf(uzol);
Object.hasOwn(prototype, "disabled"); // vlastný člen prototypu
uzol instanceof Node; // členstvo podľa reťaze prototypov
"classList" in uzol; // člen dostupný aj dedením`
