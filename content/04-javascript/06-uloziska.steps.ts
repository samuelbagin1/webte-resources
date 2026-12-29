import { siteRoot } from "@/lib/scenario/api-files"
import { storageScenario } from "@/lib/scenario/storage"

const paths = [siteRoot(), "/"]

const local = storageScenario({
  area: "local", paths,
  steps: [
    { id: "zapis", title: "Zápis",
      code: `const tema = "webte-demo:tema";
localStorage.setItem(tema, "tmava");`,
      explain: "`setItem` uloží hodnotu pod kľúčom. Ostane v prehliadači aj po jeho zatvorení, preto sa hodí na nastavenia, napríklad tému." },
    { id: "citanie", title: "Čítanie",
      code: `console.log(
  localStorage.getItem(tema));`,
      explain: "`getItem` vráti hodnotu podľa kľúča. Takto stránka po novom otvorení zistí, akú tému si mal." },
    { id: "bez-json", title: "Objekt bez JSON",
      code: `const nast = "webte-demo:nastavenia";
localStorage.setItem(
  nast, { pismo: 18 });
console.log(
  localStorage.getItem(nast));`,
      explain: "Úložisko vie uložiť iba text. Objekt sa zmení na `[object Object]` a číslo 18 sa stratí." },
    { id: "stringify", title: "JSON.stringify",
      code: `localStorage.setItem(
  nast, JSON.stringify({ pismo: 18 }));`,
      explain: "`JSON.stringify` spraví z objektu text so všetkými údajmi. Zápis s rovnakým kľúčom prepíše starú hodnotu." },
    { id: "parse", title: "JSON.parse",
      code: `const text =
  localStorage.getItem(nast);
console.log(JSON.parse(text).pismo);`,
      explain: "`JSON.parse` spraví z textu znova objekt, preto z neho prečítaš `pismo`." },
    { id: "zmazanie", title: "Zmazanie",
      code: `localStorage.removeItem(tema);
console.log(
  localStorage.getItem(tema));`,
      explain: "`removeItem` zmaže jeden kľúč, ostatné ostanú. Pre chýbajúci kľúč vráti `getItem` hodnotu `null`, nie chybu." },
  ],
})

const session = storageScenario({
  area: "session", paths,
  steps: [
    { id: "zapis", title: "Zápis",
      code: `const krok = "webte-demo:krok";
sessionStorage.setItem(krok, "2");`,
      explain: "Metódy sú rovnaké ako pri `localStorage`. Hodnota však patrí iba tomuto tabu: obnovenie stránky prežije, zatvorenie tabu nie." },
    { id: "citanie", title: "Čítanie",
      code: `console.log(
  sessionStorage.getItem(krok));`,
      explain: "Stránka zistí, pri ktorom kroku formulára si skončil. Hodnota je text `\"2\"`, nie číslo." },
    { id: "stringify", title: "Objekt cez JSON",
      code: `const form = "webte-demo:formular";
const udaje = { meno: "Anna" };
sessionStorage.setItem(
  form, JSON.stringify(udaje));`,
      explain: "Aj `sessionStorage` ukladá iba text, preto objekt najprv prevedieš cez `JSON.stringify`." },
    { id: "parse", title: "JSON.parse",
      code: `const text =
  sessionStorage.getItem(form);
console.log(JSON.parse(text).meno);`,
      explain: "`JSON.parse` vráti objekt. Rozpísaný formulár tak po obnovení stránky vieš znova vyplniť." },
    { id: "zmazanie", title: "Zmazanie",
      code: `sessionStorage.removeItem(form);
console.log(
  sessionStorage.getItem(form));`,
      explain: "Po odoslaní formulára údaje zmažeš. Kľúč `krok` ostane, kým nezatvoríš tab." },
  ],
})

const cookie = storageScenario({
  area: "cookies", paths,
  steps: [
    { id: "zapis", title: "Zápis",
      code: `document.cookie =
  "webte-demo:navstevy=3; max-age=10";`,
      expires: { name: "webte-demo:navstevy", seconds: 10 },
      explain: "Zápis pridá jednu cookie. `max-age=10` je životnosť v sekundách: počkaj a cookie po 10 sekundách sama zmizne." },
    { id: "citanie", title: "Čítanie",
      code: `const najdi = (nazov) =>
  document.cookie.split("; ")
    .find((c) => c.startsWith(nazov));
console.log(
  najdi("webte-demo:navstevy"));`,
      explain: "`document.cookie` vráti všetky cookies v jednom texte. Metódu ako `getItem` nemá, preto text rozdelíš a cookie nájdeš podľa názvu." },
    { id: "zmena", title: "Zmena",
      code: `document.cookie =
  "webte-demo:navstevy=4; max-age=10";`,
      expires: { name: "webte-demo:navstevy", seconds: 10 },
      explain: "Zápis s rovnakým názvom prepíše iba túto cookie, ostatné ostanú. Životnosť sa počíta odznova." },
    { id: "stringify", title: "Objekt cez JSON",
      code: `const json =
  JSON.stringify({ pismo: 18 });
document.cookie =
  "webte-demo:nastavenia=" +
  encodeURIComponent(json) +
  "; max-age=10";`,
      expires: { name: "webte-demo:nastavenia", seconds: 10 },
      explain: "Aj cookie je iba text. `encodeURIComponent` navyše zakóduje znaky ako `{` alebo `;`, lebo bodkočiarka v cookie oddeľuje jej časti." },
    { id: "parse", title: "JSON.parse",
      code: `const hodnota =
  najdi("webte-demo:nastavenia")
    .split("=")[1];
const text =
  decodeURIComponent(hodnota);
console.log(JSON.parse(text).pismo);`,
      explain: "Čítanie ide opačne: vezmeš časť za `=`, odkóduješ ju a `JSON.parse` z nej spraví objekt." },
    { id: "zmazanie", title: "Zmazanie",
      code: `document.cookie =
  "webte-demo:navstevy=; max-age=0";`,
      explain: "Metódu `removeItem` cookies nemajú. Zmažeš ju tak, že jej nastavíš nulovú životnosť." },
  ],
})

export const uloziska = [
  { id: "local", label: "localStorage", scenario: local },
  { id: "session", label: "sessionStorage", scenario: session },
  { id: "cookie", label: "Cookie", scenario: cookie },
]

export const kviz = [
  { question: "Čo vráti `localStorage.getItem` po uložení objektu bez `JSON.stringify`?", options: ["Objekt", "Reťazec `[object Object]`", "`null`"], answer: 1,
    explain: "Hodnota sa pri zápise prevedie na reťazec." },
  { question: "Čo prehliadač posiela na server automaticky?", options: ["Cookies", "`localStorage`", "`sessionStorage`"], answer: 0,
    explain: "Web Storage číta iba JavaScript na stránke." },
  { question: "Kde ostane hodnota po zatvorení tabu?", options: ["V `localStorage`", "V `sessionStorage`", "V oboch"], answer: 0,
    explain: "`sessionStorage` patrí jednému tabu a po jeho zatvorení zmizne." },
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
