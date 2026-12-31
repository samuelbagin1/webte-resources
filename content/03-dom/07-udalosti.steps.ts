import { domScenario } from "@/lib/scenario/dom"
import { orderQuestion } from "@/lib/scenario/order-question"

const NA_TLACIDLE = "Poslucháči na tlačidle"
const NA_POLICKU = "Poslucháči na políčku"
const tlacidlo = { [NA_TLACIDLE]: "domLab.listeners(plus)" }
const policko = { [NA_POLICKU]: "domLab.listeners(meno)", Výpis: 'vypis.textContent || "—"' }

export const posluchaci = domScenario({
  lab: "event-object",
  html: `<body>
<button id="plus">Klikni</button>
<p>Kliknutia: <b id="pocet">0</b></p>
<label>Meno
  <input id="meno" autocomplete="off">
</label>
<p id="vypis"></p>
</body>`,
  css: "body { color: black; } p { min-height: 1.5em; }",
  steps: [
    { id: "klik", title: "Reaguj na kliknutie", code: `const plus = document
  .querySelector("#plus");
const pocet = document
  .querySelector("#pocet");
let kliky = 0;
function pripocitaj() {
  kliky += 1;
  pocet.textContent = kliky;
}
plus.addEventListener(
  "click", pripocitaj
);`,
      inspect: { ...tlacidlo, Kliknutia: "kliky" }, result: [NA_TLACIDLE, "Kliknutia"],
      explain: "`addEventListener` povie prehliadaču: keď na tlačidlo niekto klikne, zavolaj `pripocitaj`. Takejto funkcii sa hovorí poslucháč. Jej názov píš bez zátvoriek, inak by sa zavolala hneď. Klikni na tlačidlo v náhľade, číslo narastie." },
    { id: "objekt", title: "Prečítaj, čo sa stalo", code: `const vypis = document
  .querySelector("#vypis");
plus.addEventListener(
  "click", (udalost) => {
    vypis.textContent =
      udalost.type + " na prvku " +
      udalost.target.id;
  }
);`,
      inspect: { ...tlacidlo, Výpis: 'vypis.textContent || "—"' }, result: [NA_TLACIDLE, "Výpis"],
      explain: "Poslucháč dostane od prehliadača objekt s údajmi o udalosti. `type` je jej názov a `target` prvok, na ktorom vznikla. Klikni na tlačidlo: tieto hodnoty uvidíš aj v karte vpravo. Tlačidlo má teraz dvoch poslucháčov a zavolajú sa obaja." },
    { id: "pisanie", title: "Reaguj na písanie", code: `const meno = document
  .querySelector("#meno");
meno.addEventListener("input", () => {
  vypis.textContent =
    "Ahoj, " + meno.value;
});`,
      inspect: policko, result: [NA_POLICKU, "Výpis"],
      explain: "Udalosť `input` nastane pri každej zmene textu v políčku. Napíš do neho svoje meno: pozdrav sa mení hneď, bez potvrdenia." },
    { id: "klavesa", title: "Zisti stlačenú klávesu", code: `meno.addEventListener(
  "keydown", (udalost) => {
    if (udalost.key !== "Escape")
      return;
    meno.value = "";
    vypis.textContent = "Vymazané";
  }
);`,
      inspect: policko, result: [NA_POLICKU, "Výpis"],
      explain: "`keydown` nastane pri stlačení klávesy a jej názov je v `key`. Napíš niečo do políčka a stlač Escape, text sa vymaže. Klávesu uvidíš v karte vpravo." },
    { id: "zabran", title: "Zabráň bežnému správaniu", code: `const cislice = "0123456789";
meno.addEventListener(
  "keydown", (udalost) => {
    if (cislice.includes(udalost.key))
      udalost.preventDefault();
  }
);`,
      inspect: { ...policko, ...tlacidlo }, result: [NA_POLICKU, "Výpis"],
      explain: "Po `keydown` by prehliadač znak normálne napísal. `preventDefault()` mu to zakáže, preto políčko číslice neprijme. Písmená fungujú ďalej. Najčastejšie sa takto zabráni obnoveniu stránky pri odoslaní formulára, zápis je v ťaháku." },
    { id: "odober", title: "Odober poslucháča", code: `plus.removeEventListener(
  "click", pripocitaj
);`,
      inspect: { ...tlacidlo, Kliknutia: "kliky", Výpis: 'vypis.textContent || "—"' }, result: [NA_TLACIDLE, "Kliknutia", "Výpis"],
      explain: "`removeEventListener` potrebuje tú istú udalosť a tú istú funkciu. Klikni na tlačidlo: počítadlo už stojí, druhý poslucháč však text pod políčkom stále vypíše. Toho by si takto neodobral, lebo jeho funkcia nemá názov." },
  ],
})

const poradieVolani = `domLab.event()?.visits.map(({ currentTarget, phase }, i) =>
  (i + 1) + ". " + currentTarget.replace(/.*#|>/g, "") + " (" + ["", "dole", "cieľ", "hore"][phase] + ")").join(" · ")`
const poradieKroku = { inspect: { tlacidlo: "tlacidlo", Poradie: poradieVolani }, focus: "tlacidlo", result: ["Poradie"], after: "tlacidlo.click();" }

export const cesta = domScenario({
  lab: "events",
  html: `<body>
<div id="vonkajsi">vonkajsi
  <div id="vnutorny">vnutorny
    <button id="tlacidlo">
      tlacidlo
    </button>
  </div>
</div>
</body>`,
  css: "body { color: black; } div { padding: .75rem; border: 2px solid; border-radius: .5rem; } #vonkajsi { background: #dbeafe; border-color: #2563eb; } #vnutorny { background: #ffedd5; border-color: #ea580c; margin-top: .5rem; } button { display: block; margin-top: .5rem; }",
  steps: [
    { ...poradieKroku, id: "ciel", title: "Poslucháč na tlačidle", code: `const tlacidlo = document
  .querySelector("#tlacidlo");
function zapis(udalost) {
  console.log(
    udalost.currentTarget.id
  );
}
tlacidlo.addEventListener(
  "click", zapis
);`,
      explain: "Klik prejde cez oba boxy až k tlačidlu, ktoré je jeho cieľom. Boxy zatiaľ poslucháča nemajú, preto sa zavolá iba ten na tlačidle." },
    { ...poradieKroku, id: "bublanie", title: "Bublanie hore", code: `const vnutorny = document
  .querySelector("#vnutorny");
const vonkajsi = document
  .querySelector("#vonkajsi");
vnutorny.addEventListener(
  "click", zapis
);
vonkajsi.addEventListener(
  "click", zapis
);`,
      explain: "Klikol si iba na tlačidlo, no zavolali sa aj poslucháči na boxoch okolo neho. Udalosť totiž po cieli pokračuje hore k rodičom: najprv `vnutorny`, potom `vonkajsi`. Tomu sa hovorí bublanie." },
    { ...poradieKroku, id: "target", title: "target a currentTarget", code: `vonkajsi.removeEventListener(
  "click", zapis
);
vonkajsi.addEventListener(
  "click", (udalost) => {
    console.log(
      udalost.target.id,
      udalost.currentTarget.id
    );
  }
);`,
      inspect: { tlacidlo: "tlacidlo", Poradie: poradieVolani, target: "domLab.event()?.target", currentTarget: "domLab.event()?.visits.at(-1).currentTarget" },
      result: ["target", "currentTarget"],
      explain: "Vonkajší box dostal namiesto `zapis` poslucháča, ktorý vypíše obe hodnoty. `target` je prvok, na ktorý si klikol. `currentTarget` je prvok, ktorého poslucháč práve beží, tu `vonkajsi`. Klikni v náhľade na oranžovú plochu: `target` sa zmení, `currentTarget` ostane." },
    { ...poradieKroku, id: "zachytavanie", title: "Zachytávanie dole", code: `vonkajsi.addEventListener(
  "click", zapis, true
);`,
      explain: "Tretí argument `true` zavolá poslucháča už cestou dole, teda skôr ako cieľ. Preto je `vonkajsi` v poradí prvý a potom znova na konci. V praxi sa používa zriedka." },
    { ...poradieKroku, id: "stop", title: "Zastav udalosť", code: `tlacidlo.addEventListener(
  "click", (udalost) => {
    udalost.stopPropagation();
  }
);`,
      explain: "`stopPropagation()` udalosť na tlačidle zastaví a k boxom hore sa už nedostane. Zachytávanie na boxe `vonkajsi` prebehlo ešte predtým. Tlačidlo je v poradí dvakrát, lebo má dvoch poslucháčov." },
  ],
})

export const poradie = orderQuestion({
  items: [
    { id: "bublanie", label: "Bublanie na predkovi" },
    { id: "zachytavanie", label: "Zachytávanie na predkovi" },
    { id: "ciel", label: "Poslucháč na cieli" },
  ],
  answer: ["zachytavanie", "ciel", "bublanie"],
  explain: "Udalosť ide najprv dole k cieľu, zavolá jeho poslucháčov a potom pokračuje späť hore k predkom.",
})

export const kviz = [
  { question: "Ktorý zápis je správny?", options: ["`tlacidlo.addEventListener(\"click\", uloz())`", "`tlacidlo.addEventListener(\"click\", uloz)`", "`tlacidlo.addEventListener(uloz, \"click\")`"], answer: 1,
    explain: "Odovzdáva sa samotná funkcia bez zátvoriek. So zátvorkami by sa `uloz` zavolala hneď, nie až po kliknutí." },
  { question: "Čo urobí `event.preventDefault()` pri odoslaní formulára?", options: ["Stránka sa neobnoví", "Udalosť nedostanú rodičia formulára", "Odoberie poslucháča"], answer: 0,
    explain: "`preventDefault` zruší bežné správanie prehliadača. Cestu udalosti k rodičom zastavuje `stopPropagation`." },
  { question: "Poslucháč je na `<ul>` a klikneš na `<li>` v ňom. Čo je `event.target`?", options: ["`<ul>`", "`document`", "`<li>`"], answer: 2,
    explain: "`target` je prvok, na ktorom udalosť vznikla. Prvok s poslucháčom, teda `<ul>`, je v `currentTarget`." },
  { question: "Prečo pri delegovaní fungujú aj neskôr pridané položky?", options: ["Prehliadač im poslucháča skopíruje", "Klik z nich vybuble k rodičovi, ktorý poslucháča má", "`addEventListener` sa zavolá znova"], answer: 1,
    explain: "Položka vlastného poslucháča nepotrebuje. Klik z nej príde bublaním k rodičovi." },
]

export const tahak = `// pridanie a odobratie, tá istá funkcia
prvok.addEventListener("click", uloz);
prvok.removeEventListener("click", uloz);

// objekt udalosti v poslucháčovi
event.type // názov udalosti
event.target // kde vznikla
event.currentTarget // čí poslucháč beží
event.key // klávesa pri keydown
event.preventDefault(); // bez bežného správania
event.stopPropagation(); // ďalej nepôjde

// formulár bez obnovenia stránky
formular.addEventListener("submit", (event) => {
  event.preventDefault();
});

// delegovanie: jeden poslucháč na rodičovi
zoznam.addEventListener("click", (event) => {
  const uloha = event.target.closest("li");
});

// odobratie viacerých poslucháčov naraz
const ovladac = new AbortController();
const { signal } = ovladac;
prvok.addEventListener("click", uloz, { signal });
ovladac.abort();

// vlastná udalosť s údajmi v event.detail
prvok.dispatchEvent(
  new CustomEvent("hotovo", { detail: 3 })
);`
