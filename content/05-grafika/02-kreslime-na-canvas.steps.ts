import { canvasScenario } from "@/lib/scenario/canvas"

const HEAD = `const canvas =
  document.querySelector("canvas");
const ctx = canvas.getContext("2d");`

export const cesta = canvasScenario({
  code: `${HEAD}

ctx.beginPath();
ctx.moveTo(125, 100);
ctx.lineTo(150, 60);
ctx.lineTo(175, 100);
ctx.lineWidth = 6;
ctx.stroke();
ctx.fillStyle = "gold";
ctx.fill();

ctx.beginPath();
ctx.moveTo(210, 135);
ctx.arc(210, 135, 40,
  0, Math.PI, {{smer}});
ctx.closePath();
ctx.stroke();`,
  params: {
    smer: { type: "choice", label: "anticlockwise", value: "false", options: ["false", "true"] },
  },
  steps: [
    { id: "kontext", title: "getContext", lines: [1, 2, 3],
      explain: "`getContext(\"2d\")` vráti objekt, cez ktorý sa kreslí. Počiatok `0,0` je vľavo hore a `y` rastie smerom dole." },
    { id: "pero", title: "moveTo", lines: [5, 6],
      explain: "`beginPath` začne prázdnu cestu. `moveTo` v nej začne podcestu a presunie pero bez kreslenia." },
    { id: "usecky", title: "lineTo", lines: [7, 8],
      predict: { question: "Koľko čiar bude po dvoch volaniach `lineTo` na plátne?", options: ["Dve", "Žiadna"], answer: 1 },
      explain: "`lineTo` iba pridá úsečku do cesty. Pixely sa zmenia až po `stroke` alebo `fill`." },
    { id: "stroke", title: "stroke", lines: [9, 10],
      explain: "`stroke` obtiahne cestu so šírkou 6 px. Neuzavretú stranu neobtiahne a cestu nezmaže." },
    { id: "fill", title: "fill", lines: [11, 12],
      explain: "`fill` vyplní tú istú cestu a otvorenú podcestu pritom uzavrie. Výplň prekryje vnútornú polovicu obrysu." },
    { id: "nova", title: "beginPath", lines: [14, 15],
      explain: "`beginPath` zahodí starú cestu, nakreslené pixely ostávajú. Bez neho by ďalší `stroke` obtiahol aj trojuholník." },
    { id: "obluk", title: "arc", lines: [16, 17],
      explain: "`arc` najprv spojí pero úsečkou so začiatkom oblúka. Uhly sú v radiánoch od osi `x` a `false` znamená smer hodinových ručičiek." },
    { id: "uzavri", title: "closePath", lines: [18],
      explain: "`closePath` pridá úsečku na začiatok podcesty, teda do bodu z `moveTo`. Sám nič nenakreslí." },
    { id: "obrys", title: "stroke výseku", lines: [19],
      explain: "`stroke` obtiahne obe úsečky aj oblúk. Šírka 6 px platí ďalej, lebo štýl ostáva v kontexte." },
  ],
})

export const prechody = canvasScenario({
  code: `${HEAD}

const g =
  ctx.createLinearGradient(
    {{x0}}, {{y0}}, {{x1}}, {{y1}});
g.addColorStop(0, "gold");
g.addColorStop(1, "teal");
ctx.fillStyle = g;
ctx.fillRect(20, 20, 260, 70);

const r =
  ctx.createRadialGradient(
    {{ax}}, {{ay}}, {{ar}},
    {{bx}}, {{by}}, {{br}});
r.addColorStop(0, "white");
r.addColorStop(1, "crimson");
ctx.fillStyle = r;
ctx.fillRect(20, 105, 260, 80);`,
  params: {
    x0: { type: "number", label: "g: x0", value: 20, min: 0, max: 300 },
    y0: { type: "number", label: "g: y0", value: 55, min: 0, max: 200 },
    x1: { type: "number", label: "g: x1", value: 280, min: 0, max: 300 },
    y1: { type: "number", label: "g: y1", value: 55, min: 0, max: 200 },
    ax: { type: "number", label: "r: x0", value: 110, min: 0, max: 300 },
    ay: { type: "number", label: "r: y0", value: 135, min: 0, max: 200 },
    ar: { type: "number", label: "r: r0", value: 5, min: 0, max: 60 },
    bx: { type: "number", label: "r: x1", value: 150, min: 0, max: 300 },
    by: { type: "number", label: "r: y1", value: 145, min: 0, max: 200 },
    br: { type: "number", label: "r: r1", value: 90, min: 10, max: 160 },
  },
  handles: [
    { group: "linear", label: "Začiatok lineárneho prechodu", mark: "P0", x: "x0", y: "y0" },
    { group: "linear", label: "Koniec lineárneho prechodu", mark: "P1", x: "x1", y: "y1" },
    { group: "radial", label: "Stred prvej kružnice", mark: "S0", x: "ax", y: "ay" },
    { group: "radial", label: "Stred druhej kružnice", mark: "S1", x: "bx", y: "by" },
  ],
  steps: [
    { id: "linearny", title: "createLinearGradient", lines: [1, 2, 3, 5, 6, 7],
      explain: "Dva body určia os prechodu v súradniciach plátna. Samotné volanie nič nenakreslí." },
    { id: "zarazka-0", title: "Prvá zarážka", lines: [8],
      explain: "`addColorStop(0, …)` určí farbu v bode `P0`. Poloha je číslo od 0 do 1 pozdĺž osi." },
    { id: "zarazka-1", title: "Druhá zarážka", lines: [9],
      explain: "`addColorStop(1, …)` určí farbu v bode `P1`. Medzi zarážkami sa farba mení plynule." },
    { id: "styl", title: "fillStyle", lines: [10],
      explain: "Gradient sa priradí do `fillStyle` ako farba. Použije ho až ďalšie vyplnenie." },
    { id: "obdlznik", title: "fillRect", lines: [11],
      explain: "`fillRect` hneď vyplní obdĺžnik. Farby sa berú z osi prechodu, nie z rozmerov obdĺžnika." },
    { id: "radialny", title: "createRadialGradient", lines: [13, 14, 15, 16],
      explain: "Radiálny prechod určujú dve kružnice: stred a polomer začiatočnej a koncovej." },
    { id: "styl-radialny", title: "Zarážky a fillStyle", lines: [17, 18, 19],
      explain: "Poloha 0 patrí prvej kružnici a poloha 1 druhej. Priradenie do `fillStyle` nahradí lineárny prechod." },
    { id: "kruhovy", title: "fillRect", lines: [20],
      explain: "Obdĺžnik sa vyplní radiálnym prechodom. Body mimo druhej kružnice majú jej farbu." },
  ],
})

export const text = canvasScenario({
  code: `${HEAD}

ctx.font = "24px sans-serif";
ctx.fillText("Canvas", 150, 40);

ctx.textAlign = "{{align}}";
ctx.fillText("Stred", 150, 75);

ctx.textBaseline = "{{baseline}}";
ctx.fillText("Vrch", 150, 100);

ctx.save();
ctx.translate(150, 130);
ctx.rotate(Math.PI / 12);
ctx.scale(1.5, 1.5);
ctx.fillRect(0, 0, 60, 30);

ctx.restore();
ctx.fillRect(0, 0, 60, 30);`,
  params: {
    align: { type: "choice", label: "textAlign", value: "center", options: ["start", "center", "end"] },
    baseline: { type: "choice", label: "textBaseline", value: "top", options: ["alphabetic", "middle", "top", "bottom"] },
  },
  steps: [
    { id: "text", title: "fillText", lines: [1, 2, 3, 5, 6],
      explain: "`fillText` text hneď nakreslí. Pri predvolených hodnotách `start` a `alphabetic` je bod vľavo na účaria." },
    { id: "align", title: "textAlign", lines: [8, 9],
      explain: "`textAlign` určuje, ktorou časťou text sedí na súradnici `x`. Skôr nakreslený text sa neposunie." },
    { id: "baseline", title: "textBaseline", lines: [11, 12],
      explain: "`textBaseline` určuje, ktorá linka textu sedí na súradnici `y`." },
    { id: "translate", title: "translate", lines: [14, 15],
      explain: "`save` uloží stav a `translate` posunie počiatok sústavy. Nakreslené pixely sa nepohnú." },
    { id: "rotate", title: "rotate", lines: [16],
      explain: "`rotate` otočí celú sústavu okolo nového počiatku o `π/12` v smere hodinových ručičiek." },
    { id: "scale", title: "scale", lines: [17],
      explain: "`scale` zväčší jednotky sústavy 1,5-krát v oboch smeroch, preto sa rozostupy mriežky zväčšia." },
    { id: "obdlznik", title: "fillRect", lines: [18],
      explain: "Rovnaké čísla dajú posunutý, otočený a zväčšený obdĺžnik, lebo platia v novej sústave." },
    { id: "restore", title: "restore", lines: [20, 21],
      predict: { question: "Kde sa po `restore()` nakreslí rovnaký `fillRect`?", options: ["V rohu plátna `0,0`", "Na tom istom mieste ako predošlý"], answer: 0 },
      explain: "`restore` vráti transformáciu a štýly zo `save`. Aktuálnu cestu neukladá ani nevracia." },
  ],
})

export const ihrisko = canvasScenario({
  code: `${HEAD}

ctx.beginPath();
ctx.moveTo({{x}}, {{y}});
ctx.arc({{x}}, {{y}}, {{r}},
  0, {{koniec}} * Math.PI,
  {{smer}});
ctx.closePath();
ctx.lineWidth = {{sirka}};
ctx.fillStyle = "gold";
ctx.fill();
ctx.stroke();`,
  params: {
    x: { type: "number", label: "x", value: 150, min: 0, max: 300 },
    y: { type: "number", label: "y", value: 100, min: 0, max: 200 },
    r: { type: "number", label: "radius", value: 60, min: 5, max: 90 },
    koniec: { type: "number", label: "endAngle (× π)", value: 1.5, min: 0, max: 2, step: 0.25 },
    sirka: { type: "number", label: "lineWidth", value: 4, min: 1, max: 20 },
    smer: { type: "choice", label: "anticlockwise", value: "false", options: ["false", "true"] },
  },
  steps: [
    { id: "ihrisko", title: "Výsek", explain: "Výsek kružnice.", lines: [14] },
  ],
})

export const kviz = [
  { question: "Čo urobí `lineTo(150, 60)`?",
    options: ["Hneď nakreslí čiaru", "Pridá úsečku do aktuálnej cesty", "Iba presunie pero"], answer: 1,
    explain: "Pixely sa zmenia až pri `stroke` alebo `fill`." },
  { question: "V čom sa líši `fill()` od `stroke()` pri neuzavretej ceste?",
    options: ["`fill` ju pri vypĺňaní uzavrie, `stroke` poslednú stranu nenakreslí", "Obe ju uzavrú", "`fill` cestu zmaže"], answer: 0,
    explain: "Na uzavretý obrys zavolaj pred `stroke` metódu `closePath`." },
  { question: "Čo sa stane po `canvas.width = canvas.width`?",
    options: ["Nič, hodnota sa nezmenila", "Vymažú sa pixely a obnoví sa predvolený stav kontextu", "Vymažú sa iba pixely"], answer: 1,
    explain: "Nastavenie `width` alebo `height` vynuluje plátno aj štýly, transformáciu a cestu." },
  { question: "Čo ovplyvní `translate(50, 0)`?",
    options: ["Už nakreslené tvary", "Súradnice v ďalších volaniach", "Iba text"], answer: 1,
    explain: "Transformácia mení sústavu pre ďalšie volania, hotové pixely nie." },
]

export const tahak = `<canvas width="300" height="200"></canvas>
<script>
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

ctx.beginPath();          // nová cesta
ctx.moveTo(10, 10);       // pero bez kreslenia
ctx.lineTo(90, 10);       // úsečka do cesty
ctx.arc(90, 50, 40, 1.5 * Math.PI, 0);
ctx.closePath();          // späť na začiatok
ctx.fill();               // výplň
ctx.stroke();             // obrys

ctx.save();               // štýly a transformácia
ctx.translate(150, 100);
ctx.rotate(Math.PI / 4);
ctx.fillRect(0, 0, 40, 20);
ctx.restore();
</script>`
