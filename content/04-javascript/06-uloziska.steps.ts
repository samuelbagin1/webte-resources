import { apiUrl, siteRoot } from "@/lib/scenario/api-files"
import { modelScenario } from "@/lib/scenario/model"
import type { EchoState } from "@/lib/scenario/model-states"
import { storageScenario } from "@/lib/scenario/storage"

const root = siteRoot()

export const uloziska = storageScenario({
  own: {
    local: ["webte-demo:tema", "webte-demo:nastavenia"],
    session: ["webte-demo:krok"],
    cookies: ["webte-demo:navstevy", "webte-demo:velka"],
    paths: [root, "/"],
  },
  steps: [
    { id: "citanie", title: "Kľúč neexistuje",
      code: `const tema = "webte-demo:tema";
console.log(
  localStorage.getItem(tema));`,
      explain: "`getItem` pre chýbajúci kľúč vráti `null`, nevyhodí chybu." },
    { id: "zapis", title: "setItem",
      code: `localStorage.setItem(tema, "tmava");`,
      explain: "Zápis uloží dvojicu reťazcov. Ostane v tomto prehliadači aj po zatvorení stránky." },
    { id: "session", title: "sessionStorage",
      code: `sessionStorage.setItem(
  "webte-demo:krok", "3");`,
      explain: "Rovnaké metódy, iná životnosť: hodnota patrí iba tomuto tabu a po jeho zatvorení zmizne." },
    { id: "kluce", title: "key a length",
      code: `for (let i = 0;
  i < localStorage.length; i++) {
  const k = localStorage.key(i);
  if (k.startsWith("webte-demo:"))
    console.log(k);
}`,
      note: "úložisko sa nezmenilo, kód iba čítal",
      explain: "`length` a `key(i)` prechádzajú všetky kľúče pôvodu, aj tie, ktoré zapísal web. Preto filtruj podľa predpony." },
    { id: "objekt", title: "Objekt bez JSON",
      code: `const nast = "webte-demo:nastavenia";
localStorage.setItem(
  nast, { vel: 18 });
console.log(
  localStorage.getItem(nast));`,
      predict: { question: "Čo vypíše `getItem` po uložení objektu `{ vel: 18 }`?", options: ['`{"vel":18}`', "`[object Object]`", "Vznikne chyba"], answer: 1 },
      explain: "Web Storage ukladá iba reťazce. Objekt sa prevedie na text `[object Object]` a údaje sa stratia." },
    { id: "json", title: "JSON.stringify",
      code: `localStorage.setItem(
  nast, JSON.stringify({ vel: 18 }));
const text =
  localStorage.getItem(nast);
console.log(JSON.parse(text).vel);`,
      explain: "`JSON.stringify` uloží celý objekt ako text a `JSON.parse` ho po prečítaní obnoví." },
    { id: "remove", title: "removeItem",
      code: `localStorage.removeItem(tema);
console.log(
  localStorage.getItem(tema));`,
      explain: "`removeItem` zmaže jeden kľúč. `localStorage.clear()` by zmazal všetky kľúče pôvodu, aj tému a postup tohto webu." },
    { id: "cookie", title: "Cookie s max-age",
      code: `const cesta = "${root}";
document.cookie =
  "webte-demo:navstevy=3; max-age=10" +
  "; path=" + cesta + "; SameSite=Lax";
console.log(document.cookie.includes(
  "webte-demo:navstevy=3"));`,
      expires: { name: "webte-demo:navstevy", seconds: 10 },
      explain: "Zápis do `document.cookie` pridá jednu cookie. `max-age=10` určuje, že ju prehliadač po 10 sekundách odstráni." },
    { id: "velka", title: "Príliš veľká cookie",
      code: `const velka = "x".repeat(5000);
document.cookie =
  "webte-demo:velka=" + velka +
  "; path=" + cesta + "; SameSite=Lax";
console.log(document.cookie.includes(
  "webte-demo:velka"));`,
      expires: { name: "webte-demo:navstevy", seconds: 10 },
      attempt: { label: "Cookie webte-demo:velka", bytes: 5016, limit: 4096 },
      note: "cookies: bez nového záznamu, prehliadač ho zahodil",
      explain: "Názov a hodnota spolu smú mať najviac 4096 bajtov. Väčšiu cookie prehliadač ticho zahodí, chybu nevyhodí." },
  ],
})

const path = `${root}javascript/`
const sent = "webte-demo:id=7"
const stored: EchoState = { stored: true }

export const server = modelScenario<EchoState>({
  view: "echo",
  empty: { stored: false },
  code: `document.cookie =
  "webte-demo:id=7;" +
  " path=${path}";
localStorage.setItem(
  "webte-demo:kosik", "3");

fetch("${path}uloziska/");
fetch("${path}fetch/");
fetch("${apiUrl("data.json")}");
fetch("${path}uloziska/", {
  method: "POST",
  body: localStorage.getItem(
    "webte-demo:kosik"),
});`,
  steps: [
    { id: "ulozenie", title: "Dve uloženia", lines: [1, 2, 3, 4, 5], state: stored,
      rows: ["cookies: + webte-demo:id=7", "localStorage: + webte-demo:kosik"],
      explain: "Obe hodnoty sú zatiaľ iba v prehliadači." },
    { id: "prva", title: "Prvý request", lines: [7], state: { ...stored, request: { url: `${path}uloziska/`, cookie: sent } },
      predict: { question: "Ktoré z uložených hodnôt prehliadač pridá do požiadavky sám?", options: ["Cookie aj localStorage", "Iba cookie", "Žiadnu"], answer: 1 },
      rows: ["požiadavka: + hlavička Cookie", "localStorage: neodoslané"],
      explain: "Adresa zodpovedá `Path` cookie, preto ju prehliadač pridá do hlavičky `Cookie`." },
    { id: "dalsia", title: "Ďalší request", lines: [8], state: { ...stored, request: { url: `${path}fetch/`, cookie: sent } },
      rows: ["ďalšia požiadavka: Cookie sa posiela znova"],
      explain: "Cookie ide s každou zodpovedajúcou požiadavkou, aj na obrázky a štýly. Veľké cookies preto spomaľujú." },
    { id: "mimo", title: "Mimo Path", lines: [9], state: { ...stored, request: { url: apiUrl("data.json") } },
      rows: ["požiadavka mimo Path: bez hlavičky Cookie"],
      explain: "Cesta `/api/` nezačína cestou z `Path`, preto sa cookie neodošle." },
    { id: "telo", title: "Iba ručne", lines: [10, 11, 12, 13, 14], state: { ...stored, request: { url: `${path}uloziska/`, cookie: sent, body: "3" } },
      rows: ["telo požiadavky: + hodnota z localStorage", "do tela ju vložil kód, nie prehliadač"],
      explain: "Hodnota z `localStorage` sa dostane na server iba vtedy, keď ju kód sám vloží do požiadavky." },
  ],
})

/** Zápisy, ktoré robia tlačidlá ukážky dvoch tabov. */
export const taby = `const kluc = "webte-demo:vzhlad";
localStorage.setItem(kluc, "tmavy");

window.addEventListener("storage", (e) => {
  console.log(e.key, e.newValue);
});

window.open(location.href, "_blank");
window.open(location.href,
  "_blank", "noopener");`

export const kviz = [
  { question: "Čo vráti `localStorage.getItem` po uložení objektu bez `JSON.stringify`?", options: ["Objekt", "Reťazec `[object Object]`", "`null`"], answer: 1,
    explain: "Hodnota sa pri zápise prevedie na reťazec." },
  { question: "Čo prehliadač posiela na server automaticky?", options: ["Cookies", "`localStorage`", "`sessionStorage`"], answer: 0,
    explain: "Web Storage číta iba JavaScript na stránke." },
  { question: "Ktorý tab dostane udalosť `storage` po zápise do `localStorage`?", options: ["Ten, ktorý zapisoval", "Ostatné taby rovnakého pôvodu"], answer: 1,
    explain: "Zapisujúci tab udalosť nedostane." },
  { question: "Čo znamená atribút `HttpOnly`?", options: ["Cookie ide iba cez HTTP, nie HTTPS", "JavaScript cookie neprečíta ani nenastaví"], answer: 1,
    explain: "`HttpOnly` nastavuje server hlavičkou `Set-Cookie`." },
]

export const tahak = `localStorage.setItem("k", "v");
localStorage.getItem("k");   // "v" | null
localStorage.removeItem("k");
localStorage.clear();        // všetko

sessionStorage.setItem("k", "v"); // tab

try {
  localStorage.setItem("k", text);
} catch (chyba) {
  // zakázané alebo plné úložisko
}

document.cookie =
  "k=v; max-age=3600; path=/; SameSite=Lax";`
