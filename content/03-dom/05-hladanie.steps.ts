import { domScenario } from "@/lib/scenario/dom"

export const hladanie = domScenario({
  html: `<!doctype html><html lang="sk"><head><title>Vyhľadávanie prvkov</title></head><body>
<div id="mContainer">
  <button id="pridat" type="button" disabled>Pridaj položku</button>
  <ul id="zoznam">
    <li class="polozka">Položka 1</li>
    <li class="polozka">Položka 2</li>
    <li class="polozka">Položka 3</li>
    <li class="polozka">Položka 4</li>
  </ul>
</div>
</body></html>`,
  steps: [
    { id: "podla-id", title: "getElementById", code: 'const kontajner = document.getElementById("mContainer");',
      inspect: { kontajner: "kontajner" }, focus: "kontajner",
      explain: "`getElementById` hľadá presnú hodnotu atribútu `id`. V tejto ukážke je výsledkom jeden `HTMLDivElement`." },
    { id: "podla-triedy", title: "getElementsByClassName", code: 'const zive = document.getElementsByClassName("polozka");',
      inspect: { zive: "zive" }, focus: "zive",
      explain: "Metóda vyberie prvky s triedou `polozka` a vráti ich ako živú `HTMLCollection`. Argument je meno triedy bez bodky." },
    { id: "podla-znacky", title: "getElementsByTagName", code: 'const riadky = document.getElementsByTagName("li");',
      inspect: { riadky: "riadky" }, focus: "riadky",
      explain: "Metóda vyberie všetky prvky so značkou `li`. Výsledkom je živá `HTMLCollection` v poradí dokumentu." },
    { id: "prva-zhoda", title: "querySelector", code: 'const prva = document.querySelector(".polozka");',
      inspect: { prva: "prva" }, focus: "prva",
      explain: "`querySelector` používa CSS selektor, preto je pred menom triedy bodka. Vráti prvú zhodu v poradí dokumentu." },
    { id: "vsetky-zhody", title: "querySelectorAll", code: 'const staticke = document.querySelectorAll(".polozka");',
      inspect: { staticke: "staticke" }, focus: "staticke",
      explain: "`querySelectorAll` vráti statický `NodeList` všetkých zhôd v okamihu volania. Ďalšie vkladanie prvkov tento zoznam neaktualizuje." },
    { id: "zive-a-staticke", title: "Živá a statická kolekcia",
      code: `const tlacidlo = document.getElementById("pridat");
tlacidlo.disabled = false;
tlacidlo.onclick = () => {
  const nova = document.createElement("li");
  nova.className = "polozka";
  nova.textContent = "Položka " + (zive.length + 1);
  document.getElementById("zoznam").append(nova);
};`,
      inspect: { HTMLCollection: "zive", NodeList: "staticke" }, focus: "HTMLCollection",
      predict: { question: "Ktorá už získaná kolekcia po pridaní položky zväčší svoju dĺžku?", options: ["Obe", "Iba `HTMLCollection`", "Iba `NodeList`"], answer: 1 },
      explain: "Po kliknutí živá kolekcia zahŕňa aj nový prvok. Starší statický zoznam má naďalej len pôvodné zhody." },
    { id: "null", title: "Chýbajúci prvok", code: `const chyba = document.getElementById("neexistuje");
console.log(chyba);
chyba.textContent;`,
      inspect: { chyba: "chyba" },
      explain: "Nepoužité `id` dá výsledok `null`. Čítanie `textContent` z hodnoty `null` vyvolá `TypeError`." },
  ],
})

export const kviz = [
  { question: "Ktorá z metód vráti živú kolekciu?", options: ["`querySelectorAll`", "`getElementsByClassName`", "`getElementById`"], answer: 1,
    explain: "`getElementsByClassName` vráti `HTMLCollection`, ktorá sleduje zmeny zhôd v dokumente." },
  { question: "Čo vráti `querySelector`, keď selektoru vyhovujú štyri prvky?", options: ["Prvú zhodu", "Všetky štyri zhody", "`null`"], answer: 0,
    explain: "`querySelector` vráti prvý zhodný prvok v poradí dokumentu." },
  { question: "Čo vráti `getElementById` pre identifikátor, ktorý v dokumente chýba?", options: ["Prázdnu kolekciu", "`undefined`", "`null`"], answer: 2,
    explain: "Pri chýbajúcom identifikátore je výsledok `null`. Pred čítaním vlastnosti treba túto hodnotu ošetriť." },
  { question: "Aký je rozdiel medzi `childNodes` a výsledkom `querySelectorAll`?", options: ["Oba zoznamy sú živé", "`childNodes` je živý a výsledok `querySelectorAll` je statický"], answer: 1,
    explain: "`childNodes` sleduje aktuálne deti uzla. `querySelectorAll` zachová zhody z okamihu volania." },
]

export const tahak = `document.getElementById("mContainer")       // prvok alebo null
document.getElementsByClassName("polozka") // živá HTMLCollection
document.getElementsByTagName("li")        // živá HTMLCollection
document.querySelector(".polozka")        // prvá zhoda alebo null
document.querySelectorAll(".polozka")     // statický NodeList
document.body.childNodes                  // živý NodeList
document.getElementById("neexistuje")?.textContent`
