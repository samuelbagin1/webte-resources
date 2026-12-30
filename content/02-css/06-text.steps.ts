import { cssScenario } from "@/lib/scenario/css"

/*
 * Base napodobňuje predvolené štýly prehliadača. `:root` pred selektorom
 * prebije preflight, takže náhľad začína tak, ako bez Tailwindu.
 */
const base = `@layer base {
  :root *, :root *::before, :root *::after { box-sizing: border-box; }
  :root, :root body { font-family: "Times New Roman", serif; }
  :root body { margin: 0; padding: 12px; color: #000; background-color: #fff; font-size: 16px; line-height: normal; }
  :root h1 { margin: 0 0 16px; font-size: 24px; font-weight: 700; }
  :root p, :root blockquote, :root ul { margin: 0 0 16px; }
  :root ul { padding: 0 0 0 40px; list-style: disc; }
  :root a { color: #0000ee; text-decoration: underline; }
  :root strong { font-weight: 700; }
  :root em { font-style: italic; }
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

/** Scéna: písmo, farby a rozloženie článku. */
export const pismo = cssScenario({
  html: article,
  base,
  steps: [
    {
      id: "font",
      title: "Písmo",
      css: `.clanok { font-family: system-ui, sans-serif; }`,
      tw: { ".clanok": "font-[system-ui,sans-serif]" },
      watch: { selector: ".clanok", props: ["font-family"] },
      explain:
        "Prehliadač používa bez CSS pätkové písmo. `system-ui` ho nahradí písmom operačného systému, `sans-serif` je náhrada, keby chýbalo. Stačí to nastaviť článku, potomkovia písmo zdedia.\n\nTailwind: `font-[…]` zapíše vlastné písmo, hotová trieda je `font-sans`.",
    },
    {
      id: "farby",
      title: "Farba textu a pozadia",
      css: `.clanok { color: #27272a; background-color: #fafaf9; }`,
      tw: { ".clanok": "text-[#27272a] bg-[#fafaf9]" },
      watch: { selector: ".clanok", props: ["color", "background-color"] },
      math: "kontrast 21 : 1 → 14,3 : 1",
      explain:
        "Tmavosivá na takmer bielej je miernejšia než čierna na bielej. Kontrast ostáva vysoko nad minimom 4,5 : 1 pre bežný text.\n\nTailwind: `text-` nastavuje farbu textu, `bg-` pozadie.",
    },
    {
      id: "nadpis",
      title: "Hierarchia nadpisu",
      css: `h1 { font-size: 32px; font-weight: 800; }`,
      tw: { h1: "text-[32px] font-extrabold" },
      watch: { selector: "h1", props: ["font-size", "font-weight"] },
      explain:
        "Nadpis je dvakrát väčší než text (16 px) a hrubší, preto ho čitateľ nájde ako prvý.\n\nTailwind: `text-` slúži aj na veľkosť písma, `font-extrabold` je hrúbka 800.",
    },
    {
      id: "riadkovanie",
      title: "Riadkovanie",
      css: `.clanok { line-height: 1.6; }`,
      tw: { ".clanok": "leading-[1.6]" },
      watch: { selector: ".clanok", props: ["line-height"] },
      math: "text 1,6 × 16 = 25,6 px, nadpis 1,6 × 32 = 51,2 px",
      explain:
        "Väčší odstup riadkov uľahčí čítanie dlhšieho textu. Hodnota bez jednotky je násobok: zdedí ju odsek, zoznam aj nadpis a každý ju vynásobí vlastnou veľkosťou písma.\n\nTailwind: `leading-` nastavuje výšku riadku.",
    },
    {
      id: "sirka",
      title: "Šírka riadku",
      css: `p { max-width: 28ch; }`,
      tw: { p: "max-w-[28ch]" },
      watch: { selector: "p", props: ["width", "height"] },
      explain:
        "`ch` je šírka znaku `0` v danom písme. Riadky sú kratšie a odsek je vyšší. Pri krátkom riadku oko ľahšie nájde začiatok ďalšieho.\n\nTailwind: `max-w-` je najväčšia šírka, hotová trieda `max-w-prose` má `65ch`.",
    },
    {
      id: "medzery",
      title: "Medzery medzi odsekmi",
      css: `p { margin: 0 0 24px; }`,
      tw: { p: "mx-0 mt-0 mb-6" },
      watch: { selector: "p", props: ["margin"] },
      explain:
        "Hodnoty sú hore, vodorovne a dole. Spodná medzera 24 px je takmer výška riadku, preto je zreteľné, kde odsek končí.\n\nTailwind: `mb-6` je spodný margin 6 × 4 px, teda 24 px.",
    },
    {
      id: "odkaz",
      title: "Odkaz",
      css: `a { color: #0f766e; text-decoration-thickness: 2px; text-underline-offset: 4px; }`,
      tw: { a: "text-[#0f766e] decoration-2 underline-offset-4" },
      watch: {
        selector: "a",
        props: ["color", "text-decoration-thickness", "text-underline-offset"],
      },
      explain:
        "Odkaz farbu článku nezdedí, lebo mu ju nastavuje prehliadač. Preto potrebuje vlastné pravidlo. Podčiarknutie ostáva, aby odkaz spoznal aj ten, kto farby nerozlíši.\n\nTailwind: `decoration-2` je hrúbka čiary, `underline-offset-4` jej odstup od textu.",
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
        "Čiara vľavo a pozadie odlíšia cudzí text od vlastného. `padding` drží text ďalej od čiary.\n\nTailwind: `border-l-4` je okraj iba vľavo, `py-2` a `px-4` sú 8 a 16 px.",
    },
  ],
})
