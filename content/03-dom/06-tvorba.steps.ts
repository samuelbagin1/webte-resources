import { domScenario } from "@/lib/scenario/dom"

export const operacie = domScenario({
  html: `<style>
.hotova {
  text-decoration: line-through;
}
</style>
<body>
<fieldset id="panel" disabled>
  <input id="text" value="Nová úloha"
    aria-label="Text úlohy">
  <button id="hore">Na začiatok</button>
  <button id="dole">Na koniec</button>
</fieldset>
<ul id="zoznam">
  <li>Upratať</li>
  <li>Nakúpiť</li>
</ul>
<button id="vymaz" disabled>
  Vymaž hotové
</button>
</body>`,
  css: "li { margin: .5rem 0; cursor: default; } fieldset { display: flex; flex-wrap: wrap; gap: .5rem; border: 0; margin: 0; padding: 0; }",
  keep: "#zoznam",
  steps: [
    { id: "vytvor", title: "Vytvor úlohu", code: `const nova =
  document.createElement("li");
nova.textContent = "Učiť sa DOM";`,
      bindings: ["nova"], focus: "nova", result: [],
      explain: "`createElement` vytvorí prázdny prvok `<li>` a `textContent` doň vloží text. Úloha ešte nemá rodiča, preto je v strome v časti „Mimo stromu“ a na stránke ju nevidno." },
    { id: "koniec", title: "Vlož ju na koniec", code: `const zoznam = document
  .querySelector("#zoznam");
zoznam.append(nova);`,
      focus: "nova", result: [],
      explain: "`append` vloží úlohu ako posledné dieťa zoznamu. Až teraz sa objaví na stránke." },
    { id: "zaciatok", title: "Presuň ju na začiatok", code: "zoznam.prepend(nova);",
      focus: "nova", result: [],
      explain: "`prepend` vloží úlohu ako prvé dieťa. V zozname už bola, preto sa iba presunie a nevznikne jej kópia. Jeden prvok môže byť v strome len na jednom mieste." },
    { id: "pred", title: "Vlož ju pred inú úlohu", code: `const nakup =
  zoznam.lastElementChild;
nakup.before(nova);`,
      focus: "nova", result: [],
      explain: "`append` a `prepend` voláš na zozname, `before` na úlohe, pred ktorú chceš vkladať. Premenná `nakup` drží úlohu „Nakúpiť“, nová úloha sa preto presunie tesne pred ňu. Metóda `after` vkladá tesne za prvok." },
    { id: "kopia", title: "Vytvor kópiu", code: `const kopia = nova.cloneNode(true);
zoznam.append(kopia);`,
      bindings: ["kopia"], focus: "kopia", result: [],
      explain: "`cloneNode` vytvorí nový prvok, preto je úloha „Učiť sa DOM“ na stránke dvakrát. Hodnota `true` znamená, že sa skopíruje aj obsah. Bez nej by bola kópia prázdna." },
    { id: "hotova", title: "Preškrtni pôvodnú úlohu", code: 'nova.classList.add("hotova");',
      focus: "nova", result: [],
      explain: "`classList.add` pridá úlohe triedu. Pravidlo `.hotova` v HTML vľavo text preškrtne. Kópia sa nezmenila, lebo je to samostatný prvok." },
    { id: "odstran", title: "Odstráň pôvodnú úlohu", code: "nova.remove();",
      focus: "nova", result: [],
      explain: "`remove` vyberie úlohu zo stránky. Premenná `nova` ju drží ďalej aj s textom a triedou, preto je znova v časti „Mimo stromu“. Cez `append` by si ju vedel vrátiť." },
    { id: "pridavaj", title: "Pridávaj vlastné úlohy", code: `const panel = document
  .querySelector("#panel");
const [text, hore, dole] =
  panel.children;
function vytvor() {
  const uloha =
    document.createElement("li");
  uloha.textContent = text.value;
  return uloha;
}
hore.onclick = () =>
  zoznam.prepend(vytvor());
dole.onclick = () =>
  zoznam.append(vytvor());
panel.disabled = false;`,
      result: [],
      explain: "Funkcia `vytvor` spojí krok 1 do jedného volania a text zoberie z políčka. Napíš v náhľade vlastnú úlohu a klikni na „Na začiatok“ alebo „Na koniec“. Strom vpravo ukáže, kam pribudla. Tvoje úlohy ostanú aj v ostatných krokoch." },
    { id: "klikaj", title: "Preškrtávaj a maž", code: `zoznam.onclick = (udalost) =>
  udalost.target.closest("li")
    ?.classList.toggle("hotova");
const vymaz = document
  .querySelector("#vymaz");
vymaz.onclick = () => zoznam
  .querySelectorAll(".hotova")
  .forEach((uloha) => uloha.remove());
vymaz.disabled = false;`,
      result: [],
      explain: "Klikni v náhľade na úlohu: `closest` nájde `<li>`, na ktoré si klikol. Na rozdiel od `add` vie `toggle` oboje: triedu pridá, ak chýba, a odoberie, ak ju prvok má. Druhý klik preto úlohu vráti späť. Tlačidlo „Vymaž hotové“ nájde všetky preškrtnuté úlohy a každú odstráni." },
  ],
})

export const kviz = [
  { question: "Zavolal si `document.createElement(\"li\")`. Kde je nový prvok?", options: ["Na konci `<body>`", "Mimo stránky, kým ho nevložíš", "Na začiatku najbližšieho zoznamu"], answer: 1,
    explain: "`createElement` prvok iba vytvorí. Na stránke sa objaví, až keď ho vložíš, napríklad cez `append`." },
  { question: "Prvok je v zozname posledný. Čo urobí `zoznam.prepend(prvok)`?", options: ["Presunie ho na začiatok", "Vloží na začiatok jeho kópiu", "Skončí chybou"], answer: 0,
    explain: "Jeden prvok môže byť v strome iba na jednom mieste, preto sa presunie." },
  { question: "Prvok `nova` je na stránke. Koľkokrát tam bude po `zoznam.append(nova.cloneNode(true))`?", options: ["Raz, iba sa presunie", "Ani raz", "Dvakrát"], answer: 2,
    explain: "`cloneNode` vytvorí samostatnú kópiu, pôvodný prvok ostane na svojom mieste. Bez `cloneNode` by sa iba presunul." },
  { question: "Čo ostane v premennej `nova` po `nova.remove()`?", options: ["`null`", "Ten istý prvok, ale mimo stránky", "`undefined`"], answer: 1,
    explain: "`remove` prvok iba vyberie zo stromu. Premenná ho drží ďalej a môžeš ho znova vložiť." },
]

export const tahak = `// vytvorenie, prvok je zatiaľ mimo stránky
const nova = document.createElement("li");
nova.textContent = "Nová"; // text prvku

// vloženie alebo presun
zoznam.append(nova); // na koniec
zoznam.prepend(nova); // na začiatok
prvok.before(nova); // tesne pred prvok
prvok.after(nova); // tesne za prvok

// skutočná kópia aj s obsahom
const kopia = nova.cloneNode(true);

// úprava
nova.classList.add("nova"); // pridá triedu
nova.classList.toggle("nova"); // prepne triedu
nova.setAttribute("id", "x"); // nastaví atribút

// odstránenie, premenná prvok drží ďalej
nova.remove();`
