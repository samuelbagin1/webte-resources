/** Výmena `div` za významové prvky, vyradená z kapitoly HTML (ADR 0046). Drží `htmlScenario` otestovaný. */

import { htmlScenario } from "@/lib/scenario/html"

/** Stránka v štýle HTML4: všetko sú `div`y. */
const html4 = `<div id="header">Názov webu</div>
<div id="nav">Odkazy</div>
<div class="article">
  <div class="section">Kapitola</div>
</div>
<div id="sidebar">Súvisiace</div>
<div id="footer">Autor</div>`

/** Nový stav HTML: prepíše riadky s danými indexmi. */
function swap(html: string, lines: Record<number, string>): string {
  return html
    .split("\n")
    .map((line, i) => lines[i] ?? line)
    .join("\n")
}

const sHeader = swap(html4, { 0: "<header>Názov webu</header>" })
const sNav = swap(sHeader, { 1: "<nav>Odkazy</nav>" })
const sArticle = swap(sNav, {
  2: "<article>",
  3: "  <section>Kapitola</section>",
  4: "</article>",
})
const sAside = swap(sArticle, { 5: "<aside>Súvisiace</aside>" })
const sFooter = swap(sAside, { 6: "<footer>Autor</footer>" })

const same = "Vzhľad: bez zmeny (predvolene display: block ako div)"

/** Scéna A: `div`y sa po jednom menia na významové prvky. */
export const semantika = htmlScenario({
  steps: [
    {
      id: "divy",
      title: "Iba div",
      html: html4,
      math: "Orientačné body: 0",
      explain:
        "`div` nemá význam a `id` ani `class` ho nepridajú. Čítačka obrazovky preto nenájde žiadny orientačný bod.",
    },
    {
      id: "header",
      title: "header",
      html: sHeader,
      math: same,
      explain:
        "`header`, ktorý nie je vnútri `article`, `aside`, `main`, `nav` ani `section`, vytvorí orientačný bod `banner`.",
    },
    {
      id: "nav",
      title: "nav",
      html: sNav,
      math: same,
      explain:
        "`nav` vytvorí orientačný bod `navigation`, takže čítačka vie na odkazy skočiť priamo.",
    },
    {
      id: "clanok",
      title: "article a section",
      html: sArticle,
      math: same,
      explain:
        "`article` má rolu článok, ktorá nie je orientačný bod. `section` sa ním (`region`) stane až s prístupným názvom, napríklad cez `aria-labelledby`.",
    },
    {
      id: "aside",
      title: "aside",
      html: sAside,
      math: same,
      explain:
        "`aside` priamo v `body` vytvorí orientačný bod `complementary` pre doplnkový obsah.",
    },
    {
      id: "footer",
      title: "footer",
      html: sFooter,
      math: same,
      explain:
        "`footer` mimo sekcií vytvorí orientačný bod `contentinfo`, zvyčajne s autorom a kontaktom.",
    },
    {
      id: "suhrn",
      title: "Súhrn",
      html: sFooter,
      math: "6 prvkov zmenilo značku, vzhľad sa nezmenil",
      explain:
        "Vzhľad ostal rovnaký, ale význam pribudol pre čítačku, vyhľadávač aj pre človeka, ktorý kód číta.",
    },
  ],
})
