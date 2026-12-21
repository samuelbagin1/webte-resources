import { cssScenario } from "@/lib/scenario/css"
import { cssPlayground } from "@/lib/scenario/playground"

const base = `@layer base {
  :root, :root *, :root *::before, :root *::after { box-sizing: content-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 16px/24px system-ui, sans-serif; }
}`

const cards = `<div class="karta prva">Prvá karta</div>
<div class="karta druha">Druhá karta</div>`

const boxWatch = (props: string[]) => ({ selector: ".karta", props })

/** Scéna A: vrstvy boxu krok po kroku. */
export const vrstvy = cssScenario({
  html: cards,
  base,
  overlay: "box",
  numbers: [
    { selector: ".karta", prop: "width", min: 80, max: 300 },
    { selector: ".karta", prop: "padding", min: 0, max: 40 },
    { selector: ".karta", prop: "border", min: 0, max: 20 },
    { selector: ".prva", prop: "margin", min: 0, max: 40 },
    { selector: ".druha", prop: "margin", min: 0, max: 40 },
  ],
  steps: [
    {
      id: "obsah",
      title: "Šírka obsahu",
      css: `.karta { width: 200px; }`,
      tw: { ".karta": "w-[200px]" },
      watch: boxWatch(["width"]),
      explain:
        "`width` nastaví šírku obsahu na 200 px. Karta nemá padding ani okraj, preto je aj celá 200 px široká.",
    },
    {
      id: "padding",
      title: "Padding",
      css: `.karta { padding: 20px; }`,
      tw: { ".karta": "p-5" },
      watch: boxWatch(["width", "padding"]),
      math: "20 + 200 + 20 = 240 px",
      explain:
        "`padding` pridá priestor okolo obsahu z každej strany. Celá karta sa rozšíri z 200 na 240 px, `width` ostáva 200 px.",
    },
    {
      id: "okraj",
      title: "Okraj",
      css: `.karta { border: 5px solid #1d4ed8; }`,
      tw: { ".karta": "border-[5px] border-solid border-[#1d4ed8]" },
      watch: boxWatch(["width", "border-width"]),
      math: "5 + 20 + 200 + 20 + 5 = 250 px",
      explain:
        "`border` sa pripočíta zvonka k paddingu. Celá karta má 250 px.",
    },
    {
      id: "margin",
      title: "Margin",
      css: `.prva { margin: 16px; }`,
      tw: { ".prva": "m-4" },
      watch: boxWatch(["width", "margin"]),
      math: "od ľavého okraja náhľadu: 8 → 8 + 16 = 24 px",
      explain:
        "`margin` je priestor mimo prvku. Šírka karty sa nezmení, karta sa iba odsunie od okolia.",
    },
    {
      id: "pozadie",
      title: "Pozadie",
      css: `.karta { background-color: #bfdbfe; }`,
      tw: { ".karta": "bg-[#bfdbfe]" },
      watch: boxWatch(["background-color"]),
      explain:
        "Pozadie vyplní obsah, padding a siaha pod okraj. Margin je priehľadný.",
    },
    {
      id: "kolaps",
      title: "Kolaps marginov",
      css: `.druha { margin: 16px; }`,
      tw: { ".druha": "m-4" },
      watch: boxWatch(["margin"]),
      predict: {
        question:
          "Prvá karta má `margin` 16px, druhá ho teraz dostane tiež. Aká bude medzera medzi nimi?",
        options: ["16 px", "32 px", "0 px"],
        answer: 0,
      },
      math: "max(16, 16) = 16 px, nie 16 + 16",
      explain:
        "Zvislé marginy susedných blokov sa zlúčia do väčšieho z nich. Medzera ostane 16 px.",
    },
    {
      id: "border-box",
      title: "border-box",
      css: `.karta { box-sizing: border-box; }`,
      tw: { ".karta": "box-border" },
      watch: boxWatch(["width", "box-sizing"]),
      math: "200 − 2 × 5 − 2 × 20 = 150 px na obsah",
      explain:
        "Pri `border-box` patria padding aj okraj do `width`. Celá karta sa zúži z 250 na 200 px a obsahu ostane 150 px.",
    },
  ],
})

/** Scéna B: odsadenia zoznamu a položiek. */
export const zoznam = cssScenario({
  html: `<ul class="zoznam">
  <li>Položka 1</li>
  <li>Položka 2</li>
  <li>Položka 3</li>
</ul>`,
  base: `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 16px/24px system-ui, sans-serif; }
  :root ul { margin: 0; padding: 0 0 0 24px; list-style: disc; }
}`,
  overlay: "box",
  steps: [
    {
      id: "ul-ram",
      title: "Box zoznamu",
      css: `ul { background-color: #fde68a; }`,
      tw: { ul: "bg-[#fde68a]" },
      watch: { selector: "ul", props: ["background-color"] },
      explain:
        "Pozadie ukáže box prvku `ul`. Odrážky sú v jeho ľavom paddingu 24 px.",
    },
    {
      id: "ul-padding",
      title: "Padding zoznamu",
      css: `ul { padding: 16px 32px; }`,
      tw: { ul: "py-4 px-8" },
      watch: { selector: "ul", props: ["padding"] },
      explain:
        "`padding` na `ul` odsadí všetky položky od hrany žltej plochy. Plocha ostane súvislá.",
    },
    {
      id: "li-ram",
      title: "Box položiek",
      css: `li { background-color: #bfdbfe; }`,
      tw: { li: "bg-[#bfdbfe]" },
      watch: { selector: "li", props: ["background-color"] },
      explain:
        "Každý `li` je samostatný box. Jeho pozadie vyplní iba plochu položky, nie padding zoznamu.",
    },
    {
      id: "li-margin",
      title: "Margin položiek",
      css: `li { margin: 8px 0; }`,
      tw: { li: "my-2" },
      watch: { selector: "li", props: ["margin"] },
      math: "medzi položkami 8 px, nie 16 px",
      explain:
        "`margin` na `li` oddelí položky medzerou, cez ktorú vidno pozadie zoznamu. Susedné marginy sa zlúčia na 8 px.",
    },
    {
      id: "li-padding",
      title: "Padding položiek",
      css: `li { padding: 8px; }`,
      tw: { li: "p-2" },
      watch: { selector: "li", props: ["padding", "height"] },
      explain:
        "`padding` na `li` zväčší plochu každej položky vrátane jej pozadia. Text sa posunie dovnútra.",
    },
  ],
})

const slider = (
  prop: string,
  min: number,
  max: number,
  tw: string
) => ({
  type: "slider" as const,
  selector: ".karta",
  prop,
  label: prop,
  min,
  max,
  tw,
})

/** Ihrisko: všetky vlastnosti box modelu naraz. */
export const ihrisko = cssPlayground({
  html: `<div class="karta">Položka 1</div>`,
  base,
  css: `.karta {
  width: 200px;
  padding: 20px;
  border: 5px solid #1d4ed8;
  margin: 16px;
  box-sizing: content-box;
  background-color: #bfdbfe;
}`,
  tw: {
    ".karta":
      "w-[200px] p-5 border-[5px] border-solid border-[#1d4ed8] m-4 box-content bg-[#bfdbfe]",
  },
  overlay: "box",
  watch: { selector: ".karta", props: ["width", "padding", "margin"] },
  controls: [
    slider("width", 80, 300, "w-[{value}]"),
    slider("padding", 0, 40, "p-[{value}]"),
    slider("padding-left", 0, 60, "pl-[{value}]"),
    slider("border-width", 0, 20, "border-[{value}]"),
    slider("margin", 0, 40, "m-[{value}]"),
    slider("margin-top", 0, 40, "mt-[{value}]"),
    {
      type: "toggle",
      selector: ".karta",
      prop: "box-sizing",
      options: [
        { value: "content-box", tw: "box-content" },
        { value: "border-box", tw: "box-border" },
      ],
    },
  ],
})

export const kviz = [
  {
    question:
      "`width: 200px; padding: 10px; border: 2px solid; margin: 8px` pri `content-box`. Aká široká je karta vrátane okraja?",
    options: ["200 px", "224 px", "240 px"],
    answer: 1,
    explain: "200 + 2 × 10 + 2 × 2 = 224 px. Margin do šírky prvku nepatrí.",
  },
  {
    question: "Tie isté hodnoty pri `border-box`. Koľko ostane obsahu?",
    options: ["176 px", "200 px", "224 px"],
    answer: 0,
    explain: "200 − 2 × 10 − 2 × 2 = 176 px.",
  },
  {
    question:
      "Dva bloky pod sebou: horný má `margin-bottom: 30px`, dolný `margin-top: 20px`. Medzera?",
    options: ["50 px", "30 px", "20 px"],
    answer: 1,
    explain: "Zvislé marginy sa zlúčia, platí väčší z nich.",
  },
  {
    question: "Ktorá vrstva je mimo pozadia prvku?",
    options: ["`padding`", "`border`", "`margin`"],
    answer: 2,
  },
]

export const tahak = `/* zvonka dovnútra: margin, border, padding, obsah */
.karta {
  width: 200px;           /* content-box: iba obsah */
  padding: 20px;
  border: 5px solid;
  margin: 16px;           /* mimo prvku */
  box-sizing: border-box; /* width vrátane paddingu a okraja */
}`
