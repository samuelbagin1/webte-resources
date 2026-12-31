/** Parser krok po kroku, vyradený z lekcie Čo je DOM. Drží režim parsera v `DomScene` otestovaný. */

import { domParserScenario } from "@/lib/scenario/dom"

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
