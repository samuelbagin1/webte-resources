import { apiText, apiUrl } from "@/lib/scenario/api-files"
import { fetchVerify } from "@/lib/scenario/fetch-verify"
import { modelScenario, type ModelStepInput } from "@/lib/scenario/model"
import { emptyFetch, type FetchState } from "@/lib/scenario/model-states"

export const json = apiText("data.json")
export const xml = apiText("data.xml")

const url = apiUrl("data.json")
const data = JSON.parse(json) as { polozky: { nazov: string }[] }
/** Začiatok tela na jednom riadku, aby bolo vidno, že JSON ešte nie je celý. */
const partial = json.replace(/\s+/g, " ").slice(0, 34)
const names = data.polozky.map((p) => p.nazov)

const code = `async function nacitajData(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw Error(res.status);
    }
    const data = await res.json();
    zobraz(data.polozky);
  } catch (chyba) {
    console.log(String(chyba));
  }
}

function zobraz(polozky) {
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

const start = emptyFetch(url)
const sent: FetchState = { ...start, wire: "request", promise: "pending" }

const request: ModelStepInput<FetchState> = {
  id: "poziadavka",
  title: "Volanie fetch",
  lines: [1, 2, 3, 26, 27],
  state: sent,
  rows: ["Promise z fetch: pending", "požiadavka GET: odoslaná na server"],
  explain: "`fetch` hneď vráti Promise a `await` pozastaví iba `nacitajData`. Stránka ďalej reaguje na kliknutia.",
}

/* 200 OK */

const headers: FetchState = { ...sent, wire: "headers", promise: "fulfilled", status: 200, statusText: "OK", body: "unread" }
const reading: FetchState = { ...headers, wire: "body", body: "reading", partial }
const parsed: FetchState = { ...headers, wire: "none", body: "read", data }

export const uspech = modelScenario<FetchState>({
  view: "fetch",
  code,
  empty: start,
  verify: fetchVerify({ status: 200, body: json }),
  steps: [
    request,
    {
      id: "hlavicky",
      title: "Prídu hlavičky",
      lines: [3],
      state: headers,
      rows: ["Promise z fetch: pending → fulfilled", "res: objekt Response", "res.status: 200", "res.ok: true"],
      explain: "Prvý `await` končí po prijatí hlavičiek. Telo s dátami môže byť ešte na ceste.",
    },
    {
      id: "kontrola",
      title: "Kontrola res.ok",
      lines: [4],
      state: { ...headers, wire: "none" },
      rows: ["podmienka !res.ok: false, throw sa preskočí"],
      explain: "`res.ok` je `true` pre stavy 200 až 299. Kód preto pokračuje na telo odpovede.",
    },
    {
      id: "telo",
      title: "res.json()",
      lines: [7],
      state: reading,
      rows: ["Promise z res.json(): pending", "telo odpovede: sťahuje sa"],
      explain: "`json()` musí počkať na celé telo, preto vracia ďalší Promise a kód má druhý `await`.",
    },
    {
      id: "data",
      title: "Objekt z JSON",
      lines: [7],
      state: parsed,
      rows: ["telo odpovede: prijaté celé", "Promise z res.json(): pending → fulfilled", `data: objekt s poľom polozky (${names.length} prvky)`],
      explain: "Po prijatí celého tela sa text JSON sparsuje a `data` je obyčajný objekt.",
    },
    {
      id: "zoznam",
      title: "Vykreslenie",
      lines: [8, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
      state: { ...parsed, items: names },
      rows: [`document.body: pridaný <ul> s ${names.length} prvkami <li>`],
      explain: "Stránku mení až tvoj kód: `fetch` dáta iba doručí, `zobraz` z nich vytvorí prvky.",
    },
  ],
})

/* 404 */

const missing: FetchState = { ...sent, wire: "headers", promise: "fulfilled", status: 404, statusText: "Not Found", body: "unread" }
const thrown: FetchState = { ...missing, wire: "none", error: "Error: 404" }

export const chyba404 = modelScenario<FetchState>({
  view: "fetch",
  code,
  empty: start,
  verify: fetchVerify({ status: 404, body: "" }),
  steps: [
    request,
    {
      id: "hlavicky",
      title: "Príde 404",
      lines: [3],
      state: missing,
      rows: ["Promise z fetch: pending → fulfilled", "res: objekt Response", "res.status: 404", "res.ok: false"],
      explain: "Aj `404` je doručená odpoveď, preto sa Promise splní. `fetch` ho zamietne iba vtedy, keď odpoveď nedostane.",
    },
    {
      id: "kontrola",
      title: "Kontrola res.ok",
      lines: [4, 5],
      state: thrown,
      rows: ["podmienka !res.ok: true, vyhodí sa Error: 404", "res.json(): nezavolá sa"],
      explain: "Bez tejto kontroly by kód čítal chybovú stránku ako dáta.",
    },
    {
      id: "catch",
      title: "Blok catch",
      lines: [9, 10],
      state: thrown,
      rows: ["chyba: Error: 404", "zoznam v stránke: nevznikol"],
      log: [{ line: 10, text: "Error: 404" }],
      explain: "Vlastná chyba aj chyba siete skončia v tom istom `catch`.",
    },
  ],
})

/* bez internetu */

const failed: FetchState = { ...sent, wire: "none", promise: "rejected", error: "TypeError: Failed to fetch" }

export const offline = modelScenario<FetchState>({
  view: "fetch",
  code,
  empty: start,
  verify: fetchVerify(null),
  steps: [
    request,
    {
      id: "zlyhanie",
      title: "Spojenie zlyhá",
      lines: [3],
      state: failed,
      rows: ["Promise z fetch: pending → rejected", "vyhodená chyba: TypeError", "res: nevznikne"],
      explain: "Bez spojenia neprídu hlavičky. `fetch` Promise zamietne a `await` vyhodí `TypeError`.",
    },
    {
      id: "catch",
      title: "Blok catch",
      lines: [9],
      state: failed,
      rows: ["riadky 4 až 8: preskočené", "chyba: TypeError"],
      explain: "Kontrola `res.ok` sa nevykoná, lebo `res` neexistuje.",
    },
    {
      id: "vypis",
      title: "Výpis chyby",
      lines: [10],
      state: failed,
      rows: ["zoznam v stránke: nevznikol"],
      log: [{ line: 10, text: "TypeError: Failed to fetch" }],
      explain: "Text chyby závisí od prehliadača, typ je vždy `TypeError`.",
    },
  ],
})

export const cesty = [
  { id: "ok", label: "Úspech 200", scenario: uspech },
  { id: "404", label: "Server vráti 404", scenario: chyba404 },
  { id: "offline", label: "Bez internetu", scenario: offline },
]

export const kviz = [
  { question: "Server odpovie `404`. Čo sa stane s Promise z `fetch`?", options: ["Zamietne sa", "Splní sa objektom `Response` s `ok === false`"], answer: 1,
    explain: "`fetch` Promise zamietne iba vtedy, keď odpoveď nedostane. Stav treba skontrolovať." },
  { question: "Prečo sú pri načítaní JSON dva `await`?", options: ["Najprv prídu hlavičky, potom sa číta telo", "Prvý pošle požiadavku, druhý ju pošle znova"], answer: 0,
    explain: "`fetch` sa splní po hlavičkách, `res.json()` po celom tele." },
  { question: "Čo urobí `res.json()`, ak telo nie je platný JSON?", options: ["Vráti `null`", "Zamietne sa s chybou `SyntaxError`", "Vráti text"], answer: 1,
    explain: "Chyba parsovania zamietne Promise z `json()`." },
  { question: "Ktorá knižnica zamietne Promise pri stave `404` bez ďalšieho nastavenia?", options: ["Axios", "`fetch`"], answer: 0,
    explain: "Axios predvolene zamietne stavy mimo 2xx cez `validateStatus`." },
]

export const tahak = `try {
  const res = await fetch(url);
  if (!res.ok) throw Error(res.status);
  const data = await res.json();
} catch (chyba) {
  // TypeError: bez odpovede
  // SyntaxError: telo nie je JSON
}

JSON.parse(text);   // text → hodnota
JSON.stringify(x);  // hodnota → text`
