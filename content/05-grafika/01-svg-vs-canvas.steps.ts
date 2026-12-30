import { compareScenario } from "@/lib/scenario/compare"

const SVG = `<svg width="400" height="240">
  <title>Kruh v SVG</title>
  <circle cx="100" cy="120" r="60" />
</svg>

<script>
const circle =
  document.querySelector("circle");

circle.setAttribute("cx", 280);

const second = circle.cloneNode();
second.setAttribute("cx", 100);
circle.after(second);

const svg = circle.parentNode;
svg.style.transform = "scale(4)";
</script>`

const CANVAS = `<canvas width="400" height="240">
  Kruh na canvase
</canvas>

<script>
const canvas =
  document.querySelector("canvas");
const ctx = canvas.getContext("2d");

function draw(x) {
  ctx.beginPath();
  ctx.arc(x, 120, 60,
    0, 2 * Math.PI);
  ctx.fill();
}
draw(100);

ctx.clearRect(0, 0, 400, 240);
draw(280);

draw(100);

canvas.style.transform = "scale(4)";
canvas.style.imageRendering =
  "pixelated";
</script>`

export const porovnanie = compareScenario({
  svg: SVG,
  canvas: CANVAS,
  steps: [
    { id: "kruh", title: "Nakreslenie",
      svg: [1, 2, 3, 4], canvas: [1, 2, 3, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16],
      state: { x: 100, circles: 1, zoom: 1 },
      rows: ["SVG: pribudol prvok <circle>", "canvas: zafarbili sa pixely kruhu"],
      explain: {
        svg: "kruh opíšeš značkou `<circle>`: stred `cx`, `cy` a polomer `r`. Nakreslí ho prehliadač, JavaScript netreba.",
        canvas: "`<canvas>` je prázdna plocha. Kruh nakreslí až JavaScript: `arc` pripraví tvar, `fill` zafarbí pixely.",
        why: "SVG je zoznam tvarov, ktorý prehliadač drží v pamäti. Canvas je obrázok, po nakreslení v ňom kruh ako objekt nie je.",
        use: "SVG na ikony a diagramy, canvas na hry a úpravu obrázkov.",
      } },
    { id: "posun", title: "Posun",
      svg: [7, 8, 10], canvas: [18, 19],
      state: { x: 280, circles: 1, zoom: 1 },
      rows: ["SVG: <circle> cx 100 → 280", "canvas: plocha zmazaná, kruh nakreslený na x = 280"],
      explain: {
        svg: "zmeníš atribút `cx` a prehliadač kruh prekreslí sám.",
        canvas: "`clearRect` zmaže celú plochu a `draw(280)` nakreslí kruh na novom mieste.",
        why: "SVG vie, ktorý prvok je kruh. Canvas má iba pixely, preto nemá čo posunúť. Bez `clearRect` by ostali viditeľné oba kruhy.",
        use: "pár pohyblivých tvarov zvládne SVG ľahšie. Ak sa v každej snímke mení celá scéna, hodí sa canvas.",
      } },
    { id: "dom", title: "Druhý kruh",
      svg: [12, 13, 14], canvas: [21],
      state: { x: 280, circles: 2, zoom: 1 },
      rows: ["SVG: počet prvkov <circle> 1 → 2", "canvas: pribudli iba pixely, prvky žiadne"],
      explain: {
        svg: "`cloneNode` skopíruje prvok, `after` ho vloží do stránky. Oba kruhy môžeš ďalej meniť každý zvlášť.",
        canvas: "stačí znova zavolať `draw(100)`. Bez `clearRect` ostane na ploche aj prvý kruh.",
        why: "každý tvar v SVG je ďalší prvok v pamäti. Canvas má stále rovnaký počet pixelov.",
        use: "pri tisícoch tvarov býva canvas rýchlejší, over si to meraním nižšie.",
      } },
    { id: "zoom", title: "Zoom ×4",
      svg: [16, 17], canvas: [23, 24, 25],
      state: { x: 280, circles: 2, zoom: 4 },
      rows: ["SVG: mierka 1 → 4, okraj ostal hladký", "canvas: mierka 1 → 4, z pixela je štvorec 4 × 4"],
      explain: {
        svg: "vidíš stred plochy zväčšený štyrikrát. Prehliadač okraje kruhov vypočítal znova, preto sú hladké.",
        canvas: "zväčšil sa hotový obrázok 400 × 240. `pixelated` vypne vyhladenie, aby bolo vidno jednotlivé pixely.",
        why: "SVG pozná stred a polomer, canvas iba farby pixelov. Ostrý bude, až keď ho nakreslíš vo väčšom rozlíšení.",
        use: "logá a ikony, ktoré menia veľkosť, rob v SVG.",
      } },
  ],
})

export const kviz = [
  { question: "Ako posunieš kruh nakreslený na canvase?",
    options: ["Zmením jeho atribút `cx`", "Zmažem plátno a nakreslím ho na novom mieste", "Zmením jeho CSS"], answer: 1,
    explain: "Canvas po nakreslení nepozná tvary, iba pixely." },
  { question: "Kde sa dá pridať poslucháč priamo na jeden tvar?",
    options: ["V SVG", "Na canvase", "V oboch"], answer: 0,
    explain: "Tvar v SVG je prvok DOM. Na canvase treba zásah vypočítať." },
  { question: "Prečo je zväčšený canvas rozmazaný alebo kockatý?",
    options: ["Je to bitmapa s pevným počtom pixelov", "Canvas nepodporuje farby", "Chýba mu `viewBox`"], answer: 0,
    explain: "Väčšiu ostrosť dá väčšie `width` a `height` a nové nakreslenie." },
]

export const tahak = `<svg width="200" height="120">
  <title>Kruh</title>
  <circle cx="60" cy="60" r="30" />
</svg>

<canvas width="200" height="120"></canvas>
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
