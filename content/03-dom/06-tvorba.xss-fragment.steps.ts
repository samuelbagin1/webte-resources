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

export const fragment = domScenario({
  html: `<!doctype html><html lang="sk"><head><title>DocumentFragment</title></head><body>
<section><strong>Priamo</strong><ul id="priamo" tabindex="0" aria-label="Priame vkladanie"></ul></section>
<section><strong>Cez fragment</strong><ul id="po-davke" tabindex="0" aria-label="Vkladanie cez fragment"></ul></section></body></html>`,
  css: "body { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; } ul { margin: .125rem 0; max-height: 3em; overflow: auto; padding-left: 1.5em; }",
  steps: [
    { id: "meranie", title: "Priprav položky", code: `const priamo =
  document.querySelector("#priamo");
const poDavke =
  document.querySelector("#po-davke");
function polozka(i) {
  const li = document.createElement("li");
  li.textContent = "Položka " + i;
  return li;
}`,
      after: `function sledujZapis(rodic) {
  const observer = new MutationObserver(() => {});
  observer.observe(rodic, { childList: true });
  return observer;
}
const pozorovanie = [sledujZapis(priamo), sledujZapis(poDavke)];
const zapisy = [0, 0];
function odcitajZapisy() {
  pozorovanie.forEach((observer, i) => { zapisy[i] += observer.takeRecords().length; });
}`,
      inspect: { "Zápisy priamo": "zapisy[0]", "Zápisy cez fragment": "zapisy[1]" },
      result: ["Zápisy priamo", "Zápisy cez fragment"],
      explain: "Funkcia vytvára odpojené položky. Počítadlá zápisov sledujú deti oboch živých zoznamov a začínajú od nuly." },
    { id: "priamo", title: "Sto priamych zápisov", code: `for (let i = 1; i <= 100; i++) {
  priamo.appendChild(polozka(i));
}`,
      after: "odcitajZapisy();",
      inspect: { priamo: "priamo", "Zápisy priamo": "zapisy[0]", "Zápisy cez fragment": "zapisy[1]" },
      focus: "priamo", result: ["Zápisy priamo"],
      explain: "Cyklus volá `appendChild` stokrát na pripojenom zozname. Počítadlo preto dosiahne 100." },
    { id: "odpojene", title: "Naplň odpojený fragment", code: `const fragment =
  document.createDocumentFragment();
for (let i = 1; i <= 100; i++) {
  fragment.appendChild(polozka(i));
}`,
      after: "odcitajZapisy();",
      bindings: ["fragment"], inspect: { "Zápisy cez fragment": "zapisy[1]", "Deti fragmentu": "fragment.childNodes.length" },
      focus: "fragment", result: ["Zápisy cez fragment", "Deti fragmentu"],
      explain: "Počas napĺňania je `DocumentFragment` odpojený. Všetkých 100 detí pribudne do fragmentu pri nule zápisov do živého stromu." },
    { id: "davka", title: "Vlož fragment naraz", code: "poDavke.appendChild(fragment);",
      after: "odcitajZapisy();",
      inspect: { poDavke: "poDavke", "Zápisy priamo": "zapisy[0]", "Zápisy cez fragment": "zapisy[1]", "Deti fragmentu": "fragment.childNodes.length" },
      focus: "poDavke", result: ["Zápisy priamo", "Zápisy cez fragment", "Deti fragmentu"],
      explain: "Jedno volanie na pripojenom zozname presunie všetky deti z fragmentu a fragment sa vyprázdni. Počítadlá merajú zápisy do živého DOM." },
  ],
})
