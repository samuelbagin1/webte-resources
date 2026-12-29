import { domParserScenario } from "@/lib/scenario/dom"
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

export const kviz = [
  { question: "Čo vloží parser medzi `table` a `tr`, ak zdroj vrstvu vynechá?", options: ["`tbody`", "`thead`", "`td`"], answer: 0, explain: "Značka `tr` priamo v `table` vyvolá vloženie `tbody`." },
  { question: "Kam parser vloží druhé `p` po otvorenom odseku?", options: ["Vedľa prvého odseku", "Ako dieťa prvého odseku", "Do `head`"], answer: 0, explain: "Nové `<p>` implicitne ukončí otvorený odsek." },
  { question: "Zdroj obsahuje iba `<title>` a `<p>`. Ktoré prvky doplní parser?", options: ["`html`, `head` a `body`", "Iba `body`", "Žiadne"], answer: 0, explain: "Parser doplní celú kostru: `title` patrí do `head`, odsek do `body`." },
]

export const tahak = `document.documentElement // <html>
document.head, document.body
// strom po spracovaní parserom, aj s doplnenými prvkami
document.documentElement.outerHTML`
