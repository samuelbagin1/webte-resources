import {
  bodyBytes,
  networkScenario,
  type NetworkExchange,
} from "@/lib/scenario/network"

import type { WebLayersDemo } from "@/lib/scenario/web-preview"

const html = `<main>
  <h1>Zoznam úloh</h1>
  <ul id="ulohy">
    <li>Prečítať zadanie</li>
  </ul>
  <button type="button" id="pridat">Pridať</button>
</main>`

export const stranka = {
  html,
  document: `<!doctype html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Zoznam úloh</title>
  <link rel="stylesheet" href="styly.css">
  <script src="app.js" defer></script>
</head>
<body>
${html}
</body>
</html>`,
  css: `body { margin: 0; padding: 1rem; font: 1rem system-ui; }
main { max-width: 24rem; margin: auto; padding: 1rem;
       border: 1px solid #6b7980; border-radius: .75rem; background: #e5eef5; color: #172936; }
h1 { margin: 0; font-size: 1.25rem; }
ul { padding-inline-start: 1.5rem; }
button { padding: .5rem .85rem; border: 0; border-radius: .35rem;
         background: #244b67; color: white; font: inherit; cursor: pointer; }`,
  js: `const tlacidlo = document.querySelector("#pridat");
const zoznam = document.querySelector("#ulohy");

tlacidlo?.addEventListener("click", () => {
  const uloha = document.createElement("li");
  uloha.textContent = "Úloha " + (zoznam.children.length + 1);
  zoznam.append(uloha);
});`,
  watch: { trigger: "#pridat", items: "#ulohy > li" },
} satisfies WebLayersDemo

const host = "example.com"
const url = `https://${host}/index.html`
const documentHtml = stranka.document

function http(
  id: string,
  path: string,
  type: string,
  body: string,
  start: number,
  wait: number,
  download: number
): NetworkExchange {
  return {
    id,
    start,
    wait,
    download,
    request: {
      method: "GET",
      path,
      headers: [
        ["Host", host],
        ["Accept", type],
      ],
    },
    response: {
      status: 200,
      reason: "OK",
      body,
      headers: [
        ["Content-Type", `${type}; charset=utf-8`],
        ["Content-Length", String(bodyBytes(body))],
      ],
    },
  }
}

const index = http("html", "/index.html", "text/html", documentHtml, 10, 70, 40)
const css = http("css", "/styly.css", "text/css", stranka.css, 135, 85, 40)
const js = http("js", "/app.js", "text/javascript", stranka.js, 140, 45, 50)
css.dependency = {
  from: index.id,
  at: 135,
  reason: "Nájdené pri čítaní HTML v značke link",
}
js.dependency = {
  from: index.id,
  at: 140,
  reason: "Nájdené pri čítaní HTML v značke script",
}

export const cesta = networkScenario({
  url,
  exchanges: [index, css, js],
  steps: [
    {
      id: "url",
      title: "Adresa",
      at: 0,
      changes: [{ label: "Adresa", before: "prázdna", after: url }],
      explain:
        "Z adresy prehliadač získa schému `https`, server `example.com` a cestu `/index.html`.",
    },
    {
      id: "get",
      title: "Požiadavka GET",
      at: 10,
      packets: [{ exchange: "html", part: "request" }],
      changes: [{ label: "Požiadavky", before: "0", after: "1 · čaká" }],
      explain:
        "Prvý riadok uvádza metódu, cestu a verziu HTTP. `Host` určuje názov servera a `Accept` uvádza prijateľný typ odpovede.",
    },
    {
      id: "html",
      title: "Odpoveď HTML",
      at: 120,
      packets: [{ exchange: "html", part: "response" }],
      changes: [
        {
          label: "/index.html",
          before: "čaká",
          after: `200 OK · ${bodyBytes(documentHtml)} B tela`,
        },
      ],
      explain:
        "Stavový riadok oznamuje úspech `200 OK` a `Content-Type` označuje HTML. Prázdny riadok oddeľuje hlavičky od tela.",
    },
    {
      id: "zdroje",
      title: "Odkazy na CSS a JS",
      at: 140,
      packets: [
        { exchange: "css", part: "request" },
        { exchange: "js", part: "request" },
      ],
      focus: [
        '  <link rel="stylesheet" href="styly.css">',
        '  <script src="app.js" defer></script>',
        "GET /styly.css HTTP/1.1",
        "GET /app.js HTTP/1.1",
      ],
      changes: [
        { label: "Požiadavky", before: "1", after: "3 · dve ďalšie čakajú" },
      ],
      predict: {
        question:
          "Kedy prehliadač v tejto ukážke zistí, že má načítať `styly.css`?",
        options: [
          "Už zo zadanej URL",
          "Keď pri čítaní HTML nájde značku `link`",
          "Až po vykreslení stránky",
        ],
        answer: 1,
      },
      explain:
        "Pri čítaní HTML prehliadač nájde odkazy na dva ďalšie súbory a začne ich načítavať. Klasický skript s `defer` môže sťahovať súbežne so spracovaním HTML a spustí ho až po jeho spracovaní.",
    },
    {
      id: "casovanie",
      title: "Časy prenosu",
      at: 260,
      view: "waterfall",
      packets: [
        { exchange: "js", part: "response" },
        { exchange: "css", part: "response" },
      ],
      changes: [
        { label: "/app.js", before: "čaká", after: "200 OK · koniec 235 ms" },
        {
          label: "/styly.css",
          before: "čaká",
          after: "200 OK · koniec 260 ms",
        },
      ],
      explain:
        "HTML sa načítava ako prvé, pretože obsahuje odkazy na ďalšie súbory. Čakanie a sťahovanie CSS a JS sa na spoločnej osi prekrývajú.",
    },
    {
      id: "stranka",
      title: "Vykreslenie stránky",
      at: 280,
      view: "page",
      focus: [
        "  <h1>Zoznam úloh</h1>",
        '  <button type="button" id="pridat">Pridať</button>',
      ],
      changes: [
        {
          label: "Stránka",
          before: "čaká na vykreslenie",
          after: "zobrazená s CSS",
        },
      ],
      explain:
        "Externý štýl v hlavičke tejto stránky blokuje jej prvé vykreslenie, kým sa CSS nenačíta a nespracuje. Skript s `defer` po spracovaní dokumentu pripojí obsluhu tlačidla.",
    },
  ],
})

export const kviz = [
  {
    question: "Ktorý súbor začne prehliadač v ukážke sťahovať ako prvý?",
    options: ["`styly.css`", "`index.html`", "`app.js`"],
    answer: 1,
    explain:
      "Cesta v zadanej URL smeruje na `index.html`. Odkazy na ďalšie súbory nájde prehliadač až v jeho hlavičke `head`.",
  },
  {
    question: "Ktorý údaj hovorí, že telo odpovede obsahuje HTML?",
    options: ["`Host`", "`Content-Type: text/html; charset=utf-8`", "`200 OK`"],
    answer: 1,
    explain:
      "`Content-Type` určuje typ obsahu. Stavový kód hovorí o výsledku požiadavky.",
  },
  {
    question: "Ktorá vrstva pridá po kliknutí na „Pridať“ položku do zoznamu?",
    options: ["HTML", "CSS", "JavaScript"],
    answer: 2,
    explain: "JavaScript pripojí obsluhu kliknutia a tá vloží nový prvok `li`.",
  },
  {
    question: "Kedy sa vykoná klasický externý skript s `defer`?",
    options: [
      "Po spracovaní HTML, pred `DOMContentLoaded`",
      "Hneď po nájdení značky",
      "Pred spracovaním HTML",
    ],
    answer: 0,
  },
]

export const tahak = `GET /index.html HTTP/1.1
Host: ${host}
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: ${bodyBytes(documentHtml)}

${documentHtml}`
