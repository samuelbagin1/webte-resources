import { cssScenario } from "@/lib/scenario/css"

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
  steps: [
    {
      id: "obsah",
      title: "Šírka obsahu",
      css: `.karta { width: 200px; background-color: #bfdbfe; }`,
      tw: { ".karta": "w-[200px] bg-[#bfdbfe]" },
      watch: boxWatch(["width"]),
      explain:
        "`width` nastaví šírku obsahu na 200 px, bez nej by karta zabrala celý riadok. Padding ani okraj ešte nemá, preto je celá široká 200 px.\n\nTailwind: `w-[200px]` má v zátvorkách presnú hodnotu.",
    },
    {
      id: "padding",
      title: "Padding",
      css: `.karta { padding: 20px; }`,
      tw: { ".karta": "p-5" },
      watch: boxWatch(["width", "padding"]),
      math: "20 + 200 + 20 = 240 px",
      explain:
        "`padding` pridá priestor medzi obsah a okraj z každej strany. `width` ostáva 200 px, ale celá karta sa rozšíri na 240 px. Pozadie karty siaha aj pod padding.\n\nTailwind: `p-5` je 5 × 4 px, teda 20 px.",
    },
    {
      id: "okraj",
      title: "Okraj",
      css: `.karta { border: 5px solid #1d4ed8; }`,
      tw: { ".karta": "border-[5px] border-solid border-[#1d4ed8]" },
      watch: boxWatch(["width", "border-width"]),
      math: "5 + 20 + 200 + 20 + 5 = 250 px",
      explain:
        "`border` obopína padding zvonka. Aj on sa pripočíta k šírke, celá karta má 250 px.\n\nTailwind: hrúbka, štýl a farba okraja sú tri samostatné triedy.",
    },
    {
      id: "margin",
      title: "Margin",
      css: `.prva { margin: 16px; }`,
      tw: { ".prva": "m-4" },
      watch: boxWatch(["width", "margin"]),
      math: "od ľavého okraja náhľadu: 8 → 8 + 16 = 24 px",
      explain:
        "`margin` dostala iba prvá karta. Odsunie sa od okraja stránky aj od druhej karty. Jej šírka sa nezmení, lebo margin je mimo prvku a nemá pozadie.\n\nTailwind: `m-4` je 4 × 4 px, teda 16 px.",
    },
    {
      id: "kolaps",
      title: "Kolaps marginov",
      css: `.druha { margin: 24px; }`,
      tw: { ".druha": "m-6" },
      watch: boxWatch(["margin"]),
      math: "max(16, 24) = 24 px, nie 16 + 24 = 40 px",
      explain:
        "Prvá karta má dole margin 16 px, druhá hore 24 px. Zvislé marginy susedných blokov sa nesčítajú, platí väčší z nich. Vodorovné marginy sa nezlučujú nikdy.\n\nTailwind: `m-6` je 24 px, zlúčenie funguje rovnako.",
    },
    {
      id: "border-box",
      title: "border-box",
      css: `.karta { box-sizing: border-box; }`,
      tw: { ".karta": "box-border" },
      watch: boxWatch(["width", "box-sizing"]),
      math: "200 − 2 × 5 − 2 × 20 = 150 px na obsah",
      explain:
        "Pri `border-box` patria padding aj okraj do `width`. Celá karta sa zúži z 250 na 200 px a obsahu ostane 150 px. Šírka karty je potom presne tá, ktorú zadáš.\n\nTailwind: `border-box` nastavuje všetkým prvkom sám, `box-border` je tu iba pre úplnosť.",
    },
  ],
})

/** Scéna B: odsadenia zoznamu a položiek. */
export const zoznam = cssScenario({
  html: `<p>Odsek nad zoznamom</p>
<ul>
  <li>Položka 1</li>
  <li>Položka 2</li>
  <li>Položka 3</li>
</ul>`,
  base: `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 16px/24px system-ui, sans-serif; }
  p { margin: 0; }
  :root ul { margin: 0; padding: 0 0 0 24px; list-style: disc; }
}`,
  overlay: "box",
  steps: [
    {
      id: "ul-padding",
      title: "Padding zoznamu",
      css: `ul { padding: 16px 32px; background-color: #fde68a; }`,
      tw: { ul: "py-4 px-8 bg-[#fde68a]" },
      watch: { selector: "ul", props: ["padding", "background-color"] },
      explain:
        "Prvá hodnota je hore a dole, druhá vľavo a vpravo. `padding` na `ul` odsunie všetky položky naraz od hrany zoznamu. Odrážky sú v jeho ľavom paddingu.\n\nTailwind: `py-4` je 16 px zvisle, `px-8` je 32 px vodorovne.",
    },
    {
      id: "li-margin",
      title: "Margin položiek",
      css: `li { margin: 8px 0; background-color: #bfdbfe; }`,
      tw: { li: "my-2 bg-[#bfdbfe]" },
      watch: { selector: "li", props: ["margin", "background-color"] },
      math: "medzi položkami max(8, 8) = 8 px, nad prvou 16 + 8 = 24 px",
      explain:
        "`margin` na `li` urobí medzery, cez ktoré vidno pozadie zoznamu. Medzi položkami sa marginy zlúčia na 8 px. Nad prvou položkou sa margin pripočíta k paddingu zoznamu, lebo margin a padding sa nezlučujú.\n\nTailwind: `my-2` je 8 px hore a dole.",
    },
    {
      id: "li-padding",
      title: "Padding položiek",
      css: `li { padding: 4px 12px; }`,
      tw: { li: "py-1 px-3" },
      watch: { selector: "li", props: ["padding", "box-height"] },
      math: "4 + 24 + 4 = 32 px na výšku",
      explain:
        "`padding` na `li` je vnútri položky, preto má jej pozadie. Položka je vyššia a text sa odsunie od jej hrany. Medzera medzi položkami ostane 8 px.\n\nTailwind: `py-1` je 4 px, `px-3` je 12 px.",
    },
    {
      id: "unik",
      title: "Margin unikne z rodiča",
      css: `ul { padding: 0 32px; }`,
      tw: { ul: "py-0" },
      watch: { selector: "ul", props: ["padding", "box-height"] },
      math: "160 − 2 × 16 − 2 × 8 = 112 px",
      explain:
        "Zoznam už nemá hore ani dole padding. Margin prvej položky sa preto zlúči s marginom zoznamu a prejaví sa nad ním: medzi odsekom a zoznamom je 8 px. Dole sa stane to isté, preto je zoznam nižší aj o tieto marginy.\n\nZabráni tomu zvislý padding, okraj alebo `display: flow-root` na zozname. Tailwind: `flow-root`.",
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
  {
    question: "Čo urobí `span { width: 200px; }` bez ďalších pravidiel?",
    options: [
      "Rozšíri `span` na 200 px",
      "Nezmení šírku, lebo `span` je riadkový prvok",
      "Zalomí riadok",
      "Skryje `span`",
    ],
    answer: 1,
    explain: "`width` sa na riadkový prvok s textom neuplatňuje. S `inline-block` by platila a prvok by ostal v riadku.",
  },
]

export const tahak = `/* zvonka dovnútra: margin, border, padding, obsah */
.karta {
  width: 200px;           /* content-box: iba obsah */
  padding: 20px;
  border: 5px solid;
  margin: 16px;           /* mimo prvku */
  box-sizing: border-box; /* width vrátane paddingu a okraja */
}

/* inline: v riadku, width neplatí
   inline-block: v riadku, width platí
   block: vlastný riadok, width platí
   none: žiadny box */
.slovo { display: inline-block; }`
