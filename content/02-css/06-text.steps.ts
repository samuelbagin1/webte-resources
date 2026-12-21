import { cssScenario } from "@/lib/scenario/css"

/*
 * Base napodobňuje predvolené štýly prehliadača. `:root` pred selektorom
 * prebije preflight, takže záložky CSS a Tailwind začínajú rovnako.
 */
const base = `@layer base {
  :root *, :root *::before, :root *::after { box-sizing: border-box; }
  :root, :root body { font-family: "Times New Roman", serif; }
  :root body { margin: 0; padding: 12px; color: #000; background-color: #fff; font-size: 16px; line-height: normal; }
  :root h1 { margin: 0 0 16px; font-size: 24px; font-weight: 700; }
  :root p, :root blockquote, :root pre, :root ul { margin: 0 0 16px; }
  :root ul { padding: 0 0 0 40px; list-style: disc; }
  :root a { color: #0000ee; text-decoration: underline; }
  :root strong { font-weight: 700; }
  :root em { font-style: italic; }
  :root pre, :root code { font-family: monospace; font-size: 13px; }
  :root pre { max-width: 180px; }
  :root .karta { padding: 12px; }
}`

const article = `<article class="clanok">
<h1>Lorem ipsum</h1>
<p>Lorem <strong>ipsum</strong> dolor sit amet, <em>consectetuer</em> adipiscing elit. Nunc eleifend, mi sit amet cursus faucibus, leo ante <a href="#odkaz">porta felis</a> in tellus. Aenean commodo ligula eget dolor, aenean massa.</p>
<blockquote>Cum sociis natoque penatibus et magnis dis parturient montes.</blockquote>
<ul>
  <li>Položka 1</li>
  <li>Položka 2</li>
</ul>
</article>`

/** Scéna A: písmo, farby a rozloženie odsekov. */
export const pismo = cssScenario({
  html: article,
  base,
  toggles: true,
  steps: [
    {
      id: "font",
      title: "Písmo",
      css: `.clanok { font-family: system-ui, sans-serif; }`,
      tw: { ".clanok": "font-[system-ui,sans-serif]" },
      watch: { selector: ".clanok", props: ["font-family"] },
      explain:
        "`font-family` nahradí predvolené pätkové písmo systémovým. Potomkovia ho zdedia.",
    },
    {
      id: "farby",
      title: "Farba textu a pozadia",
      css: `.clanok { color: #27272a; background-color: #fafaf9; }`,
      tw: { ".clanok": "text-[#27272a] bg-[#fafaf9]" },
      watch: { selector: ".clanok", props: ["color", "background-color"] },
      math: "kontrast 21 : 1 → 14.3 : 1",
      explain:
        "Tmavosivý text na takmer bielom pozadí má nižší kontrast než čierna na bielej, ale ďaleko nad minimom 4.5 : 1.",
    },
    {
      id: "nadpis",
      title: "Hierarchia nadpisu",
      css: `h1 { font-size: 32px; font-weight: 800; }`,
      tw: { h1: "text-[32px] font-extrabold" },
      watch: { selector: "h1", props: ["font-size", "font-weight"] },
      explain:
        "Väčšie a hrubšie písmo odlíši nadpis od textu. Riadok nadpisu sa zvýši.",
    },
    {
      id: "riadkovanie",
      title: "Riadkovanie",
      css: `p { line-height: 1.6; }`,
      tw: { p: "leading-[1.6]" },
      watch: { selector: "p", props: ["line-height", "height"] },
      predict: {
        question:
          "`font-size` odseku je 16px. Aký vysoký bude jeden riadok pri `line-height: 1.6`?",
        options: ["16 px", "25.6 px", "160 px"],
        answer: 1,
      },
      explain:
        "Hodnota bez jednotky je násobok veľkosti písma: 1.6 × 16 = 25.6 px na riadok.",
    },
    {
      id: "sirka",
      title: "Šírka riadku",
      css: `p { max-width: 40ch; }`,
      tw: { p: "max-w-[40ch]" },
      watch: { selector: "p", props: ["width", "height"] },
      explain:
        "`ch` je šírka znaku `0` v danom písme. Riadky sa skrátia a odsek sa predĺži.",
    },
    {
      id: "medzery",
      title: "Medzery medzi odsekmi",
      css: `p { margin: 0 0 24px; }`,
      tw: { p: "mx-0 mt-0 mb-6" },
      watch: { selector: "p", props: ["margin"] },
      explain:
        "Väčší spodný `margin` oddelí odsek od nasledujúceho bloku.",
    },
    {
      id: "odsadenie",
      title: "Odsadenie prvého riadku",
      css: `p { text-indent: 2em; }`,
      tw: { p: "indent-[2em]" },
      watch: { selector: "p", props: ["text-indent"] },
      explain:
        "`text-indent` odsadí iba prvý riadok odseku. Ostatné riadky ostanú pri ľavom okraji.",
    },
    {
      id: "citat",
      title: "Citát",
      css: `blockquote { padding: 8px 16px; background-color: #f1f5f9; border-left: 4px solid #475569; }`,
      tw: {
        blockquote:
          "py-2 px-4 bg-[#f1f5f9] border-l-4 border-solid border-l-[#475569]",
      },
      watch: {
        selector: "blockquote",
        props: ["padding", "background-color", "border-left-width"],
      },
      explain:
        "`padding`, pozadie a ľavý okraj oddelia citát od ostatného textu.",
    },
  ],
})

const blocks = `<p>Lorem ipsum <a href="#a">dolor sit amet</a>, consectetuer <a href="#b">adipiscing elit</a>.</p>
<pre tabindex="0"><code>h1 { color: teal; margin: 0; }</code></pre>
<div class="karta">Lorem ipsum dolor sit amet.</div>`

/** Scéna B: odkazy, blok kódu a kartička. */
export const bloky = cssScenario({
  html: blocks,
  base,
  toggles: true,
  steps: [
    {
      id: "odkaz",
      title: "Farba odkazu",
      css: `a:link { color: #0f766e; }`,
      tw: { a: "[&:link]:text-[#0f766e]" },
      watch: { selector: "a", props: ["color"] },
      explain:
        "`a:link` vyberá nenavštívené odkazy a zmení ich farbu z modrej na tyrkysovú.",
    },
    {
      id: "podciarknutie",
      title: "Podčiarknutie",
      css: `a { text-underline-offset: 4px; text-decoration-thickness: 2px; }`,
      tw: { a: "underline-offset-4 decoration-2" },
      watch: {
        selector: "a",
        props: ["text-underline-offset", "text-decoration-thickness"],
      },
      explain:
        "Čiara sa posunie 4 px pod text a zhrubne na 2 px.",
    },
    {
      id: "pismo-kodu",
      title: "Písmo kódu",
      css: `code { font-family: ui-monospace, monospace; font-size: 14px; }`,
      tw: { code: "font-[ui-monospace,monospace] text-[14px]" },
      watch: { selector: "code", props: ["font-family", "font-size"] },
      explain:
        "`code` má v prehliadači neproporcionálne písmo, tu sa nastaví jeho konkrétna rodina a veľkosť 14 px.",
    },
    {
      id: "blok-kodu",
      title: "Blok kódu",
      css: `pre { padding: 12px; background-color: #e2e8f0; }`,
      tw: { pre: "p-3 bg-[#e2e8f0]" },
      watch: { selector: "pre", props: ["padding", "background-color"] },
      explain:
        "Pozadie a `padding` vyznačia blok. `pre` zachová medzery a nezalomí riadok, preto dlhý riadok vyčnieva z bloku.",
    },
    {
      id: "posuv",
      title: "Posuvník v bloku",
      css: `pre { overflow-x: auto; }`,
      tw: { pre: "overflow-x-auto" },
      watch: { selector: "pre", props: ["overflow-x"] },
      explain:
        "`overflow-x: auto` ponechá presah vnútri bloku. Zvyšok riadku sa ukáže vodorovným posunom.",
    },
    {
      id: "okraj",
      title: "Okraj kartičky",
      css: `.karta { border: 2px solid #475569; }`,
      tw: { ".karta": "border-2 border-solid border-[#475569]" },
      watch: { selector: ".karta", props: ["border-width", "border-color"] },
      explain:
        "`border` ohraničí kartičku. Zapisuje sa ako šírka, štýl a farba.",
    },
    {
      id: "zaoblenie",
      title: "Zaoblenie",
      css: `.karta { border-radius: 12px; }`,
      tw: { ".karta": "rounded-[12px]" },
      watch: { selector: ".karta", props: ["border-radius"] },
      explain:
        "`border-radius` zaoblí rohy okraja aj pozadia. Rozmery sa nezmenia.",
    },
  ],
})

