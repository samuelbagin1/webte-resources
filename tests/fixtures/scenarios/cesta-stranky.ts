/** Načítanie stránky cez HTTP, vyradené z lekcie 0.1 (ADR 0044). Drží `NetworkScene` a jeho scenár otestované. */

import { stranka } from "@/content/00-uvod/01-ako-funguje-web.steps"
import {
  bodyBytes,
  networkScenario,
  type NetworkExchange,
} from "@/lib/scenario/network"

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
