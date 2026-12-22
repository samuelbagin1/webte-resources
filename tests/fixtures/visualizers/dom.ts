import type { DomSnapshot } from "@/lib/dom/types"
import { domScenario } from "@/lib/scenario/dom"

export const domTreeFixture: DomSnapshot = {
  nodes: [
    { id: "doc", parent: null, index: 0, connected: true, attrs: {}, nodeType: 9, nodeName: "#document", nodeValue: null },
    { id: "html", parent: "doc", index: 0, connected: true, attrs: {}, nodeType: 1, nodeName: "HTML", nodeValue: null, implied: true },
    { id: "body", parent: "html", index: 0, connected: true, attrs: {}, nodeType: 1, nodeName: "BODY", nodeValue: null, implied: true },
    { id: "space", parent: "body", index: 0, connected: true, attrs: {}, nodeType: 3, nodeName: "#text", nodeValue: "\n  " },
    { id: "p", parent: "body", index: 1, connected: true, attrs: {}, nodeType: 1, nodeName: "P", nodeValue: null },
    { id: "text", parent: "p", index: 0, connected: true, attrs: {}, nodeType: 3, nodeName: "#text", nodeValue: "Obsah" },
    { id: "comment", parent: "body", index: 2, connected: true, attrs: {}, nodeType: 8, nodeName: "#comment", nodeValue: " detail " },
    { id: "hr", parent: null, index: 0, connected: false, attrs: {}, nodeType: 1, nodeName: "HR", nodeValue: null },
  ],
  values: { ciara: { type: "HTMLHRElement", text: "<hr>", nodes: ["hr"] } },
  console: [{ level: "log", args: ["Obsah"], line: 3 }],
}

export const domSceneFixture = domScenario({
  lab: "console",
  html: '<!doctype html><html lang="sk"><head><title>DOM</title></head><body><p>Obsah</p></body></html>',
  steps: [
    { id: "vytvor", title: "Vytvor prvok", explain: "Nový prvok zatiaľ ostáva mimo stromu.",
      code: 'const ciara = document.createElement("hr");', bindings: ["ciara"], focus: "ciara" },
    { id: "vloz", title: "Pripoj prvok", explain: "Po pripojení je čiara súčasťou dokumentu.",
      code: "document.body.append(ciara);", focus: "ciara" },
    { id: "precitaj", title: "Prečítaj text", explain: "Konzola vypíše text odseku.",
      code: 'console.log(document.querySelector("p").textContent);' },
    { id: "odpoj", title: "Odpoj prvok", explain: "Po odstránení si premenná stále pamätá prvok.",
      code: "ciara.remove();" },
  ],
})
