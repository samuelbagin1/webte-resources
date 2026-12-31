/** Krokovaná ukážka vyradená z lekcie Tvorba, vkladanie, odstraňovanie. Drží `lab: "markup"` a náhradu `execution` v `DomScene` otestované. */

import { domScenario } from "@/lib/scenario/dom"

const markup = '<script>/* ukážkový obsah */</script><img src="chyba" onerror="/* obsluha */">'
const ukazka = `<!doctype html><html lang="sk"><head><title>Vstup používateľa</title></head><body>
<label for="vstup">Vstup používateľa</label>
<input id="vstup" maxlength="512">
<div id="vysledok" role="region" aria-label="Výstup" tabindex="0"></div></body></html>`

export const xss = domScenario({
  html: ukazka, lab: "markup",
  css: "input { display: block; box-sizing: border-box; width: 100%; } #vysledok { margin: .25rem 0; overflow-wrap: anywhere; max-height: 3em; overflow: auto; }",
  steps: [
    { id: "vstup", title: "Prečítaj vstup", code: `const vstup =
  document.querySelector("#vstup");
const vysledok =
  document.querySelector("#vysledok");`,
      after: `vstup.value = ${JSON.stringify(markup)};
const citaj = () => vstup.value.slice(0, 512);`,
      inspect: { vstup: "vstup", "Dĺžka vstupu": "citaj().length" }, focus: "vstup", result: ["Dĺžka vstupu"],
      explain: "`value` prečíta reťazec zo vstupu. Výsledkom je text, ktorý môže obsahovať aj značky HTML." },
    { id: "script", title: "Vlož pevný testovací script",
      code: `vysledok.innerHTML =
  "<script>console.log('test');</script>";`,
      execution: `vysledok.innerHTML = '<script>document.body.dataset.skript = "spustený";</script>';
const sablona = document.createElement("template");
const parsuj = () => { sablona.innerHTML = citaj(); };
parsuj();
vstup.oninput = parsuj;`,
      inspect: { fragment: "sablona.content", script: 'vysledok.querySelector("script")', "Skript vykonaný": 'document.body.hasAttribute("data-skript")' },
      focus: "script", result: ["script", "Skript vykonaný"],
      explain: "`innerHTML` vytvorí prvok `script`, ale jeho obsah sa pri tomto vložení nevykoná. Náhľad to overuje vlastným pevným testovacím skriptom." },
    { id: "atribut", title: "Rozpoznaj atribút onerror",
      code: `// Nebezpečné pre používateľský vstup.
// vysledok.innerHTML = vstup.value;`,
      execution: `const obrazok = () => sablona.content.querySelector("img[onerror]");
const skontroluj = () => {
  vysledok.textContent = obrazok() ? "Rozpoznaný atribút onerror" : "Bez atribútu onerror na img";
};
skontroluj();
vstup.oninput = () => { parsuj(); skontroluj(); };`,
      inspect: { fragment: "sablona.content", "img[onerror]": "obrazok()", "Stav obsluhy": 'obrazok() ? "Zachytená v inertnej šablóne" : "Chýba"' },
      focus: "img[onerror]", result: ["img[onerror]", "Stav obsluhy"],
      explain: "Na bežnej stránke môže `onerror` vykonať kód pri zlyhaní načítania obrázka, ak to povoľuje CSP. Náhľad rozpozná atribút v inertnej šablóne, odkiaľ sa obrázok nenačíta." },
    { id: "text", title: "Vlož iba text", code: "vysledok.textContent = vstup.value;",
      execution: `const zobrazText = () => { vysledok.textContent = citaj(); };
zobrazText();
vstup.oninput = zobrazText;`,
      inspect: { text: "vysledok.firstChild", "Počet prvkov vo výstupe": "vysledok.children.length" },
      focus: "text", result: ["Počet prvkov vo výstupe"],
      explain: "`textContent` vloží vstup ako textový uzol. Značky sa zobrazia doslova a nevzniknú z nich prvky." },
  ],
})
