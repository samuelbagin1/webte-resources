/** Scéna B: tá istá úloha ako v scéne A cez XHR, jQuery a Axios. Kroky všetkých zápisov si zodpovedajú. */

import { apiText, apiUrl } from "@/lib/scenario/api-files"
import { fetchVerify } from "@/lib/scenario/fetch-verify"
import { modelScenario } from "@/lib/scenario/model"
import { emptyFetch, type FetchState } from "@/lib/scenario/model-states"

const url = apiUrl("data.json")
const json = apiText("data.json")
const data = JSON.parse(json) as { polozky: { nazov: string }[] }
const names = data.polozky.map((p) => p.nazov)

/** Vykreslenie a volanie sú vo všetkých zápisoch rovnaké, líši sa iba `nacitajData`. */
const spolocne = `function zobraz(polozky) {
  const zoznam =
    document.createElement("ul");
  for (const polozka of polozky) {
    const li =
      document.createElement("li");
    li.textContent = polozka.nazov;
    zoznam.append(li);
  }
  document.body.append(zoznam);
}

nacitajData(
  "${url}");`

const dataRow = `objekt s poľom polozky (${names.length} prvky)`
const listRow = `document.body: pridaný <ul> s ${names.length} prvkami <li>`
const answered = { wire: "response", status: 200, statusText: "OK" } as const
const verify = fetchVerify({ status: 200, body: json })

/* XMLHttpRequest */

const xhrEmpty: FetchState = { ...emptyFetch(url), client: "xhr" }
const xhrSent: FetchState = { ...xhrEmpty, wire: "request", readyState: 1 }
const xhrDone: FetchState = { ...xhrSent, ...answered, readyState: 4, partial: json.replace(/\s+/g, " ").slice(0, 34) }
const xhrData: FetchState = { ...xhrDone, wire: "none", data }

const xhr = modelScenario<FetchState>({
  view: "fetch", empty: xhrEmpty, verify,
  code: `function nacitajData(url) {
  const xhr = new XMLHttpRequest();
  xhr.open("GET", url);
  xhr.onload = () => {
    if (xhr.status !== 200) {
      console.log(xhr.status);
      return;
    }
    const data =
      JSON.parse(xhr.responseText);
    zobraz(data.polozky);
  };
  xhr.onerror = () =>
    console.log("chyba siete");
  xhr.send();
}

${spolocne}`,
  steps: [
    { id: "volanie", title: "Odoslanie", lines: [2, 3, 4, 13, 15, 30, 31], state: xhrSent,
      rows: ["obsluha onload: nastavená", "požiadavka GET: odoslaná na server"],
      explain: "`open` nastaví metódu a adresu, `send` požiadavku odošle. XHR nevracia Promise, výsledok spracuje funkcia `onload`." },
    { id: "odpoved", title: "Príde odpoveď", lines: [4], state: xhrDone,
      rows: ["odpoveď servera: prijatá celá, stav 200", "xhr.readyState: 4", "onload: spustená"],
      explain: "Počas načítania sa `readyState` mení až po 4 (hotovo). Vtedy prehliadač zavolá `onload`. Telo je zatiaľ iba text." },
    { id: "data", title: "Spracovanie dát", lines: [5, 9, 10], state: xhrData,
      rows: ["podmienka xhr.status !== 200: false", `data: ${dataRow}`],
      explain: "Stav kontroluješ sám a text na objekt premeníš cez `JSON.parse`. jQuery aj Axios spravia oboje za teba." },
    { id: "zoznam", title: "Vykreslenie", lines: [11, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28], state: { ...xhrData, items: names },
      rows: [listRow],
      explain: "Výsledok je rovnaký ako pri `fetch`, jQuery aj Axiose. Líši sa iba načítanie." },
  ],
})

/* jQuery */

const ajaxEmpty: FetchState = { ...emptyFetch(url), client: "jquery" }
const ajaxSent: FetchState = { ...ajaxEmpty, wire: "request", promise: "pending" }
const ajaxData: FetchState = { ...ajaxSent, wire: "none", promise: "fulfilled", status: 200, statusText: "OK", data }

const ajax = modelScenario<FetchState>({
  view: "fetch", empty: ajaxEmpty, verify,
  code: `function nacitajData(url) {
  $.ajax({
    url: url,
    method: "GET",
    dataType: "json",
    success: (data) => {
      zobraz(data.polozky);
    },
    error: (xhr) => {
      console.log(xhr.status);
    },
  });
}

${spolocne}`,
  steps: [
    { id: "volanie", title: "Odoslanie", lines: [2, 3, 4, 5, 6, 9, 27, 28], state: ajaxSent,
      rows: ["obsluhy success a error: nastavené", "požiadavka GET: odoslaná na server"],
      explain: "`$.ajax` dostane jeden objekt s nastaveniami a požiadavku hneď odošle. `open` ani `send` nevoláš." },
    { id: "odpoved", title: "Príde odpoveď", lines: [2], state: { ...ajaxSent, ...answered },
      rows: ["odpoveď servera: prijatá celá, stav 200"],
      explain: "jQuery počká na celé telo. Pri stave 2xx zavolá `success`, pri inom (napríklad 404) `error`." },
    { id: "data", title: "Spracovanie dát", lines: [5, 6], state: ajaxData,
      rows: ["success: spustená", `data: ${dataRow}`],
      explain: "Vďaka `dataType: \"json\"` jQuery text premení na objekt a `success` ho dostane ako parameter `data`." },
    { id: "zoznam", title: "Vykreslenie", lines: [7, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25], state: { ...ajaxData, items: names },
      rows: [listRow],
      explain: "Funkcia `zobraz` aj výsledok sú rovnaké ako pri XHR. Líši sa iba načítanie." },
  ],
})

/* Axios */

const axiosEmpty: FetchState = { ...emptyFetch(url), client: "axios" }
const axiosSent: FetchState = { ...axiosEmpty, wire: "request", promise: "pending" }
const axiosData: FetchState = { ...axiosSent, wire: "none", promise: "fulfilled", status: 200, statusText: "OK", data }

const axios = modelScenario<FetchState>({
  view: "fetch", empty: axiosEmpty, verify,
  code: `async function nacitajData(url) {
  try {
    const res = await axios.get(url);
    zobraz(res.data.polozky);
  } catch (chyba) {
    console.log(chyba.message);
  }
}

${spolocne}`,
  steps: [
    { id: "volanie", title: "Odoslanie", lines: [1, 2, 3, 22, 23], state: axiosSent,
      rows: ["Promise z axios.get: pending", "požiadavka GET: odoslaná na server"],
      explain: "`axios.get` požiadavku pripraví aj odošle a hneď vráti Promise. `await` naň počká, funkciu `onload` nepotrebuješ." },
    { id: "odpoved", title: "Príde odpoveď", lines: [3], state: { ...axiosSent, ...answered },
      rows: ["odpoveď servera: prijatá celá, stav 200"],
      explain: "Axios počká na hlavičky aj celé telo. Stav 2xx Promise splní, iný (napríklad 404) ho zamietne a kód skočí do `catch`." },
    { id: "data", title: "Spracovanie dát", lines: [3], state: axiosData,
      rows: ["Promise z axios.get: pending → fulfilled", `res.data: ${dataRow}`],
      explain: "Axios skontroloval stav a JSON premenil na objekt sám. `JSON.parse` ani kontrolu stavu nepíšeš." },
    { id: "zoznam", title: "Vykreslenie", lines: [4, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], state: { ...axiosData, items: names },
      rows: [listRow],
      explain: "Funkcia `zobraz` aj výsledok sú rovnaké ako pri XHR. Líši sa iba načítanie." },
  ],
})

export const zapisy = [
  { id: "xhr", label: "XMLHttpRequest", scenario: xhr },
  { id: "ajax", label: "jQuery $.ajax", scenario: ajax },
  { id: "axios", label: "Axios", scenario: axios },
]
