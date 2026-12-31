/** Krokovaná ukážka vyradená z lekcie Udalosti. Drží `AbortSignal`, `handleEvent` a `CustomEvent` v zázname udalostí otestované. */

import { domScenario } from "@/lib/scenario/dom"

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
