import { domScenario } from "@/lib/scenario/dom"

export const hladanie = domScenario({
  html: `<body>
<button id="pridat" disabled>
  Pridaj položku
</button>
<ul id="zoznam">
  <li class="polozka">Prvá</li>
  <li class="polozka">Druhá</li>
  <li>Bez triedy</li>
  <li class="polozka">Tretia</li>
</ul>
</body>`,
  css: "li { margin: .5rem 0; }",
  keep: "#zoznam",
  steps: [
    { id: "podla-id", title: "getElementById", code: `const zoznam = document
  .getElementById("zoznam");`,
      inspect: { zoznam: "zoznam" }, focus: "zoznam",
      explain: "Nájde prvok podľa atribútu `id`. Hodnotu napíš bez `#`. Každé `id` má byť na stránke iba raz, preto vráti jeden prvok, tu `<ul>`." },
    { id: "podla-triedy", title: "getElementsByClassName", code: `const zive = document
  .getElementsByClassName("polozka");`,
      bindings: ["zive"], focus: "zive",
      explain: "Nájde všetky prvky s danou triedou. Jej názov napíš bez bodky. Položka „Bez triedy“ ju nemá, preto v kolekcii chýba. `HTMLCollection` je živá: keď na stránke pribudne ďalší taký prvok, objaví sa v nej sám." },
    { id: "podla-znacky", title: "getElementsByTagName", code: `const riadky = document
  .getElementsByTagName("li");`,
      inspect: { riadky: "riadky" }, focus: "riadky",
      explain: "Nájde všetky prvky s danou značkou, na triede nezáleží. Preto je v kolekcii aj položka „Bez triedy“. Aj táto `HTMLCollection` je živá." },
    { id: "prva-zhoda", title: "querySelector", code: `const prva = document
  .querySelector(".polozka");`,
      inspect: { prva: "prva" }, focus: "prva",
      explain: "Hľadá podľa CSS selektora, preto má trieda bodku ako v CSS. Selektoru vyhovuje viac prvkov, ale `querySelector` vráti iba prvý z nich." },
    { id: "vsetky-zhody", title: "querySelectorAll", code: `const staticke = document
  .querySelectorAll(".polozka");`,
      bindings: ["staticke"], focus: "staticke",
      explain: "Použije ten istý selektor, ale vráti všetky prvky, ktoré mu vyhovujú. `NodeList` z tejto metódy je statický: ostane taký, aký bol pri volaní, aj keď sa stránka zmení." },
    { id: "zive-a-staticke", title: "Živá a statická kolekcia",
      code: `const tlacidlo = document
  .getElementById("pridat");
tlacidlo.disabled = false;
tlacidlo.onclick = () => {
  const nova =
    document.createElement("li");
  nova.className = "polozka";
  nova.textContent = "Nová položka";
  zoznam.append(nova);
};`,
      focus: "zive",
      explain: "Kód zapne tlačidlo a určí, čo sa stane po kliknutí: vytvorí položku s triedou `polozka` a vloží ju do zoznamu. Klikni v náhľade na „Pridaj položku“. Živá kolekcia `zive` narastie, statická `staticke` ostane na 3. Pridané položky uvidíš aj v predošlých krokoch." },
  ],
})

export const kviz = [
  { question: "Ktorá z metód vráti živú kolekciu?", options: ["`querySelectorAll`", "`getElementsByClassName`", "`getElementById`"], answer: 1,
    explain: "`getElementsByClassName` vráti `HTMLCollection`, ktorá sleduje zmeny zhôd v dokumente." },
  { question: "Čo vráti `querySelector`, keď selektoru vyhovujú štyri prvky?", options: ["Prvú zhodu", "Všetky štyri zhody", "`null`"], answer: 0,
    explain: "`querySelector` vráti prvý zhodný prvok v poradí dokumentu." },
  { question: "Čo vráti `getElementById` pre identifikátor, ktorý v dokumente chýba?", options: ["Prázdnu kolekciu", "`undefined`", "`null`"], answer: 2,
    explain: "Pri chýbajúcom identifikátore je výsledok `null`. Pred čítaním vlastnosti treba túto hodnotu ošetriť." },
  { question: "Na stránke sú 3 prvky `.polozka`. Uložíš výsledok `querySelectorAll(\".polozka\")` a potom pridáš štvrtý. Akú dĺžku má uložený zoznam?", options: ["3", "4", "0"], answer: 0,
    explain: "`NodeList` z `querySelectorAll` je statický, preto v ňom ostanú 3 zhody z okamihu volania." },
]

export const tahak = `// jeden prvok, inak null
document.getElementById("zoznam")
document.querySelector(".polozka") // prvá zhoda

// viac prvkov, inak dĺžka 0
document.getElementsByClassName("polozka") // živá
document.getElementsByTagName("li") // živá
document.querySelectorAll(".polozka") // statická

// prvok, ktorý nemusí existovať
document.getElementById("chyba")?.textContent`
