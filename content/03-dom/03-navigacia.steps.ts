import { domScenario } from "@/lib/scenario/dom"

const html = '<html lang="sk"><head><title>Odseky</title></head><body><p>Prvý odsek so <b>zvýrazneným slovom</b></p><p>Druhý odsek</p></body></html>'
const compact = '<!doctype html>' + html
const formatted = `<!doctype html>
<html lang="sk">
  <head><title>Odseky</title></head>
  <body>
    <p>Prvý odsek so <b>zvýrazneným slovom</b></p>
    <p>Druhý odsek</p>
  </body>
</html>`

export const navigator = domScenario({
  html, navigation: { goal: "Druhý odsek" },
  steps: [
    { id: "koren", title: "Prvé dieťa dokumentu", code: "const koren = document.firstChild;",
      inspect: { koren: "koren" }, focus: "koren",
      explain: "V tomto dokumente bez doctype je prvým dieťaťom dokumentu `html`. S doctype by ten istý výraz vrátil uzol typu `DocumentType`." },
    { id: "telo", title: "Posledné dieťa html", code: "const telo = document.firstChild.lastChild;",
      inspect: { telo: "telo" }, focus: "telo",
      explain: "V kompaktnom HTML je posledným dieťaťom `html` prvok `body`. Medzi značkami kostry tu nie sú koncové biele znaky." },
    { id: "odsek", title: "Prvé dieťa body", code: "const odsek = telo.firstChild;",
      inspect: { odsek: "odsek" }, focus: "odsek",
      explain: "Za otváracou značkou `body` nasleduje hneď značka `p`, takže `firstChild` vráti odsek." },
    { id: "text", title: "Prvé dieťa odseku", code: "const text = odsek.childNodes[0];",
      inspect: { nodeType: "text.nodeType", nodeName: "text.nodeName", nodeValue: "text.nodeValue", text: "text" }, focus: "text",
      explain: "Pred vnoreným `b` je text. `childNodes` obsahuje všetky detské uzly v poradí, preto je text na indexe 0." },
    { id: "b", title: "Druhé dieťa odseku", code: "const nazov = document.firstChild.lastChild.firstChild.childNodes[1].nodeName;",
      inspect: { nazov: "nazov", druhyUzol: "odsek.childNodes[1]" }, focus: "druhyUzol",
      explain: "Na indexe 1 je prvok `b`. V HTML dokumente jeho `nodeName` vráti veľké `B`." },
  ],
})

export const whitespace = domScenario({
  html: compact, formatted, navigation: { goal: "Druhý odsek" },
  steps: [
    { id: "typ", title: "Dokument s doctype", code: "const prvyUzol = document.firstChild;",
      inspect: { "document.firstChild.nodeType": "prvyUzol.nodeType", prvyUzol: "prvyUzol" }, focus: "prvyUzol",
      explain: "Doctype je prvý uzol dokumentu a jeho `nodeType` je 10. Koreňový prvok je dostupný cez `document.documentElement`." },
    { id: "first-child", title: "firstChild", code: "const prvy = document.body.firstChild;",
      inspect: { firstChild: "prvy", nodeType: "prvy.nodeType", nodeValue: "prvy.nodeValue" }, focus: "firstChild",
      explain: "Pri odsadenom HTML parser uloží nový riadok a medzery do textového uzla. Tento uzol predchádza prvému odseku." },
    { id: "first-element", title: "firstElementChild", code: "const prvyPrvok = document.body.firstElementChild;",
      inspect: { firstElementChild: "prvyPrvok", firstChild: "prvy" }, focus: "firstElementChild",
      explain: "`firstElementChild` berie do úvahy iba prvky. Prvým prvkom je v oboch zápisoch odsek." },
    { id: "zoznamy", title: "Deti a súrodenci", code: "const dalsiPrvok = prvyPrvok.nextElementSibling;",
      inspect: { "body.childNodes": "document.body.childNodes", "body.children": "document.body.children",
        nextSibling: "prvyPrvok.nextSibling", nextElementSibling: "dalsiPrvok" }, focus: "nextElementSibling",
      explain: "`childNodes` zahŕňa aj textové uzly, kým `children` obsahuje iba prvky. `nextElementSibling` preskočí odsadenie medzi odsekmi." },
  ],
})

export const rozhrania = domScenario({
  lab: "prototype",
  html: `<!doctype html><html lang="sk"><head><title>Rozhrania uzlov</title></head><body>
<button type="button" id="tlacidlo">Uložiť</button>
</body></html>`,
  steps: [
    { id: "prvok", title: "Vrstvy prvku", code: `const tlacidlo = document.querySelector("#tlacidlo");
tlacidlo instanceof Node;
tlacidlo instanceof Element;`,
      after: `const cleny = ["addEventListener", "appendChild", "classList", "click", "disabled"];
domLab.prototype(tlacidlo, cleny, cleny);`,
      inspect: { tlacidlo: "tlacidlo", Reťaz: 'domLab.layers().map(({ name }) => name).join(" → ")' },
      focus: "tlacidlo", result: ["Reťaz"],
      explain: "Každá vrstva pridáva vlastné členy: `appendChild` patrí do `Node`, `classList` do `Element` a `disabled` iba tlačidlu. Oba testy `instanceof` vrátia `true`." },
    { id: "text", title: "Vrstvy textového uzla", code: `const popis = tlacidlo.firstChild;
popis instanceof Node;
popis instanceof Element;
"classList" in popis;`,
      after: "domLab.prototype(popis, cleny, cleny);",
      inspect: { popis: "popis", Reťaz: 'domLab.layers().map(({ name }) => name).join(" → ")', classList: '"classList" in popis' },
      focus: "popis", result: ["Reťaz", "classList"],
      explain: "Text má po `Node` vrstvy `CharacterData` a `Text`. `Element` v reťazi chýba, preto druhý test `instanceof` aj `in` vrátia `false`." },
  ],
})

export const kviz = [
  { question: "Čo vráti `document.firstChild`, keď dokument začína doctype?", options: ["`DocumentType`", "`HTMLHtmlElement`", "`Document`"], answer: 0,
    explain: "Deklarácia doctype vytvorí prvý uzol dokumentu. Prvok `html` vráti `document.documentElement`." },
  { question: "Čo môže `firstChild` vrátiť po pridaní nového riadka za otváraciu značku?", options: ["Prvý textový uzol", "Vždy prvý prvok"], answer: 0,
    explain: "Parser zachová nový riadok a odsadenie v tele dokumentu ako textový uzol." },
  { question: "Ktorá vlastnosť preskočí komentáre a text medzi súrodencami?", options: ["`nextSibling`", "`nextElementSibling`", "`parentNode`"], answer: 1,
    explain: "`nextElementSibling` prechádza iba súrodenecké prvky." },
  { question: "Aktualizuje sa už získaný `childNodes` po vložení dieťaťa?", options: ["Áno, je to živý `NodeList`", "Nie, každý `NodeList` je statický"], answer: 0,
    explain: "Zoznam z `childNodes` sleduje aktuálne deti uzla, takže sa aktualizuje aj jeho dĺžka." },
  { question: "Čo vráti `document.createTextNode('a') instanceof Element`?", options: ["`true`", "`false`"], answer: 1,
    explain: "Textový uzol má rozhrania `Node`, `CharacterData` a `Text`. `Element` medzi nimi nie je." },
]

export const tahak = `document.documentElement // <html>
uzol.parentNode
uzol.firstChild, uzol.lastChild
uzol.previousSibling, uzol.nextSibling
uzol.childNodes[0] // živý NodeList
prvok.children[0] // živá HTMLCollection
prvok.firstElementChild, prvok.nextElementSibling
uzol.nodeName, uzol.nodeType, uzol.nodeValue
uzol instanceof Element // false pre text a komentár`
