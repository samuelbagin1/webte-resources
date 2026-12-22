/** Scéna B (blokovanie) a scéna C (XHR, jQuery, fetch, Axios). */

import { apiUrl } from "@/lib/scenario/api-files"
import { modelScenario } from "@/lib/scenario/model"
import type { BlockingState } from "@/lib/scenario/model-states"
import type { ChainLink, ChainState, LinkStatus } from "@/lib/scenario/trace-chain"

const url = apiUrl("data.json")

export const blokovanie = modelScenario<BlockingState>({
  view: "blocking",
  empty: { side: "sync", now: 0 },
  code: `const url =
  "${url}";

// synchrónne (zastarané)
const xhr = new XMLHttpRequest();
xhr.open("GET", url, false);
xhr.send();
console.log(xhr.status);

// asynchrónne
fetch(url).then((res) =>
  console.log(res.status));
console.log("ďalší riadok");`,
  steps: [
    { id: "send", title: "send() čaká", lines: [5, 6, 7], state: { side: "sync", now: 0 },
      rows: ["xhr.send() sa nevráti, kým nepríde odpoveď", "hlavné vlákno: obsadené"],
      explain: "Tretí argument `false` robí požiadavku synchrónnou. Kód stojí na riadku s `send()`." },
    { id: "klik-caka", title: "Klik počas čakania", lines: [7], state: { side: "sync", now: 200 },
      rows: ["klik: zaradený, obsluha sa nespustila", "vykreslenie: stojí"],
      explain: "Kliknutie aj prekreslenie potrebujú hlavné vlákno, preto stránka vyzerá zamrznutá." },
    { id: "odpoved", title: "Odpoveď", lines: [8], state: { side: "sync", now: 600 },
      rows: ["klik: obslúžený až po 400 ms čakania"], log: [{ line: 8, text: "200" }],
      explain: "Kód pokračuje až teraz. Synchrónny `XMLHttpRequest` na hlavnom vlákne je zastaraný a nepoužíva sa." },
    { id: "fetch", title: "fetch nečaká", lines: [11, 12, 13], state: { side: "async", now: 0 },
      rows: ["fetch() vrátil Promise, kód pokračuje", "hlavné vlákno: voľné"], log: [{ line: 13, text: "ďalší riadok" }],
      explain: "Sieť pracuje mimo hlavného vlákna. Callback `then` sa spustí až po odpovedi." },
    { id: "klik-hned", title: "Klik počas čakania", lines: [11], state: { side: "async", now: 200 },
      rows: ["klik: obslúžený hneď"],
      predict: { question: "Požiadavka ešte beží. Kedy sa spustí obsluha kliknutia?", options: ["Hneď", "Až po odpovedi"], answer: 0 },
      explain: "Hlavné vlákno nemá čo robiť, preto obsluhu kliknutia spustí okamžite." },
    { id: "then", title: "Callback po odpovedi", lines: [12], state: { side: "async", now: 700 },
      rows: ["callback then beží po 600 ms"], log: [{ line: 12, text: "200" }],
      explain: "Čakanie trvá rovnako dlho ako pri synchrónnom zápise, ale stránku neblokuje." },
  ],
})

/* C · štyri zápisy */

type Spec = [id: string, label: string]
const chain = (specs: Spec[], states: Partial<Record<string, [LinkStatus, Partial<ChainLink>?]>>): ChainState => ({
  links: specs.map(([id, label]) => ({ id, label, status: states[id]?.[0] ?? "waiting", ...states[id]?.[1] })),
})

const READY: Spec[] = [["0", "0 UNSENT"], ["1", "1 OPENED"], ["2", "2 HEADERS_RECEIVED"], ["3", "3 LOADING"], ["4", "4 DONE"]]
const ready = (upTo: number): ChainState =>
  chain(READY, Object.fromEntries(READY.slice(0, upTo + 1).map(([id]) => [id, ["done"]])))

const xhr = modelScenario<ChainState>({
  view: "chain",
  empty: chain(READY, {}),
  code: `const xhr = new XMLHttpRequest();
xhr.onreadystatechange = () => {
  console.log(xhr.readyState);
  if (xhr.readyState !== 4) return;
  if (xhr.status !== 200) return;
  const data =
    JSON.parse(xhr.responseText);
  console.log(data.polozky.length);
};
xhr.open("GET",
  "${url}");
xhr.send();`,
  steps: [
    { id: "objekt", title: "Nový objekt", lines: [1, 2], state: ready(0), rows: ["readyState: 0", "obsluha onreadystatechange je nastavená"],
      explain: "Obsluhu nastavíš pred `open`, aby zachytila všetky zmeny stavu." },
    { id: "open", title: "open", lines: [10, 11, 3], state: ready(1), rows: ["readyState: 0 → 1", "požiadavka ešte neodišla"], log: [{ line: 3, text: "1" }],
      explain: "`open` nastaví metódu a adresu." },
    { id: "send", title: "send a hlavičky", lines: [12, 3], state: ready(2), rows: ["readyState: 1 → 2", "xhr.status je známy"], log: [{ line: 3, text: "2" }],
      explain: "`send` odošle požiadavku. Stav 2 znamená, že prišli hlavičky." },
    { id: "loading", title: "Telo", lines: [3, 4], state: ready(3), rows: ["readyState: 2 → 3", "podmienka !== 4 funkciu ukončí"], log: [{ line: 3, text: "3" }],
      explain: "Pri väčšom tele sa stav 3 ohlási viackrát." },
    { id: "done", title: "Hotovo", lines: [3, 5, 6, 7, 8], state: ready(4), rows: ["readyState: 3 → 4", "responseText → JSON.parse → objekt"], log: [{ line: 3, text: "4" }, { line: 8, text: "3" }],
      explain: "Výsledok aj kontrolu stavu píšeš ručne do jednej obsluhy." },
  ],
})

const JQ: Spec[] = [["before", "beforeSend"], ["success", "success"], ["error", "error"], ["complete", "complete"]]

const jquery = modelScenario<ChainState>({
  view: "chain",
  empty: chain(JQ, {}),
  code: `$.ajax({
  url: "${url}",
  dataType: "json",
  beforeSend: () =>
    console.log("štart"),
  success: (data) =>
    console.log(data.polozky.length),
  error: (jqXHR) =>
    console.log(jqXHR.status),
  complete: () =>
    console.log("koniec"),
});`,
  steps: [
    { id: "volanie", title: "Objekt nastavení", lines: [1, 2, 3], state: chain(JQ, {}), rows: ["$.ajax dostal jeden objekt nastavení", "dataType json: telo sparsuje jQuery"],
      explain: "Adresa, formát aj callbacky sú vlastnosti jedného objektu." },
    { id: "before", title: "beforeSend", lines: [4, 5], state: chain(JQ, { before: ["done"] }), rows: ["beforeSend: spustený pred odoslaním"], log: [{ line: 5, text: "štart" }],
      explain: "`beforeSend` môže požiadavku upraviť alebo ju zrušiť návratom `false`." },
    { id: "success", title: "success", lines: [6, 7], state: chain(JQ, { before: ["done"], success: ["done", { input: "objekt z JSON" }], error: ["skipped"] }), rows: ["success: dostal sparsované dáta", "error: preskočený"], log: [{ line: 7, text: "3" }],
      explain: "Pri úspešnej odpovedi sa zavolá `success`, nie `error`." },
    { id: "complete", title: "complete", lines: [10, 11], state: chain(JQ, { before: ["done"], success: ["done", { input: "objekt z JSON" }], error: ["skipped"], complete: ["done"] }), rows: ["complete: spustený po success aj po error"], log: [{ line: 11, text: "koniec" }],
      explain: "`complete` sa hodí napríklad na skrytie indikátora načítavania." },
    { id: "error", title: "Pri 404", lines: [8, 9], state: chain(JQ, { before: ["done"], success: ["skipped"], error: ["failed", { input: "jqXHR, stav 404" }], complete: ["done"] }), rows: ["iný beh, server vráti 404:", "success: preskočený, error: spustený"],
      newRun: true, log: [{ line: 5, text: "štart" }, { line: 9, text: "404" }, { line: 11, text: "koniec" }],
      explain: "jQuery pri stave mimo 2xx a `304` volá `error` sám." },
  ],
})

const FE: Spec[] = [["fetch", "fetch(url)"], ["ok", "then: kontrola res.ok"], ["json", "res.json()"], ["data", "then: data"], ["catch", "catch"], ["finally", "finally"]]
const feOk: Partial<Record<string, [LinkStatus, Partial<ChainLink>?]>> = { fetch: ["done", { output: "Response" }] }

const fetchStyle = modelScenario<ChainState>({
  view: "chain",
  empty: chain(FE, {}),
  code: `fetch("${url}")
  .then((res) => {
    if (!res.ok)
      throw Error(res.status);
    return res.json();
  })
  .then((data) =>
    console.log(data.polozky.length))
  .catch((chyba) =>
    console.log(chyba.message))
  .finally(() =>
    console.log("koniec"));`,
  steps: [
    { id: "fetch", title: "fetch", lines: [1], state: chain(FE, feOk), rows: ["fetch(url) → Response"],
      explain: "Výsledok je Promise, callbacky sa pripájajú cez `then`." },
    { id: "ok", title: "Kontrola", lines: [2, 3, 4, 5], state: chain(FE, { ...feOk, ok: ["done", { input: "Response" }] }), rows: ["res.ok = true: chyba sa nevyhodí", "vrátil sa Promise z res.json()"],
      explain: "Kontrolu stavu píšeš sám." },
    { id: "data", title: "Dáta", lines: [7, 8], state: chain(FE, { ...feOk, ok: ["done", { input: "Response" }], json: ["done", { output: "objekt" }], data: ["done", { input: "objekt" }], catch: ["skipped"] }), rows: ["then: dostal objekt z JSON", "catch: preskočený"], log: [{ line: 8, text: "3" }],
      explain: "Ďalší `then` počká na Promise, ktorý vrátil predošlý." },
    { id: "finally", title: "finally", lines: [11, 12], state: chain(FE, { ...feOk, ok: ["done", { input: "Response" }], json: ["done", { output: "objekt" }], data: ["done", { input: "objekt" }], catch: ["skipped"], finally: ["done"] }), rows: ["finally: spustený po úspechu aj po chybe"], log: [{ line: 12, text: "koniec" }],
      explain: "`finally` nahrádza `complete` z jQuery." },
  ],
})

const AX: Spec[] = [["req", "request interceptor"], ["adapter", "adapter (XHR alebo fetch)"], ["res", "response interceptor"], ["then", "then"], ["catch", "catch"]]
const axOk: Partial<Record<string, [LinkStatus, Partial<ChainLink>?]>> = {
  req: ["done", { output: "config + X-Lekcia" }],
  adapter: ["done", { output: "odpoveď 200" }],
}

const axios = modelScenario<ChainState>({
  view: "chain",
  empty: chain(AX, {}),
  code: `const api = axios.create();
api.interceptors.request.use((cfg) => {
  cfg.headers["X-Lekcia"] = "fetch";
  return cfg;
});
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.log(err.response?.status);
    return Promise.reject(err);
  });
api.get("${url}")
  .then((res) => console.log(
    res.data.polozky.length))
  .catch((err) =>
    console.log(err.message));`,
  steps: [
    { id: "registracia", title: "Interceptory", lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], state: chain(AX, {}), rows: ["zaregistrovaný request interceptor", "zaregistrovaný response interceptor"],
      explain: "Interceptor je funkcia, cez ktorú prejde každá požiadavka alebo odpoveď tejto inštancie." },
    { id: "request", title: "Pred odoslaním", lines: [12, 2, 3, 4], state: chain(AX, { req: axOk.req }), rows: ["config: + hlavička X-Lekcia"],
      explain: "`api.get` najprv odovzdá nastavenia interceptoru. Ten ich upraví a vráti." },
    { id: "odpoved", title: "Odpoveď 200", lines: [6, 7], state: chain(AX, { ...axOk, res: ["done", { input: "odpoveď 200" }] }), rows: ["adapter poslal požiadavku", "stav 2xx: beží prvá funkcia interceptora"],
      explain: "Samotný prenos robí adapter, v prehliadači predvolene `XMLHttpRequest`." },
    { id: "then", title: "res.data", lines: [13, 14], state: chain(AX, { ...axOk, res: ["done", { input: "odpoveď 200" }], then: ["done", { input: "res.data je objekt" }], catch: ["skipped"] }), rows: ["res.data: JSON už sparsovaný", "catch: preskočený"], log: [{ line: 14, text: "3" }],
      explain: "Axios telo sparsuje sám, `res.json()` nevoláš." },
    { id: "chyba", title: "Pri 404", lines: [8, 9, 10, 15, 16], state: chain(AX, { req: axOk.req, adapter: ["done", { output: "odpoveď 404" }], res: ["failed", { input: "odpoveď 404", output: "err" }], then: ["skipped"], catch: ["done", { input: "err" }] }), rows: ["iný beh, server vráti 404:", "Promise sa zamietne: then preskočený, catch beží"],
      newRun: true, log: [{ line: 9, text: "404" }, { line: 16, text: "Request failed with status code 404" }],
      predict: { question: "Server vráti `404`. Spustí sa `then` za `api.get`?", options: ["Áno", "Nie, spustí sa `catch`"], answer: 1 },
      explain: "`validateStatus` predvolene uzná iba stavy 2xx, preto `404` Promise zamietne." },
  ],
})

export const zapisy = [
  { id: "xhr", label: "XMLHttpRequest", scenario: xhr },
  { id: "jquery", label: "jQuery $.ajax", scenario: jquery },
  { id: "fetch", label: "fetch", scenario: fetchStyle },
  { id: "axios", label: "Axios", scenario: axios },
]
