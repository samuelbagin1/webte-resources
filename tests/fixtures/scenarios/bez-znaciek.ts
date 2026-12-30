/** Dokument bez značiek kostry, vyradený z lekcie Čo je DOM. Drží doplnené prvky parsera otestované. */

import { domParserScenario } from "@/lib/scenario/dom"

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
