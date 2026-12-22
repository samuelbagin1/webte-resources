import { domScenario } from "@/lib/scenario/dom"

const modraVzorka = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNwa9oCAAKOAX3Ic40cAAAAAElFTkSuQmCC"
const zelenaVzorka = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGPQ6w4HAAH7ARF0JhTpAAAAAElFTkSuQmCC"

export const operacie = domScenario({
  lab: "console",
  html: `<html lang="sk"><head><title>Odseky</title></head><body><p>Prvý odsek</p><p>Druhý odsek</p><img width="32" height="16" alt="Farebná vzorka" src="${modraVzorka}" data-nova="${zelenaVzorka}"></body></html>`,
  css: "p { margin: .25rem 0; }",
  steps: [
    { id: "body", title: "Vyber telo dokumentu", code: "const uzol = document.firstChild.lastChild;",
      bindings: ["uzol"], focus: "uzol", result: ["uzol"],
      explain: "V kompaktnom dokumente bez doctype je `document.firstChild` prvok `html` a jeho posledné dieťa je `body`." },
    { id: "remove", title: "Odpoj druhý odsek", code: `const druhy = uzol.childNodes[1];
const odpojeny = uzol.removeChild(druhy);`,
      bindings: ["odpojeny"], focus: "odpojeny", result: [],
      explain: "`removeChild` odpojí druhý odsek. Premenná `odpojeny` stále odkazuje na ten istý uzol." },
    { id: "create", title: "Vytvor čiaru", code: 'const ciara = document.createElement("hr");',
      bindings: ["ciara"], focus: "ciara", result: [],
      explain: "`createElement` vytvorí `hr` bez rodiča. Náhľad sa zmení po pripojení prvku k dokumentu." },
    { id: "append", title: "Pripoj čiaru", code: "uzol.firstChild.appendChild(ciara);",
      focus: "ciara", result: [],
      explain: "`appendChild` pripojí `hr` na koniec detí prvého odseku. DOM API takto umožní zostaviť aj štruktúru, ktorú by HTML parser pri čítaní značiek upravil." },
    { id: "insert", title: "Presuň čiaru pred odsek", code: "uzol.insertBefore(ciara, uzol.firstChild);",
      focus: "ciara", result: [],
      predict: { question: "Koľko prvkov `hr` bude po `insertBefore` v dokumente?", options: ["Jeden", "Dva"], answer: 0 },
      explain: "`insertBefore` presunie už pripojený uzol. V tomto kroku sa `hr` stane prvým dieťaťom `body`." },
    { id: "src", title: "Zmeň zdroj obrázka",
      code: `const vzorka = uzol.querySelector("img");
vzorka.setAttribute(
  "src", vzorka.dataset.nova,
);`,
      inspect: { vzorka: "vzorka" }, focus: "vzorka", result: [],
      explain: "`setAttribute` nastaví novú hodnotu `src`. Prvok `img` potom zobrazí druhú farebnú vzorku." },
  ],
})

const porovnanie = `<!doctype html><html lang="sk"><head><title>Dva zápisy</title></head><body>
<section><strong>innerHTML</strong><div id="html"></div></section>
<section><strong>DOM API</strong><div id="api"></div></section></body></html>`

export const dvaZapisy = domScenario({
  html: porovnanie,
  css: "body { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; } section { overflow-wrap: anywhere; }",
  steps: [
    { id: "div", title: "Vytvor div", code: `const html = document.querySelector("#html");
const api = document.querySelector("#api");
html.innerHTML = "<div></div>";
const div = document.createElement("div");
api.appendChild(div);`,
      inspect: { div: "div", "Rovnaký vnútorný strom": "html.firstChild.isEqualNode(div)" }, focus: "div", result: ["Rovnaký vnútorný strom"],
      explain: "`innerHTML` spracuje reťazec značiek. `createElement` a `appendChild` vytvoria rovnakú štruktúru explicitnými operáciami." },
    { id: "text", title: "Pridaj text", code: `html.innerHTML = "<div>Obsah</div>";
div.appendChild(document.createTextNode("Obsah"));`,
      inspect: { div: "div", "Rovnaký vnútorný strom": "html.firstChild.isEqualNode(div)", text: "div.firstChild" },
      focus: "div", result: ["text", "Rovnaký vnútorný strom"],
      explain: "Parser uloží obsah medzi značkami ako textový uzol. `createTextNode` vytvorí rovnaký uzol priamo z textu." },
    { id: "odkaz", title: "Pridaj odkaz", code: `html.innerHTML = "<div>Obsah " +
  '<a href="#detail">Detail</a></div>';
div.firstChild.data = "Obsah ";
const odkaz = document.createElement("a");
odkaz.setAttribute("href", "#detail");
odkaz.textContent = "Detail";
div.appendChild(odkaz);`,
      inspect: { odkaz: "odkaz", "Rovnaký vnútorný strom": "html.firstChild.isEqualNode(div)" },
      focus: "odkaz", result: ["odkaz", "Rovnaký vnútorný strom"],
      explain: "Parser odčíta `href` zo značky. Pri DOM API nastaví ten istý atribút `setAttribute`." },
    { id: "obsluha", title: "Pripoj obsluhu", code: `let kliknutia = 0;
function spocitaj(event) {
  event.preventDefault();
  kliknutia++;
}
html.querySelector("a").onclick = spocitaj;
odkaz.onclick = spocitaj;`,
      inspect: { odkaz: "odkaz", "Rovnaký vnútorný strom": "html.firstChild.isEqualNode(div)", Kliknutia: "kliknutia" },
      focus: "odkaz", result: ["Kliknutia", "Rovnaký vnútorný strom"],
      explain: "Oba odkazy používajú rovnaký postup obsluhy kliknutia cez `onclick`. Táto vlastnosť sa do porovnania štruktúry `isEqualNode` nezapočítava." },
  ],
})

export const kviz = [
  { question: "Čo sa stane s hodnotou uloženou z `removeChild`?", options: ["Odkazuje na odpojený uzol", "Vždy sa zmení na `null`"], answer: 0,
    explain: "`removeChild` vráti odpojený uzol, ktorý môžeš znova pripojiť." },
  { question: "Čo použiješ na zobrazenie používateľského textu?", options: ["`innerHTML`", "`textContent`"], answer: 1,
    explain: "`textContent` vytvorí textový uzol bez parsovania značiek." },
  { question: "Koľko detí zostane vo fragmente po `appendChild(fragment)`?", options: ["Nula", "Všetky"], answer: 0,
    explain: "Vloženie presunie deti fragmentu k cieľovému rodičovi." },
]

export const tahak = `const uzol = document.createElement("p");
uzol.textContent = "Obsah";
rodic.appendChild(uzol);
rodic.insertBefore(uzol, referencia);
const odpojeny = rodic.removeChild(uzol);
odpojeny.setAttribute("class", "poznamka");

const fragment = document.createDocumentFragment();
fragment.appendChild(odpojeny);
rodic.appendChild(fragment);`
