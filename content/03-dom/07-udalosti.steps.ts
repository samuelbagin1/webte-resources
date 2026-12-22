import { domScenario } from "@/lib/scenario/dom"
import { orderQuestion } from "@/lib/scenario/order-question"

export const posluchaci = domScenario({
  lab: "events",
  html: '<!doctype html><html lang="sk"><head><title>Poslucháči</title></head><body><button type="button">Klikni</button></body></html>',
  steps: [
    { id: "add", title: "Pridaj poslucháča", code: `const tlacidlo =
  document.querySelector("button");
function pridaj(event) {
  console.log(event.type);
}
tlacidlo.addEventListener("click", pridaj);`,
      bindings: ["tlacidlo"], inspect: { Poslucháči: "domLab.listeners(tlacidlo)" }, focus: "tlacidlo", result: ["Poslucháči"],
      explain: "`addEventListener` zaregistruje funkciu `pridaj` pre udalosť `click`. Odznak ukáže jedného registrovaného poslucháča." },
    { id: "click", title: "Prečítaj objekt udalosti", code: "tlacidlo.click();",
      inspect: { type: "domLab.event()?.type", target: "domLab.event()?.target", Poslucháči: "domLab.listeners(tlacidlo)" },
      focus: "tlacidlo", result: ["type", "target"],
      explain: "`click()` vyvolá udalosť a prehliadač ju odovzdá poslucháčovi. Klikni aj priamo v náhľade a porovnaj hodnotu `clientX` v karte udalosti." },
    { id: "ina", title: "Odstránenie inej funkcie", code: `tlacidlo.removeEventListener(
  "click", () => {},
);`,
      inspect: { Poslucháči: "domLab.listeners(tlacidlo)" }, focus: "tlacidlo", result: ["Poslucháči"],
      predict: { question: "Zmizne poslucháč po odovzdaní novej šípkovej funkcie?", options: ["Áno", "Nie"], answer: 1 },
      explain: "`removeEventListener` porovná referencie funkcií. Nová šípková funkcia sa preto nezhoduje s registrovaným poslucháčom." },
    { id: "remove", title: "Odstráň registrovanú funkciu", code: 'tlacidlo.removeEventListener("click", pridaj);',
      inspect: { Poslucháči: "domLab.listeners(tlacidlo)" }, focus: "tlacidlo", result: ["Poslucháči"],
      explain: "Typ udalosti, referencia `pridaj` a predvolená hodnota `capture` sa zhodujú s registráciou. Prehliadač poslucháča odpojí." },
    { id: "signal", title: "Pridaj spoločný signál", code: `const controller = new AbortController();
const signal = controller.signal;
tlacidlo.addEventListener(
  "click", pridaj, { signal },
);
const obsluha = { handleEvent: pridaj };
tlacidlo.addEventListener(
  "focus", obsluha, { signal },
);`,
      inspect: { Poslucháči: "domLab.listeners(tlacidlo)" }, focus: "tlacidlo", result: ["Poslucháči"],
      explain: "Obe registrácie používajú ten istý `AbortSignal`. Poslucháč môže byť aj objekt s metódou `handleEvent`." },
    { id: "abort", title: "Zruš poslucháčov naraz", code: "controller.abort();",
      inspect: { Poslucháči: "domLab.listeners(tlacidlo)", "signal.aborted": "signal.aborted" },
      focus: "tlacidlo", result: ["Poslucháči", "signal.aborted"],
      explain: "`abort()` zruší všetky registrácie pripojené k tomuto signálu. Odznak zmizne a počet klesne na nulu." },
    { id: "custom", title: "Vyšli vlastnú udalosť", code: `tlacidlo.addEventListener("hotovo", pridaj);
const hotovo = new CustomEvent("hotovo", {
  detail: "Uložené",
});
tlacidlo.dispatchEvent(hotovo);`,
      inspect: { type: "domLab.event()?.type", detail: "domLab.event()?.detail", Poslucháči: "domLab.listeners(tlacidlo)" },
      focus: "tlacidlo", result: ["type", "detail", "Poslucháči"],
      explain: "`dispatchEvent` vyvolá `hotovo` na tlačidle. Poslucháč dostane doplnkovú hodnotu v `detail`." },
  ],
})

const poradieVolani = 'domLab.event()?.visits.map(({ currentTarget, phase }) => currentTarget + " (" + phase + ")").join(" · ")'

export const cesta = domScenario({
  lab: "events",
  html: `<!doctype html><html lang="sk"><head><title>Cesta udalosti</title></head><body>
<div id="obal"><ul tabindex="0" aria-label="Položky"><li><button type="button">Položka 1</button></li></ul></div>
<label><input type="checkbox" disabled> stopPropagation()</label>
<button type="button" id="pridat" hidden>Pridaj položku</button></body></html>`,
  css: `#obal { border: 1px solid #53656c; padding: 3px; margin-bottom: 4px; }
ul { padding: 2px 2px 2px 1.5em; margin: 0; max-height: 3.75em; overflow: auto; }
li { padding: 2px; border: 1px solid #bac5c9; }
label { font-size: .82rem; }`,
  steps: [
    { id: "capture", title: "Zachytávanie na predkovi", code: `const obal = document.querySelector("#obal");
function zapis(e) {
  const meno = e.currentTarget.localName;
  console.log(e.eventPhase, meno);
}
obal.addEventListener("click", zapis, true);`,
      after: `const klikni = () => obal.querySelector("button").click();
klikni();`,
      inspect: { ciel: 'obal.querySelector("button")', Poradie: poradieVolani }, focus: "ciel", result: ["Poradie"],
      explain: "Tretí argument `true` zapne zachytávanie. Poslucháč na obale sa vykoná počas zostupu k tlačidlu a `eventPhase` má hodnotu 1." },
    { id: "target", title: "Poslucháč v cieli", code: `const ciel = obal.querySelector("button");
ciel.addEventListener("click", zapis);`,
      after: "klikni();",
      inspect: { ciel: "ciel", Poradie: poradieVolani }, focus: "ciel", result: ["Poradie"],
      explain: "Po zachytávaní vykoná prehliadač poslucháča na tlačidle. Počas cieľovej fázy má `eventPhase` hodnotu 2." },
    { id: "bubble", title: "Bublanie k predkom", code: `const li = obal.querySelector("li");
li.addEventListener("click", zapis);
obal.addEventListener("click", zapis);`,
      after: "klikni();",
      inspect: { ciel: "ciel", Poradie: poradieVolani }, focus: "ciel", result: ["Poradie"],
      explain: "Pri bublaní sa poslucháči bez `capture` vykonajú najprv na `li`, potom na `div`. Obe volania majú `eventPhase` 3." },
    { id: "stop", title: "Zastav šírenie v cieli", code: `const stop = document.querySelector("input");
ciel.removeEventListener("click", zapis);
ciel.addEventListener("click", (e) => {
  zapis(e);
  if (stop.checked) e.stopPropagation();
});`,
      after: `stop.disabled = false;
stop.checked = true;
stop.onchange = klikni;
klikni();`,
      inspect: { ciel: "ciel", Poradie: poradieVolani }, focus: "ciel", result: ["Poradie"],
      explain: "`stopPropagation()` v cieli zabráni doručeniu udalosti ďalším uzlom. Zachytávanie na obale už prebehlo." },
    { id: "delegacia", title: "Deleguj kliknutia na ul", code: `const ul = obal.querySelector("ul");
let vybavena = "—";
ul.addEventListener("click", (e) => {
  const riadok = e.target.closest("li");
  if (riadok?.parentElement !== ul) return;
  zapis(e);
  vybavena = riadok.textContent;
});`,
      after: "stop.checked = false; klikni();",
      inspect: { ul: "ul", "Vybavená položka": "vybavena", "Poslucháči na ul": "domLab.listeners(ul)" },
      focus: "ul", result: ["Vybavená položka", "Poslucháči na ul"],
      explain: "Poslucháč na `ul` použije `event.target.closest('li')` na určenie položky. Potom overí, či položka patrí priamo do tohto zoznamu." },
    { id: "nova", title: "Pridaj novú položku", code: `function pridajPolozku() {
  const li = document.createElement("li");
  const button =
    document.createElement("button");
  button.type = "button";
  button.textContent =
    "Položka " + (ul.children.length + 1);
  li.append(button);
  ul.append(li);
  return button;
}
const nova = pridajPolozku();`,
      after: `const pridaj = document.querySelector("#pridat");
pridaj.hidden = false;
pridaj.onclick = pridajPolozku;
nova.click();`,
      inspect: { ul: "ul", "Vybavená položka": "vybavena", "Poslucháči na ul": "domLab.listeners(ul)" },
      focus: "ul", result: ["Vybavená položka", "Poslucháči na ul"],
      explain: "Kliknutie z novej položky prebublá k existujúcemu poslucháčovi na `ul`. Počet jeho registrácií zostane jeden." },
  ],
})

export const poradie = orderQuestion({
  items: [
    { id: "bublanie", label: "Bublanie na predkovi" },
    { id: "zachytavanie", label: "Zachytávanie na predkovi" },
    { id: "ciel", label: "Poslucháč na cieli" },
  ],
  answer: ["zachytavanie", "ciel", "bublanie"],
  explain: "Pri udalosti s bublaním prehliadač najprv prejde k cieľu, vykoná cieľových poslucháčov a potom pokračuje naspäť k predkom.",
})

export const kviz = [
  { question: "Čo nájdeš v `event.currentTarget` v delegovanom poslucháčovi?", options: ["Prvok s poslucháčom", "Prvok, kde udalosť vznikla"], answer: 0,
    explain: "`currentTarget` je počas volania poslucháča uzol, na ktorom je registrovaný." },
  { question: "Kedy `abort()` odstráni poslucháča?", options: ["Ak bol registrovaný s týmto signálom", "Pri každom `click`"], answer: 0,
    explain: "`abort()` zruší registrácie priradené k signálu konkrétneho `AbortController`." },
  { question: "Kde je hodnota odovzdaná v `new CustomEvent('hotovo', { detail: 3 })`?", options: ["V `event.type`", "V `event.detail`"], answer: 1,
    explain: "Typ je `hotovo`. Hodnota 3 je dostupná cez `event.detail`." },
]

export const tahak = `const controller = new AbortController();
uzol.addEventListener("click", obsluha, { signal: controller.signal });
uzol.removeEventListener("click", obsluha);
controller.abort();
uzol.dispatchEvent(new CustomEvent("hotovo", { detail: 3 }));
// V poslucháčovi: event.target, event.currentTarget,
// event.eventPhase, event.composedPath(), event.stopPropagation()`
