<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# Mapa lekcií

Cesty sa pripájajú za `BASE_URL` zo `SKILL.md`.

## 0. Úvod ([uvod.md](uvod.md))

Ako prehliadač načíta stránku a čo v nej robia HTML, CSS a JavaScript.

- **Ako funguje web** `/uvod/ako-funguje-web/`: Od zadania URL po vykreslenie stránky a reakciu na kliknutie
  Tagy: web, http, html, css, javascript · prednáška 1

## 1. HTML ([html.md](html.md))

Kostra dokumentu, prvky a ich význam pre prehliadač a čítačku obrazovky.

- **Kostra dokumentu a blokové prvky** `/html/kostra/`: Ako vzniká HTML dokument a ako display určuje, či prvok zaberie celý riadok, alebo tečie v texte
  Tagy: html, display, kostra · prednáška 1
- **Sémantické tagy a stavebnica** `/html/semantika/`: Výmena div za významové prvky nezmení vzhľad, ale zmení, čo o stránke vie prehliadač a čítačka
  Tagy: html, semantika, pristupnost · prednáška 1
- **Atlas HTML tagov** `/html/atlas-tagov/`: Bežné tagy na jednom mieste, každý so živou ukážkou a predvoleným štýlom, ktorý mu dá prehliadač
  Tagy: html, tagy, atribúty · prednáška 1

## 2. CSS ([css.md](css.md))

Kaskádové štýly: výber prvkov, box model, rozloženie a vzhľad stránky.

- **Anatómia pravidla, pripojenie CSS a Tailwind** `/css/anatomia/`: Z čoho sa skladá CSS pravidlo, kam ho zapísať a čo vytvorí trieda v Tailwinde
  Tagy: css, tailwind · prednáška 2, 11
- **Selektory** `/css/selektory/`: Ktoré prvky stránky vyberie selektor, ukázané v náhľade aj v strome prvkov
  Tagy: css, selektory · prednáška 2, 3
- **Dedičnosť, hromadná a kontextová deklarácia** `/css/dedicnost/`: Ktoré hodnoty sa šíria z rodiča na potomkov a ako čiarka a medzera v selektore menia výber prvkov
  Tagy: css, selektory · prednáška 2
- **Špecificita a kaskáda** `/css/specificita/`: Ktorá deklarácia vyhrá, keď viac pravidiel nastavuje tú istú vlastnosť toho istého prvku
  Tagy: css, selektory, kaskada · prednáška 3
- **Box model** `/css/box-model/`: Ako width, padding, border, margin a box-sizing menia veľkosť prvku a priestor okolo neho
  Tagy: css, rozlozenie · prednáška 2
- **Text pred CSS a po ňom** `/css/text/`: Ako textové vlastnosti postupne menia neštýlovaný HTML článok, odkazy a blok kódu
  Tagy: css, text · prednáška 1, 2
- **Tabuľka krok po kroku** `/css/tabulka/`: Ako sa HTML tabuľka mení pridávaním CSS vlastností riadok po riadku
  Tagy: css · prednáška 2
- **Layout kedysi a dnes** `/css/layout/`: Ako sa rozloženie stránky stavalo tabuľkami, pozíciovaním a floatmi a ako dnes flexboxom a gridom
  Tagy: css · prednáška 3
- **Flexbox** `/css/flexbox/`: Ako vlastnosti flex kontajnera a položiek rozmiestnia prvky v jednom smere
  Tagy: css · prednáška 3
- **Grid a responzivita** `/css/grid/`: Ako grid rozdelí stránku na riadky a stĺpce a ako media queries menia rozloženie podľa šírky
  Tagy: css · prednáška 3, 11

## 3. Prehliadač a DOM ([dom.md](dom.md))

Ako prehliadač vytvorí dokument a ako JavaScript číta a mení jeho uzly.

- **Od HTML k pixelom** `/dom/od-html-k-pixelom/`: Ako prehliadač vykreslí HTML a CSS a ako skrývanie a ARIA ovplyvňujú prístupnosť
  Tagy: dom, cssom, layout, paint, aria, pristupnost · prednáška 3, 8
- **Čo je DOM a jeho história** `/dom/co-je-dom/`: Ako HTML parser zostaví strom uzlov a ako sa vyvíjal prístup k prvkom dokumentu
  Tagy: dom, html, parser, historia · prednáška 6, 4
- **Navigácia v strome: Node vs Element** `/dom/navigacia/`: Ktoré navigačné vlastnosti vracajú všetky typy uzlov a ktoré vyberajú iba prvky
  Tagy: dom, node, element, navigacia · prednáška 6
- **Hierarchia rozhraní** `/dom/hierarchia/`: V ktorej vrstve prototypov vznikajú metódy a vlastnosti tlačidla, iných prvkov a textového uzla
  Tagy: dom, prototyp, rozhrania · prednáška 6
- **Hľadanie prvkov** `/dom/hladanie/`: Ako vybrať prvok podľa identifikátora, triedy, značky alebo CSS selektora a čo vráti každá metóda
  Tagy: dom, selektory, kolekcie, nodelist · prednáška 6
- **Tvorba, vkladanie, odstraňovanie** `/dom/tvorba/`: Ako DOM metódy vytvoria, pripoja, presunú alebo odpoja uzly a kedy sa vstup spracuje ako HTML
  Tagy: dom, innerhtml, textcontent, documentfragment, xss · prednáška 6
- **Udalosti** `/dom/udalosti/`: Ktoré poslucháče sa spustia, v akom poradí a aké hodnoty nesie objekt udalosti
  Tagy: dom, event, capture, bubble, delegovanie · prednáška 6, 7, 4
- **Memory leaks** `/dom/memory-leaks/`: Prečo objekt s cestou odkazov od koreňa ostáva v pamäti a ako takú cestu nechajú štyri časté chyby
  Tagy: dom, javascript, pamat, garbage-collection, devtools · prednáška 4

## 4. JavaScript ([javascript.md](javascript.md))

Čo JavaScript kopíruje, kde hľadá premenné, v akom poradí vykonáva kód a ako načíta a uloží dáta.

- **Kópie a referencie** `/javascript/kopie/`: Čo sa pri priradení a kopírovaní skopíruje, hodnota alebo odkaz na ten istý objekt
  Tagy: javascript, referencie, kopia, const, structuredClone · prednáška 5
- **Scope a closures** `/javascript/scope/`: Kde JavaScript hľadá premennú a prečo funkcia vidí premenné funkcie, v ktorej vznikla
  Tagy: javascript, scope, closure, var, let, const, tdz · prednáška 5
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
