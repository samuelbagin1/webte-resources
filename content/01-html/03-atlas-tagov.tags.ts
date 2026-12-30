/* eslint-disable max-lines -- dátový súbor: jeden objekt na tag */
import { tagAtlas, type ObsoleteTag, type TagInfo } from "@/lib/scenario/tags"

/** Obrázok 80 × 48 px ako `data:` adresa, aby ukážky nič nesťahovali. */
const pic =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='48'%3E%3Crect width='80' height='48' fill='%236b7980'/%3E%3Ccircle cx='40' cy='24' r='14' fill='%23f3f5f6'/%3E%3C/svg%3E"

/** Celá tabuľka pre všetky tabuľkové tagy; každý v nej zvýrazní svoju časť cez `mark`. */
const cennik = `<table>
  <caption>Cenník</caption>
  <thead>
    <tr>
      <th scope="col">Tovar</th>
      <th scope="col">Cena</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Pero</td>
      <td>1 €</td>
    </tr>
    <tr>
      <td>Zošit</td>
      <td>2 €</td>
    </tr>
  </tbody>
</table>`

const FLOW: TagInfo["categories"] = ["flow"]
const PHRASING: TagInfo["categories"] = ["flow", "phrasing"]
const CONTROL: TagInfo["categories"] = ["flow", "phrasing", "interactive"]
const MEDIA: TagInfo["categories"] = ["flow", "phrasing", "embedded"]

/** Bežné tagy. Nový tag znamená jeden nový objekt. */
export const tagy = tagAtlas([
  // Štruktúra dokumentu
  {
    name: "html",
    group: "Štruktúra",
    display: "block",
    categories: [],
    purpose: "Koreňový prvok, obaľuje celý dokument.",
    code: `<html lang="sk">…</html>`,
    attributes: [
      { name: "lang", note: "jazyk obsahu; čítačka podľa neho vyberá hlas" },
    ],
  },
  {
    name: "head",
    group: "Štruktúra",
    display: "none",
    categories: [],
    purpose: "Údaje o dokumente, ktoré sa na stránke nezobrazujú.",
    code: `<head>…</head>`,
  },
  {
    name: "title",
    group: "Štruktúra",
    display: "none",
    categories: ["metadata"],
    purpose: "Názov dokumentu na karte prehliadača a vo vyhľadávači.",
    code: `<title>Kurz WEBTE</title>`,
  },
  {
    name: "meta",
    group: "Štruktúra",
    display: "none",
    categories: ["metadata"],
    purpose:
      "Údaje o stránke pre prehliadač a vyhľadávač: kódovanie znakov, opis, prispôsobenie mobilu.",
    code: `<meta charset="utf-8">`,
    attributes: [
      { name: "charset", note: "kódovanie znakov, používaj utf-8" },
      { name: "name, content", note: "napr. viewport a description" },
    ],
  },
  {
    name: "link",
    group: "Štruktúra",
    display: "none",
    categories: ["metadata"],
    purpose: "Pripojí externý zdroj, najčastejšie CSS súbor.",
    code: `<link rel="stylesheet" href="styly.css">`,
    attributes: [
      { name: "rel", note: "vzťah k zdroju" },
      { name: "href", note: "adresa zdroja" },
    ],
  },
  {
    name: "body",
    group: "Štruktúra",
    display: "block",
    categories: [],
    purpose: "Viditeľný obsah dokumentu.",
    code: `<body>…</body>`,
  },
  {
    name: "div",
    group: "Štruktúra",
    display: "block",
    categories: FLOW,
    purpose: "Blok bez významu na zoskupenie a štýlovanie.",
    demo: `<div>Skupina prvkov</div>`,
    use: "Použi ho, keď žiadny významový prvok nevystihuje obsah.",
  },

  // Text
  {
    name: "h1",
    group: "Text",
    display: "block",
    categories: ["flow", "heading"],
    purpose: "Nadpis prvej úrovne, téma stránky.",
    demo: `<h1>Nadpis 1</h1>`,
    use: "Úrovne nadpisov nepreskakuj; veľkosť písma nastav v CSS, nie voľbou úrovne.",
  },
  {
    name: "h2",
    group: "Text",
    display: "block",
    categories: ["flow", "heading"],
    purpose: "Nadpis druhej úrovne, hlavná časť stránky.",
    demo: `<h2>Nadpis 2</h2>`,
  },
  {
    name: "h3",
    group: "Text",
    display: "block",
    categories: ["flow", "heading"],
    purpose: "Nadpis tretej úrovne, podčasť.",
    demo: `<h3>Nadpis 3</h3>`,
  },
  {
    name: "p",
    group: "Text",
    display: "block",
    categories: FLOW,
    purpose: "Odsek textu.",
    demo: `<p>Lorem ipsum dolor sit amet.</p>`,
    use: "Smie obsahovať iba text a textové prvky; blok vnútri odsek ukončí.",
  },
  {
    name: "span",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Úsek textu bez významu, na štýlovanie časti vety.",
    demo: `Text so <span>spanom</span>.`,
  },
  {
    name: "strong",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Dôležitý, vážny alebo naliehavý text.",
    demo: `Súbor <strong>odovzdaj</strong> dnes.`,
    use: "Vyjadruje dôležitosť. Ak chceš iba tučné písmo bez významu, použi `b` alebo CSS.",
  },
  {
    name: "b",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose:
      "Text odlíšený bez dodatočnej dôležitosti, napríklad kľúčové slovo.",
    demo: `Kľúčové slovo <b>kaskáda</b>.`,
    use: "Predvolene je tučný ako `strong`, ale nehovorí, že text je dôležitý.",
  },
  {
    name: "em",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Dôraz, ktorý mení zmysel vety.",
    demo: `Toto <em>nie je</em> chyba.`,
    use: "Ak ide iba o odlišný hlas alebo odborný výraz, použi `i`.",
  },
  {
    name: "i",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Text v inom hlase: cudzí výraz, odborný termín, myšlienka.",
    demo: `Pojem <i lang="la">ad hoc</i>.`,
    use: "Predvolene je kurzívou ako `em`, ale nepridáva dôraz.",
  },
  {
    name: "mark",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose:
      "Text zvýraznený ako fixkou, napríklad nájdené slovo pri vyhľadávaní.",
    demo: `Výsledok pre <mark>grid</mark>.`,
  },
  {
    name: "small",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Drobná poznámka pod čiarou: autorské práva, podmienky.",
    demo: `Text <small>© 2026</small>`,
  },
  {
    name: "abbr",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Skratka; plný význam v `title` sa ukáže po prejdení myšou.",
    demo: `<abbr title="HyperText Markup Language">HTML</abbr>`,
    attributes: [{ name: "title", note: "rozvinutý význam skratky" }],
  },
  {
    name: "code",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Úryvok kódu vo vete, neproporcionálnym písmom.",
    demo: `Vlastnosť <code>display</code>.`,
  },
  {
    name: "kbd",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Vstup z klávesnice: kláves alebo klávesová skratka.",
    demo: `Stlač <kbd>Tab</kbd>.`,
  },
  {
    name: "cite",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Názov diela, napríklad knihy, filmu alebo článku.",
    demo: `Kniha <cite>Čistý kód</cite>.`,
    use: "Patrí k názvu diela, nie k menu autora.",
  },
  {
    name: "q",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Krátka citácia v riadku; prehliadač pridá úvodzovky.",
    demo: `Povedal <q>hotovo</q>.`,
    use: "Na krátky citát v texte. Dlhší citát ako blok zapíš cez `blockquote`.",
  },
  {
    name: "blockquote",
    group: "Text",
    display: "block",
    categories: FLOW,
    purpose: "Dlhšia citácia z iného zdroja ako samostatný blok.",
    demo: `<blockquote>Citovaný odsek.</blockquote>`,
    attributes: [{ name: "cite", note: "adresa zdroja citátu" }],
  },
  {
    name: "pre",
    group: "Text",
    display: "block",
    categories: FLOW,
    purpose:
      "Text presne tak, ako je napísaný, aj s medzerami a novými riadkami.",
    demo: `<pre>riadok 1\n  riadok 2</pre>`,
  },
  {
    name: "sub",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose:
      "Dolný index, znaky posunuté pod riadok, napríklad v chemickom vzorci.",
    demo: `H<sub>2</sub>O`,
  },
  {
    name: "sup",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Horný index, znaky posunuté nad riadok, napríklad mocnina.",
    demo: `10<sup>3</sup>`,
  },
  {
    name: "br",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Zalomenie riadku, ktoré je súčasťou obsahu (adresa, báseň).",
    demo: `Ulica 1<br>Mesto`,
    use: "Nepoužívaj ho na medzery medzi blokmi; tie rieši `margin`.",
  },
  {
    name: "wbr",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose:
      "Miesto, kde sa dlhé slovo smie zalomiť, ak sa nezmestí do riadku.",
    demo: `veľmi<wbr>dlhé<wbr>slovo`,
  },
  {
    name: "hr",
    group: "Text",
    display: "block",
    categories: FLOW,
    purpose: "Predel medzi témami, predvolene vodorovná čiara.",
    demo: `Časť A<hr>Časť B`,
  },
  {
    name: "del",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose:
      "Text, ktorý bol z dokumentu odstránený, predvolene prečiarknutý.",
    demo: `Cena <del>10 €</del> 8 €`,
  },
  {
    name: "ins",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Text, ktorý do dokumentu pribudol, predvolene podčiarknutý.",
    demo: `Termín <ins>v piatok</ins>`,
  },
  {
    name: "time",
    group: "Text",
    display: "inline",
    categories: PHRASING,
    purpose: "Dátum alebo čas, ktorému vďaka `datetime` rozumie aj program.",
    demo: `<time datetime="2026-09-21">21. septembra</time>`,
    attributes: [{ name: "datetime", note: "strojový zápis hodnoty" }],
  },

  // Zoznamy
  {
    name: "ul",
    group: "Zoznamy",
    display: "block",
    categories: FLOW,
    purpose: "Zoznam s odrážkami, na poradí položiek nezáleží.",
    demo: `<ul><li>Prvá</li><li>Druhá</li></ul>`,
  },
  {
    name: "ol",
    group: "Zoznamy",
    display: "block",
    categories: FLOW,
    purpose: "Číslovaný zoznam, na poradí položiek záleží.",
    demo: `<ol><li>Prvý krok</li><li>Druhý krok</li></ol>`,
    attributes: [
      { name: "start", note: "prvé číslo" },
      { name: "reversed", note: "číslovanie od konca" },
    ],
  },
  {
    name: "li",
    group: "Zoznamy",
    display: "list-item",
    categories: [],
    purpose: "Položka zoznamu v `ul`, `ol` alebo `menu`.",
    demo: `<ul><li>Položka</li></ul>`,
  },
  {
    name: "dl",
    group: "Zoznamy",
    display: "block",
    categories: FLOW,
    purpose: "Zoznam dvojíc pojem a popis, napríklad slovník.",
    demo: `<dl><dt>HTML</dt><dd>štruktúra</dd></dl>`,
  },
  {
    name: "dt",
    group: "Zoznamy",
    display: "block",
    categories: [],
    purpose: "Pojem, ktorý sa v zozname `dl` vysvetľuje.",
    demo: `<dl><dt>CSS</dt><dd>vzhľad</dd></dl>`,
  },
  {
    name: "dd",
    group: "Zoznamy",
    display: "block",
    categories: [],
    purpose: "Popis pojmu v zozname `dl`, predvolene odsadený.",
    demo: `<dl><dt>JS</dt><dd>správanie</dd></dl>`,
  },

  // Odkazy a médiá
  {
    name: "a",
    group: "Odkazy a médiá",
    display: "inline",
    categories: CONTROL,
    purpose: "Odkaz na inú stránku, súbor alebo miesto v stránke.",
    demo: `<a href="#ukazka">Odkaz</a>`,
    attributes: [
      { name: "href", note: "cieľ odkazu: absolútna alebo relatívna adresa" },
      { name: "target", note: "`_blank` otvorí novú kartu" },
      { name: "rel", note: "vzťah k cieľu, napr. `noopener`" },
    ],
    use: "Odkaz naviguje. Na akciu (odoslať, otvoriť dialóg) použi `button`.",
  },
  {
    name: "img",
    group: "Odkazy a médiá",
    display: "inline",
    categories: MEDIA,
    purpose: "Obrázok zo súboru, s textovou náhradou v `alt`.",
    demo: `<img src="${pic}" width="80" height="48" alt="Sivý obdĺžnik s kruhom">`,
    attributes: [
      { name: "src", note: "adresa obrázka" },
      { name: "alt", note: "textová náhrada; pri ozdobnom obrázku prázdna" },
      {
        name: "width, height",
        note: "rozmery, aby stránka pri načítaní neposkakovala",
      },
      { name: "loading", note: "`lazy` odloží načítanie" },
    ],
  },
  {
    name: "picture",
    group: "Odkazy a médiá",
    display: "inline",
    categories: MEDIA,
    purpose:
      "Obal obrázka s viacerými verziami; prehliadač vyberie jednu podľa šírky okna alebo formátu.",
    demo: `<picture><source srcset="${pic.replaceAll(" ", "%20")}" media="(min-width: 800px)"><img src="${pic}" width="80" height="48" alt="Sivý obdĺžnik s kruhom"></picture>`,
  },
  {
    name: "source",
    group: "Odkazy a médiá",
    display: "inline",
    categories: [],
    purpose:
      "Alternatívny zdroj pre `picture`, `video` alebo `audio`. Sám nič nezobrazí, iba ponúkne zdroj.",
    code: `<source srcset="foto.avif" type="image/avif">`,
  },
  {
    name: "video",
    group: "Odkazy a médiá",
    display: "inline",
    categories: [...MEDIA, "interactive"],
    purpose: "Video s vlastným prehrávačom.",
    demo: `<video controls width="160" height="90" poster="${pic}" aria-label="Ukážka prehrávača videa"><track kind="captions" srclang="sk" label="Slovenské titulky"></video>`,
    attributes: [
      { name: "controls", note: "zobrazí ovládanie" },
      { name: "poster", note: "obrázok pred spustením" },
    ],
  },
  {
    name: "audio",
    group: "Odkazy a médiá",
    display: "inline",
    categories: [...MEDIA, "interactive"],
    purpose: "Prehrávač zvuku, napríklad hudby alebo podcastu.",
    demo: `<audio controls aria-label="Ukážka prehrávača zvuku"></audio>`,
  },
  {
    name: "iframe",
    group: "Odkazy a médiá",
    display: "inline",
    categories: [...CONTROL, "embedded"],
    purpose:
      "Okno s inou stránkou vnútri tejto, napríklad mapa alebo video.",
    demo: `<iframe srcdoc="Vložený dokument" title="Vložený dokument" width="160" height="60"></iframe>`,
    attributes: [
      { name: "title", note: "názov pre čítačku" },
      { name: "sandbox", note: "obmedzí práva vloženého obsahu" },
    ],
  },

  // Tabuľky
  {
    name: "table",
    group: "Tabuľky",
    display: "table",
    categories: FLOW,
    purpose: "Celá tabuľka: údaje v riadkoch a stĺpcoch.",
    demo: cennik,
    mark: "table",
    use: "Na údaje, nie na rozloženie stránky; to rieši flexbox a grid.",
  },
  {
    name: "caption",
    group: "Tabuľky",
    display: "table-caption",
    categories: [],
    purpose: "Názov tabuľky, predvolene na stred nad ňou.",
    demo: cennik,
    mark: "caption",
  },
  {
    name: "thead",
    group: "Tabuľky",
    display: "table-header-group",
    categories: [],
    purpose: "Hlavička tabuľky: riadky s názvami stĺpcov.",
    demo: cennik,
    mark: "thead",
  },
  {
    name: "tbody",
    group: "Tabuľky",
    display: "table-row-group",
    categories: [],
    purpose:
      "Telo tabuľky: riadky so samotnými údajmi. Ak chýba, prehliadač ho doplní.",
    demo: cennik,
    mark: "tbody",
  },
  {
    name: "tr",
    group: "Tabuľky",
    display: "table-row",
    categories: [],
    purpose: "Jeden riadok tabuľky, obsahuje bunky `th` a `td`.",
    demo: cennik,
    mark: "tbody tr:first-child",
  },
  {
    name: "th",
    group: "Tabuľky",
    display: "table-cell",
    categories: [],
    purpose:
      "Hlavičková bunka: názov stĺpca alebo riadku, predvolene tučná.",
    demo: cennik,
    mark: "th",
    attributes: [
      { name: "scope", note: "či hlavička patrí stĺpcu alebo riadku" },
    ],
  },
  {
    name: "td",
    group: "Tabuľky",
    display: "table-cell",
    categories: [],
    purpose: "Bežná bunka tabuľky s jedným údajom.",
    demo: cennik,
    mark: "td",
    attributes: [{ name: "colspan, rowspan", note: "zlúčenie buniek" }],
  },

  // Formuláre
  {
    name: "form",
    group: "Formuláre",
    display: "block",
    categories: FLOW,
    purpose: "Formulár: skupina polí, ktoré sa odosielajú spolu.",
    demo: `<form><label>Meno <input></label></form>`,
    attributes: [
      { name: "action", note: "kam sa údaje pošlú" },
      { name: "method", note: "`get` alebo `post`" },
    ],
  },
  {
    name: "label",
    group: "Formuláre",
    display: "inline",
    categories: CONTROL,
    purpose: "Popis poľa; klik naň pole zaostrí.",
    demo: `<label>E-mail <input type="email"></label>`,
    attributes: [{ name: "for", note: "id poľa, ak pole nie je vnútri" }],
  },
  {
    name: "input",
    group: "Formuláre",
    display: "inline-block",
    categories: CONTROL,
    purpose: "Pole formulára; podobu určuje `type`.",
    demo: `<input type="text" value="text" aria-label="Meno">`,
    attributes: [
      { name: "type", note: "text, email, number, date, checkbox, radio…" },
      { name: "name", note: "meno hodnoty pri odoslaní" },
      { name: "required", note: "povinné pole" },
    ],
  },
  {
    name: "textarea",
    group: "Formuláre",
    display: "inline-block",
    categories: CONTROL,
    purpose: "Pole na dlhší text s viacerými riadkami.",
    demo: `<textarea rows="2" aria-label="Správa">Správa</textarea>`,
  },
  {
    name: "select",
    group: "Formuláre",
    display: "inline-block",
    categories: CONTROL,
    purpose: "Rozbaľovací zoznam na výber z možností.",
    demo: `<select aria-label="Jazyk"><option>HTML</option><option>CSS</option></select>`,
  },
  {
    name: "option",
    group: "Formuláre",
    display: "block",
    categories: [],
    purpose: "Jedna možnosť v rozbaľovacom zozname `select`.",
    demo: `<select aria-label="Farba"><option>modrá</option></select>`,
  },
  {
    name: "button",
    group: "Formuláre",
    display: "inline-block",
    categories: CONTROL,
    purpose:
      "Tlačidlo, ktoré spustí akciu na stránke alebo odošle formulár.",
    demo: `<button type="button">Uložiť</button>`,
    attributes: [
      {
        name: "type",
        note: "`submit` (predvolené vo formulári), `button`, `reset`",
      },
    ],
  },
  {
    name: "fieldset",
    group: "Formuláre",
    display: "block",
    categories: FLOW,
    purpose: "Orámovaná skupina polí, ktoré patria k sebe.",
    demo: `<fieldset><legend>Doprava</legend><label><input type="radio"> Pošta</label></fieldset>`,
  },
  {
    name: "legend",
    group: "Formuláre",
    display: "block",
    categories: [],
    purpose: "Názov skupiny polí, zobrazí sa v ráme `fieldset`.",
    demo: `<fieldset><legend>Platba</legend><label><input type="radio"> Kartou</label></fieldset>`,
  },

  // Sémantika
  {
    name: "header",
    group: "Sémantika",
    display: "block",
    categories: FLOW,
    purpose: "Úvod stránky alebo časti: nadpis, logo, navigácia.",
    demo: `<header>Hlavička</header>`,
    use: "Nesmie byť vo `footer`, `address` ani v inom `header`.",
  },
  {
    name: "nav",
    group: "Sémantika",
    display: "block",
    categories: ["flow", "sectioning"],
    purpose: "Blok hlavných navigačných odkazov.",
    demo: `<nav><a href="#ukazka">Domov</a></nav>`,
  },
  {
    name: "main",
    group: "Sémantika",
    display: "block",
    categories: FLOW,
    purpose: "Hlavný obsah stránky.",
    demo: `<main>Hlavný obsah</main>`,
    use: "Na stránke smie byť zobrazený iba jeden.",
  },
  {
    name: "article",
    group: "Sémantika",
    display: "block",
    categories: ["flow", "sectioning"],
    purpose: "Samostatný celok: článok, príspevok, komentár.",
    demo: `<article><h3>Správa</h3>Text.</article>`,
    use: "Ak by obsah dával zmysel aj sám na inej stránke, patrí do `article`.",
  },
  {
    name: "section",
    group: "Sémantika",
    display: "block",
    categories: ["flow", "sectioning"],
    purpose: "Tematická časť dokumentu, zvyčajne s nadpisom.",
    demo: `<section><h3>Kapitola</h3>Text.</section>`,
    use: "Nie je to `div` na štýlovanie.",
  },
  {
    name: "aside",
    group: "Sémantika",
    display: "block",
    categories: ["flow", "sectioning"],
    purpose:
      "Vedľajší obsah, ktorý s hlavným súvisí iba voľne, napríklad bočný panel.",
    demo: `<aside>Súvisiace odkazy</aside>`,
  },
  {
    name: "footer",
    group: "Sémantika",
    display: "block",
    categories: FLOW,
    purpose: "Päta stránky alebo časti: autor, kontakt, autorské práva.",
    demo: `<footer>© 2026</footer>`,
  },
  {
    name: "address",
    group: "Sémantika",
    display: "block",
    categories: FLOW,
    purpose: "Kontakt na autora stránky alebo článku.",
    demo: `<address>autor@example.com</address>`,
    use: "Nie je určený pre ľubovoľnú poštovú adresu.",
  },
  {
    name: "figure",
    group: "Sémantika",
    display: "block",
    categories: FLOW,
    purpose: "Obrázok, graf alebo kód s popisom, na ktorý text odkazuje.",
    demo: `<figure><img src="${pic}" width="80" height="48" alt="Sivý obdĺžnik s kruhom"><figcaption>Obr. 1</figcaption></figure>`,
  },
  {
    name: "figcaption",
    group: "Sémantika",
    display: "block",
    categories: [],
    purpose: "Popis obrázka, grafu alebo kódu v prvku `figure`.",
    demo: `<figure><figcaption>Výpis 1</figcaption><pre>a = 1</pre></figure>`,
  },
  {
    name: "details",
    group: "Sémantika",
    display: "block",
    categories: ["flow", "interactive"],
    purpose: "Obsah, ktorý sa kliknutím rozbalí a zbalí, bez JavaScriptu.",
    demo: `<details><summary>Viac</summary>Skrytý text.</details>`,
    attributes: [{ name: "open", note: "obsah je rozbalený" }],
  },
  {
    name: "summary",
    group: "Sémantika",
    display: "list-item",
    categories: [],
    purpose: "Viditeľný nadpis prvku `details`, na ktorý sa kliká.",
    demo: `<details><summary>Nápoveda</summary>Text.</details>`,
  },
])

/** Vybrané zastarané prvky zo štandardu: v nových stránkach ich nepoužívaj. */
export const zastarane: ObsoleteTag[] = [
  { name: "center", instead: "CSS `text-align` alebo flexbox" },
  { name: "font", instead: "CSS `font-family`, `font-size`, `color`" },
  { name: "big", instead: "CSS `font-size`" },
  { name: "tt", instead: "`code`, `kbd` alebo CSS `font-family`" },
  { name: "strike", instead: "`del` (úprava) alebo `s` (už neplatí)" },
  { name: "acronym", instead: "`abbr`" },
  { name: "dir", instead: "`ul`" },
  { name: "frame, frameset", instead: "`iframe` a CSS" },
  { name: "marquee, blink", instead: "CSS animácia" },
  { name: "applet", instead: "`embed` alebo `object`" },
]
