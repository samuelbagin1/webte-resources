import { domParserScenario, domScenario } from "@/lib/scenario/dom"
import { domOverview } from "@/lib/scenario/dom-overview"

export const prehlad = domOverview(`<html lang="sk">
  <head>
    <title>Rozvrh</title>
  </head>
  <body>
    <!-- dni -->
    <table>
      <tbody>
        <tr>
          <th>Po</th>
          <td>WEBTE</td>
        </tr>
        <tr>
          <th>Ut</th>
          <td>MATE</td>
        </tr>
      </tbody>
    </table>
  </body>
</html>`)

export const parser = domParserScenario({
  prefix: "<!doctype html>\n",
  steps: [
    { id: "html", title: "Koreň dokumentu", html: '<html lang="sk">', target: "html",
      implied: ["head", "body"], stack: ["html"],
      explain: "Otvorením `<html>` vznikne koreňový prvok dokumentu. Pri skončení vstupu parser doplní chýbajúce `head` a `body`." },
    { id: "head", title: "Hlavička a titul", html: "<head><title>DOM</title></head>", tokens: ["<head>", "<title>", "DOM", "</title>", "</head>"], target: "title",
      implied: ["body"], stack: ["html"],
      explain: "Text sa uloží ako dieťa prvku `title`. Koncová značka `</title>` tento prvok uzavrie." },
    { id: "body", title: "Telo a odsek", html: "<body><p>Prvý odsek", tokens: ["<body>", "<p>", "Prvý odsek"], target: "p",
      stack: ["html", "body", "p"],
      explain: "Parser vloží text pod otvorený `p`. Cesta cez `childNodes` preto pokračuje z odseku do textového uzla." },
    { id: "odsek", title: "Implicitné ukončenie odseku", html: "<p>Druhý odsek", tokens: ["<p>", "Druhý odsek"], target: "body > p:last-of-type",
      stack: ["html", "body", "p"],
      predict: { question: "Kde vznikne druhý prvok `p`?", options: ["Vedľa prvého `p`", "Vnútri prvého `p`"], answer: 0 },
      explain: "Nové `<p>` implicitne uzavrie otvorený odsek. Oba prvky `p` preto majú spoločného rodiča `body`." },
    { id: "tabulka", title: "Doplnené tbody", html: "<table><tr><td>Bunka</td></tr></table>",
      tokens: ["<table>", "<tr>", "<td>", "Bunka", "</td>", "</tr>", "</table>"], target: "tbody",
      implied: ["tbody"], stack: ["html", "body"],
      explain: "Značka `<tr>` priamo v tabuľke vyvolá vloženie `tbody`. Riadok je preto dieťaťom `tbody`." },
    { id: "hotovo", title: "Výsledný dokument", html: "</body></html>", tokens: ["</body>", "</html>"], target: "body",
      implied: ["tbody"], stack: ["html", "body"],
      explain: "Koncové značky ukončia obsah dokumentu. DOM obsahuje objekty, ktoré vznikli spracovaním celého HTML zdroja." },
  ],
})

export const bezZnaciek = domParserScenario({
  prefix: "<!doctype html>\n",
  steps: [
    { id: "titul", title: "Hlavička z kontextu", html: "<title>DOM</title>", target: "title", implied: ["html", "head", "body"],
      stack: ["html", "head"], explain: "Pred spracovaním `title` parser doplní `html` aj `head`. Titul potom vloží do hlavičky." },
    { id: "obsah", title: "Telo z kontextu", html: "<p>Obsah</p>", target: "body", implied: ["html", "head", "body"],
      stack: ["html", "body"], explain: "Pri značke `<p>` parser prejde k obsahu stránky. Doplní `body` a vloží doň odsek." },
    { id: "komentar", title: "Uzol komentára", html: "<!-- poznámka -->", target: "body", implied: ["html", "head", "body"],
      stack: ["html", "body"], explain: "Komentár sa uloží ako samostatný uzol pod `body`. V náhľade stránky sa jeho obsah nevykreslí." },
    { id: "dalsi", title: "Druhý prvok v tele", html: "<p>Ďalší obsah</p>", target: "body > p:last-of-type", implied: ["html", "head", "body"],
      stack: ["html", "body"], explain: "Ďalší odsek sa pripojí do už vytvoreného `body`. Poradie detí zachová miesto komentára medzi odsekmi." },
  ],
})

export const historia = domScenario({
  html: `<!doctype html><html lang="sk"><head><title>Formuláre</title></head><body>
<button id="poradie" type="button">Prehoď poradie formulárov</button>
<div id="formularove-polia">
  <form name="myForm"><label>E-mail <input id="email" name="stlacMa" type="email"></label></form>
  <form name="searchForm"><label>Hľadaný text <input id="hladanie" name="dotaz"></label></form>
</div></body></html>`,
  css: "form { margin: 0.5rem 0; }",
  steps: [
    { id: "index", title: "Prístup podľa poradia",
      code: `const podlaPoradia = () => document.forms[0].elements[0];
document.getElementById("poradie").onclick = () => {
  const box = document.getElementById("formularove-polia");
  box.prepend(box.lastElementChild);
};`,
      inspect: { "document.forms[0].elements[0]": "podlaPoradia()" }, focus: "document.forms[0].elements[0]",
      explain: "Index `0` vyberie prvý formulár v aktuálnom poradí. Po prehodení formulárov ten istý výraz ukáže na iné pole." },
    { id: "meno", title: "Prístup podľa mena", code: 'const podlaMena = document.forms.namedItem("myForm").elements.namedItem("stlacMa");',
      inspect: { podlaMena: "podlaMena", "document.forms[0].elements[0]": "podlaPoradia()" },
      focus: "podlaMena",
      explain: "Pomenovaný prístup hľadá formulár a pole podľa ich mien. Zmena poradia preto nemení, na ktoré pole výraz ukazuje." },
    { id: "id", title: "DOM Level 1", code: 'const podlaId = document.getElementById("email");',
      inspect: { podlaId: "podlaId" }, focus: "podlaId",
      explain: "`getElementById` vyberie prvok priamo podľa jeho identifikátora. Výraz už nepotrebuje poznať meno ani polohu formulára." },
    { id: "selektor", title: "Selectors API", code: 'const podlaSelektora = document.querySelector("form input[type=email]");',
      inspect: { podlaSelektora: "podlaSelektora" }, focus: "podlaSelektora",
      explain: "`querySelector` používa syntax CSS selektorov. Tu vyberie prvé e-mailové pole v ľubovoľnom formulári." },
  ],
})

export const kviz = [
  { question: "Čo vloží parser medzi `table` a `tr`, ak zdroj vrstvu vynechá?", options: ["`tbody`", "`thead`", "`td`"], answer: 0, explain: "Značka `tr` priamo v `table` vyvolá vloženie `tbody`." },
  { question: "Kam parser vloží druhé `p` po otvorenom odseku?", options: ["Vedľa prvého odseku", "Ako dieťa prvého odseku", "Do `head`"], answer: 0, explain: "Nové `<p>` implicitne ukončí otvorený odsek." },
  { question: "Ktorý výraz zmení výsledok po prehodení formulárov?", options: ["`document.getElementById('email')`", "`document.forms[0].elements[0]`"], answer: 1, explain: "Index `0` vždy vyberie aktuálne prvý formulár. Výber podľa jedinečného `id` ostane pri rovnakom prvku." },
]

export const tahak = `document.forms[0].elements[0] // podľa poradia
document.getElementById("email") // podľa id
document.querySelector("form input[type=email]") // prvá zhoda selektora`
