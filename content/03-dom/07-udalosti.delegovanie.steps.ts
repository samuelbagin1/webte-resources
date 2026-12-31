import { domScenario } from "@/lib/scenario/dom"

const NA_ZOZNAME = "Poslucháči na zozname"
const NA_NOVEJ = "Poslucháči na novej úlohe"

export const delegovanie = domScenario({
  lab: "events",
  html: `<style>
.hotova {
  text-decoration: line-through;
}
</style>
<body>
<button id="pridat">
  Pridaj úlohu
</button>
<ul id="zoznam">
  <li>Upratať</li>
  <li>Nakúpiť</li>
</ul>
</body>`,
  css: "body { color: black; } li { margin: .5rem 0; cursor: default; }",
  keep: "#zoznam",
  steps: [
    { id: "kazda", title: "Poslucháč na každej úlohe", code: `const zoznam = document
  .querySelector("#zoznam");
function prepni(udalost) {
  udalost.currentTarget
    .classList.toggle("hotova");
}
for (const uloha of zoznam.children) {
  uloha.addEventListener(
    "click", prepni
  );
}`,
      inspect: { "Poslucháči na úlohách": "[...zoznam.children].reduce((n, li) => n + domLab.listeners(li), 0)" }, result: ["Poslucháči na úlohách"],
      explain: "Cyklus dá poslucháča každej úlohe, ktorá je v zozname práve teraz. Klikni v náhľade na „Upratať“ alebo „Nakúpiť“, úloha sa preškrtne." },
    { id: "nova", title: "Nová úloha nereaguje", code: `function pridaj() {
  const uloha =
    document.createElement("li");
  uloha.textContent = "Nová úloha";
  zoznam.append(uloha);
  return uloha;
}
const nova = pridaj();
const pridat = document
  .querySelector("#pridat");
pridat.addEventListener(
  "click", pridaj
);`,
      inspect: { nova: "nova", [NA_NOVEJ]: "domLab.listeners(nova)" }, focus: "nova", result: [NA_NOVEJ],
      explain: "Úloha pribudla až po cykle, preto poslucháča nemá. Klikni na „Nová úloha“: nestane sa nič. Rovnako je na tom každá, ktorú pridáš tlačidlom." },
    { id: "zoznam", title: "Jeden poslucháč na zozname", code: `for (const uloha of zoznam.children) {
  uloha.removeEventListener(
    "click", prepni
  );
}
zoznam.addEventListener(
  "click", (udalost) => {
    const uloha =
      udalost.target.closest("li");
    uloha?.classList.toggle("hotova");
  }
);`,
      inspect: { zoznam: "zoznam", [NA_NOVEJ]: "domLab.listeners(nova)", [NA_ZOZNAME]: "domLab.listeners(zoznam)" }, focus: "zoznam", result: [NA_NOVEJ, NA_ZOZNAME],
      explain: "Klik z úlohy vybuble k zoznamu, preto stačí jeden poslucháč na ňom. `target.closest(\"li\")` zistí, ktorej úlohy sa klik týka. Tomuto sa hovorí delegovanie. Pridaj ďalšie úlohy a klikaj na ne, fungujú hneď." },
  ],
})
