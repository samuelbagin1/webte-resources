<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# Mapa lekcií

Cesty sa pripájajú za `BASE_URL` zo `SKILL.md`.

## 0. Úvod ([uvod.md](uvod.md))

Ako prehliadač načíta stránku a čo v nej robia HTML, CSS a JavaScript.

- **Ako funguje web** `/uvod/ako-funguje-web/`: Čo v stránke robí HTML, CSS a JavaScript a čo sa stane, keď jednu vrstvu vypneš
  Tagy: web, html, css, javascript · prednáška 1

## 1. HTML ([html.md](html.md))

Kostra dokumentu, prvky a ich význam pre prehliadač a čítačku obrazovky.

- **Kostra dokumentu** `/html/kostra/`: Z čoho sa skladá HTML dokument a na čo sú header, nav, main, section, footer, div a span
  Tagy: html, kostra, semantika, pristupnost · prednáška 1
- **Atlas HTML tagov** `/html/atlas-tagov/`: Bežné tagy na jednom mieste, každý so živou ukážkou a predvoleným štýlom, ktorý mu dá prehliadač
  Tagy: html, tagy, atribúty · prednáška 1

## 2. CSS ([css.md](css.md))

Kaskádové štýly: výber prvkov, box model, rozloženie a vzhľad stránky.

- **Anatómia pravidla a pripojenie CSS** `/css/anatomia/`: Z čoho sa skladá CSS pravidlo a kam ho zapísať
  Tagy: css, tailwind · prednáška 2
- **Selektory** `/css/selektory/`: Ktoré prvky stránky vyberie selektor, ukázané v náhľade aj v strome prvkov
  Tagy: css, selektory · prednáška 2, 3
- **Špecificita, kaskáda a dedičnosť** `/css/specificita/`: Ktorá deklarácia vyhrá, keď viac pravidiel nastavuje tú istú vlastnosť, a odkiaľ prvok berie hodnotu, keď ju nenastaví žiadne
  Tagy: css, selektory, kaskada, dedicnost · prednáška 2, 3
- **Box model** `/css/box-model/`: Ako width, padding, border, margin a box-sizing menia veľkosť prvku a ako display určuje, či zaberie celý riadok
  Tagy: css, rozlozenie, display · prednáška 2
- **Text pred CSS a po ňom** `/css/text/`: Ako textové vlastnosti postupne menia neštýlovaný HTML článok, ako fungujú stavy odkazu a čím sa líšia jednotky px, rem a em
  Tagy: css, text · prednáška 1, 2
- **Tabuľka** `/css/tabulka/`: Ako sa HTML tabuľka mení pridávaním CSS vlastností riadok po riadku
  Tagy: css · prednáška 2
- **Layout** `/css/layout/`: Ako float a position posúvajú prvky mimo bežného toku stránky
  Tagy: css · prednáška 2, 3
- **Flexbox** `/css/flexbox/`: Ako vlastnosti flex kontajnera a položiek rozmiestnia prvky v jednom smere
  Tagy: css · prednáška 3
- **Grid a responzivita** `/css/grid/`: Ako grid rozdelí stránku na riadky a stĺpce a ako media queries menia rozloženie podľa šírky
  Tagy: css · prednáška 3, 11

## 3. Prehliadač a DOM ([dom.md](dom.md))

Ako prehliadač vytvorí dokument a ako JavaScript číta a mení jeho uzly.

- **Od HTML k pixelom** `/dom/od-html-k-pixelom/`: Ako prehliadač vykreslí HTML a CSS a čo sa stane, keď prvok skryješ
  Tagy: dom, cssom, layout, paint, aria, pristupnost · prednáška 3
- **Čo je DOM** `/dom/co-je-dom/`: Ako HTML parser zostaví strom uzlov a ktoré prvky doplní sám
  Tagy: dom, html, parser · prednáška 6, 4
- **Navigácia v strome: Node vs Element** `/dom/navigacia/`: Ktoré navigačné vlastnosti vracajú všetky typy uzlov a ktoré vyberajú iba prvky
  Tagy: dom, node, element, navigacia, prototyp, rozhrania · prednáška 6
- **Hľadanie prvkov** `/dom/hladanie/`: Ako vybrať prvok podľa identifikátora, triedy, značky alebo CSS selektora a čo vráti každá metóda
  Tagy: dom, selektory, kolekcie, nodelist · prednáška 6
- **Tvorba, vkladanie, odstraňovanie** `/dom/tvorba/`: Ako DOM metódy vytvoria, pripoja, presunú alebo odpoja uzly a kedy sa vstup spracuje ako HTML
  Tagy: dom, innerhtml, textcontent, xss · prednáška 6
- **Udalosti** `/dom/udalosti/`: Ktoré poslucháče sa spustia, v akom poradí a aké hodnoty nesie objekt udalosti
  Tagy: dom, event, capture, bubble, delegovanie · prednáška 6, 7, 4
- **Memory leaks** `/dom/memory-leaks/`: Prečo objekt s cestou odkazov od koreňa ostáva v pamäti a ako takú cestu nechajú štyri časté chyby
  Tagy: dom, javascript, pamat, garbage-collection, devtools · prednáška 4

## 4. JavaScript ([javascript.md](javascript.md))

Čo JavaScript kopíruje, v akom poradí vykonáva kód a ako načíta a uloží dáta.

- **Kópie a referencie** `/javascript/kopie/`: Čo sa pri priradení a kopírovaní skopíruje, hodnota alebo odkaz na ten istý objekt
  Tagy: javascript, referencie, kopia, const, structuredClone · prednáška 5
- **Event loop** `/javascript/event-loop/`: Kam putuje každý kus asynchrónneho kódu a prečo z toho vyjde dané poradie výpisov
  Tagy: javascript, event-loop, microtask, task, web-worker · prednáška 7, 4, 9
- **Callback → Promise → async/await** `/javascript/promise-async/`: Ten istý asynchrónny postup zapísaný tromi spôsobmi a ako Promise mení stav a posiela hodnoty ďalej
  Tagy: javascript, callback, promise, async, await · prednáška 7, 8
- **Fetch, AJAX a Axios** `/javascript/fetch/`: Čo sa deje na sieti a v kóde pri načítaní dát a ako sa dáta dostanú do stránky
  Tagy: javascript, fetch, ajax, xhr, jquery, axios, json, xml · prednáška 8
- **Cookies, localStorage, sessionStorage** `/javascript/uloziska/`: Kam sa hodnota zapíše, ako dlho tam vydrží, kto ju vidí a či sa posiela na server
  Tagy: javascript, cookies, localstorage, sessionstorage, storage · prednáška 9

## 5. Grafika ([grafika.md](grafika.md))

Ako sa kreslí cez SVG a canvas a ako volania 2D kontextu menia cestu, pixely a súradnicovú sústavu.

- **SVG vs Canvas** `/grafika/svg-vs-canvas/`: Ten istý kruh v SVG a na canvase a čo z toho vyplýva pre posun, klik, DOM, zoom a výkon
  Tagy: svg, canvas, grafika, dom · prednáška 11
- **Kreslíme na canvas** `/grafika/kreslime-na-canvas/`: Ktoré volanie 2D kontextu posunie pero, pridá časť cesty a ktoré naozaj zmení pixely
  Tagy: canvas, grafika, javascript · prednáška 11
