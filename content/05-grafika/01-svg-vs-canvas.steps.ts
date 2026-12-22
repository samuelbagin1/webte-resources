import { compareScenario } from "@/lib/scenario/compare"

const CODE = `const circle =
  document.querySelector("circle");
const canvas =
  document.querySelector("canvas");
const ctx = canvas.getContext("2d");

function draw(x) {
  ctx.beginPath();
  ctx.arc(x, 60, 30,
    0, 2 * Math.PI);
  ctx.fill();
}
draw(60);

circle.setAttribute("cx", 140);
ctx.clearRect(0, 0, 200, 120);
draw(140);

circle.addEventListener("click",
  () => console.log("SVG: circle"));
canvas.addEventListener(
  "click", (e) => {
  const d = Math.hypot(
    e.offsetX - 140, e.offsetY - 60);
  if (d <= 30) {
    console.log("canvas: kruh");
  }
});

const second = circle.cloneNode();
second.setAttribute("cx", 50);
circle.after(second);
draw(50);

for (const el of [
  circle.parentNode, canvas]) {
  el.style.transformOrigin =
    "170px 60px";
  el.style.transform = "scale(4)";
}
canvas.style.imageRendering =
  "pixelated";`

const HTML = `<svg width="200" height="120">
  <title>Kruh v SVG</title>
  <circle cx="60" cy="60" r="30" />
</svg>
<canvas width="200" height="120">
  Kruh na canvase
</canvas>`

export const porovnanie = compareScenario({
  html: HTML,
  code: CODE,
  steps: [
    { id: "kruh", title: "Rovnaký kruh", lines: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13],
      state: { x: 60, circles: 1, zoom: 1, listeners: false },
      rows: ["SVG: kruh je uzol <circle> v HTML", "canvas: draw(60) nakreslil pixely kruhu"],
      explain: "Obe plochy vyzerajú rovnako. SVG si kruh pamätá ako prvok, canvas iba ako zafarbené pixely." },
    { id: "posun", title: "Posun", lines: [15, 16, 17],
      state: { x: 140, circles: 1, zoom: 1, listeners: false },
      rows: ["<circle> cx: 60 → 140", "canvas: celé plátno zmazané a kruh nakreslený znova"],
      predict: { question: "Stačí na canvase zavolať `draw(140)`, aby sa kruh posunul?", options: ["Áno", "Nie, ostal by aj starý kruh"], answer: 1 },
      explain: "V SVG stačí zmeniť atribút a prehliadač prekreslí sám. Na canvase sa nakreslený tvar nedá posunúť, iba zmazať a nakresliť znova." },
    { id: "klik", title: "Klik", lines: [19, 20, 21, 22, 23, 24, 25, 26, 27, 28],
      state: { x: 140, circles: 1, zoom: 1, listeners: true },
      rows: ["SVG: poslucháč na <circle>", "canvas: poslucháč na <canvas> a výpočet vzdialenosti od stredu"],
      explain: "Udalosť v SVG zasiahne priamo kruh. Canvas pozná iba polohu kliknutia, o zásahu rozhoduje tvoj výpočet." },
    { id: "dom", title: "Druhý kruh", lines: [30, 31, 32, 33],
      state: { x: 140, circles: 2, zoom: 1, listeners: true },
      rows: ["uzly <circle> v SVG: 1 → 2", "prvky <canvas>: 1 → 1, pribudli iba pixely"],
      explain: "V SVG má každý tvar vlastný uzol DOM. Canvas je stále jeden prvok bez potomkov, ktoré by tvary opisovali." },
    { id: "zoom", title: "Zoom ×4", lines: [35, 36, 37, 38, 39, 40, 41, 42],
      state: { x: 140, circles: 2, zoom: 4, listeners: true },
      rows: ["mierka oboch plôch: 1 → 4", "SVG: hrana prepočítaná z vektora", "canvas: 1 pixel bitmapy → blok 4 × 4"],
      explain: "SVG sa pri zväčšení vykreslí z geometrie znova. Canvas zväčšuje hotovú bitmapu 200 × 120; `pixelated` ukáže jej pixely bez vyhladenia." },
  ],
})

export const kviz = [
  { question: "Ako posunieš kruh nakreslený na canvase?",
    options: ["Zmením jeho atribút `cx`", "Zmažem plátno a nakreslím ho na novom mieste", "Zmením jeho CSS"], answer: 1,
    explain: "Canvas po nakreslení nepozná tvary, iba pixely." },
  { question: "Kde sa dá pridať poslucháč priamo na jeden tvar?",
    options: ["V SVG", "Na canvase", "V oboch"], answer: 0,
    explain: "Tvar v SVG je prvok DOM. Na canvase treba zásah vypočítať." },
  { question: "Čo nájde čítačka obrazovky v `<canvas>` bez ďalšej práce?",
    options: ["Všetky nakreslené tvary", "Nič o nakreslených tvaroch", "Iba nakreslený text"], answer: 1,
    explain: "Obsah plátna nie je v strome prístupnosti. Treba text medzi značkami alebo `role` a `aria-label`." },
  { question: "Prečo je zväčšený canvas rozmazaný alebo kockatý?",
    options: ["Je to bitmapa s pevným počtom pixelov", "Canvas nepodporuje farby", "Chýba mu `viewBox`"], answer: 0,
    explain: "Väčšiu ostrosť dá väčšie `width` a `height` a nové nakreslenie." },
]

export const tahak = `<svg width="200" height="120">
  <title>Kruh</title>
  <circle cx="60" cy="60" r="30" />
</svg>

<canvas width="200" height="120"
  role="img" aria-label="Kruh"></canvas>
<script>
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
// ostrý obraz na displeji s vyššou hustotou
const d = window.devicePixelRatio;
canvas.style.width = "200px";
canvas.style.height = "120px";
canvas.width = 200 * d;
canvas.height = 120 * d;
ctx.scale(d, d);
</script>`
