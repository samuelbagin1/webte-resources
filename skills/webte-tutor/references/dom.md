<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# Prehliadač a DOM

## Od HTML k pixelom

- Cesta: `/dom/od-html-k-pixelom/`
- Popis: Ako prehliadač vykreslí HTML a CSS a ako skrývanie a ARIA ovplyvňujú prístupnosť
- Tagy: dom, cssom, layout, paint, aria, pristupnost
- Pojmy (glosar.md): ARIA, CSSOM, layout, paint, render tree

### Zhrnutie

- DOM obsahuje uzly dokumentu. CSSOM sprístupňuje spracované CSS pravidlá.
- Layout určuje polohu a rozmery boxov. Paint pripraví ich vizuálny obsah.
- `display: none` a bežný atribút `hidden` v tejto ukážke vyradia prvok z layoutu. `visibility: hidden` mu miesto ponechá.
- Natívny `button` má rolu, fokus aj klávesovú aktiváciu. Atribúty ARIA opisujú sémantiku alebo stav.

### Scény a kroky

#### Od zdroja k vykresleniu

1. HTML → DOM `/dom/od-html-k-pixelom/#krok-a-1`
2. CSS → CSSOM `/dom/od-html-k-pixelom/#krok-a-2`
3. Render tree `/dom/od-html-k-pixelom/#krok-a-3`
4. Layout `/dom/od-html-k-pixelom/#krok-a-4`
5. Paint `/dom/od-html-k-pixelom/#krok-a-5`

#### ARIA a klávesnica

1. Klikateľný div `/dom/od-html-k-pixelom/#krok-c-1`
2. Pridaj rolu `/dom/od-html-k-pixelom/#krok-c-2`
3. Pridaj fokus `/dom/od-html-k-pixelom/#krok-c-3`
4. Pomenuj tlačidlo `/dom/od-html-k-pixelom/#krok-c-4`
5. Oznám stav `/dom/od-html-k-pixelom/#krok-c-5`
6. Použi button `/dom/od-html-k-pixelom/#krok-c-6`

## Čo je DOM

- Cesta: `/dom/co-je-dom/`
- Popis: Ako HTML parser zostaví strom uzlov a ktoré prvky doplní sám
- Tagy: dom, html, parser
- Pojmy (glosar.md): DOM, parser

### Zhrnutie

- HTML je zdrojový text a DOM je strom objektov vytvorený jeho spracovaním.
- Parser môže implicitne ukončiť odsek a doplniť prvky `html`, `head`, `body` alebo `tbody`.
- Aktuálne rozhrania opisuje WHATWG DOM Standard.

### Scény a kroky

#### Parser krok po kroku

1. Koreň dokumentu `/dom/co-je-dom/#krok-a-1`
2. Hlavička a titul `/dom/co-je-dom/#krok-a-2`
3. Telo a odsek `/dom/co-je-dom/#krok-a-3`
4. Implicitné ukončenie odseku `/dom/co-je-dom/#krok-a-4`
5. Doplnené tbody `/dom/co-je-dom/#krok-a-5`
6. Výsledný dokument `/dom/co-je-dom/#krok-a-6`

#### Dokument bez značiek kostry

1. Hlavička z kontextu `/dom/co-je-dom/#krok-b-1`
2. Telo z kontextu `/dom/co-je-dom/#krok-b-2`
3. Uzol komentára `/dom/co-je-dom/#krok-b-3`
4. Druhý prvok v tele `/dom/co-je-dom/#krok-b-4`

## Navigácia v strome: Node vs Element

- Cesta: `/dom/navigacia/`
- Popis: Ktoré navigačné vlastnosti vracajú všetky typy uzlov a ktoré vyberajú iba prvky
- Tagy: dom, node, element, navigacia, prototyp, rozhrania
- Pojmy (glosar.md): prototyp, textový uzol, uzol

### Zhrnutie

- `firstChild` a `nextSibling` môžu vrátiť textové uzly vrátane odsadenia.
- `firstElementChild` a `nextElementSibling` vyberajú iba prvky.
- `childNodes` je živý `NodeList` a `children` je živá `HTMLCollection` prvkov.
- Doctype je uzol dokumentu. Na prístup ku koreňu použi `document.documentElement`.
- Textový uzol má rozhranie `Node`, ale nie `Element`, preto nemá `classList`.

### Scény a kroky

#### Navigácia po uzloch

1. Prvé dieťa dokumentu `/dom/navigacia/#krok-a-1`
2. Posledné dieťa html `/dom/navigacia/#krok-a-2`
3. Prvé dieťa body `/dom/navigacia/#krok-a-3`
4. Prvé dieťa odseku `/dom/navigacia/#krok-a-4`
5. Druhé dieťa odseku `/dom/navigacia/#krok-a-5`

#### Biele znaky a navigácia po prvkoch

1. Dokument s doctype `/dom/navigacia/#krok-b-1`
2. firstChild `/dom/navigacia/#krok-b-2`
3. firstElementChild `/dom/navigacia/#krok-b-3`
4. Deti a súrodenci `/dom/navigacia/#krok-b-4`

#### Rozhrania prvku a textu

1. Vrstvy prvku `/dom/navigacia/#krok-c-1`
2. Vrstvy textového uzla `/dom/navigacia/#krok-c-2`

## Hľadanie prvkov

- Cesta: `/dom/hladanie/`
- Popis: Ako vybrať prvok podľa identifikátora, triedy, značky alebo CSS selektora a čo vráti každá metóda
- Tagy: dom, selektory, kolekcie, nodelist
- Pojmy (glosar.md): živá kolekcia

### Zhrnutie

- `getElementById` hľadá podľa identifikátora a `querySelector` vráti prvú zhodu CSS selektora.
- `getElementsByClassName` a `getElementsByTagName` vracajú živú `HTMLCollection`.
- `querySelectorAll` vráti statický `NodeList`. `childNodes` je živý `NodeList`.
- Výber jedného chýbajúceho prvku dá `null`; viacprvkový výber bez zhody dá kolekciu s dĺžkou 0.

### Scény a kroky

#### Metódy hľadania prvkov

1. getElementById `/dom/hladanie/#krok-a-1`
2. getElementsByClassName `/dom/hladanie/#krok-a-2`
3. getElementsByTagName `/dom/hladanie/#krok-a-3`
4. querySelector `/dom/hladanie/#krok-a-4`
5. querySelectorAll `/dom/hladanie/#krok-a-5`
6. Živá a statická kolekcia `/dom/hladanie/#krok-a-6`
7. Chýbajúci prvok `/dom/hladanie/#krok-a-7`

## Tvorba, vkladanie, odstraňovanie

- Cesta: `/dom/tvorba/`
- Popis: Ako DOM metódy vytvoria, pripoja, presunú alebo odpoja uzly a kedy sa vstup spracuje ako HTML
- Tagy: dom, innerhtml, textcontent, xss
- Pojmy (glosar.md): innerHTML, textContent, XSS

### Zhrnutie

- `createElement` vytvorí odpojený prvok a `appendChild` ho pripojí.
- `insertBefore` môže premiestniť existujúci uzol. `removeChild` vráti odpojený uzol.
- `innerHTML` spracuje značky, kým `textContent` uloží text.

### Scény a kroky

#### Operácie s uzlami

1. Vyber telo dokumentu `/dom/tvorba/#krok-a-1`
2. Odpoj druhý odsek `/dom/tvorba/#krok-a-2`
3. Vytvor čiaru `/dom/tvorba/#krok-a-3`
4. Pripoj čiaru `/dom/tvorba/#krok-a-4`
5. Presuň čiaru pred odsek `/dom/tvorba/#krok-a-5`
6. Zmeň zdroj obrázka `/dom/tvorba/#krok-a-6`

#### innerHTML a DOM API

1. Vytvor div `/dom/tvorba/#krok-b-1`
2. Pridaj text `/dom/tvorba/#krok-b-2`
3. Pridaj odkaz `/dom/tvorba/#krok-b-3`
4. Pripoj obsluhu `/dom/tvorba/#krok-b-4`

#### Inertné HTML a textContent

1. Prečítaj vstup `/dom/tvorba/#krok-c-1`
2. Vlož pevný testovací script `/dom/tvorba/#krok-c-2`
3. Rozpoznaj atribút onerror `/dom/tvorba/#krok-c-3`
4. Vlož iba text `/dom/tvorba/#krok-c-4`

## Udalosti

- Cesta: `/dom/udalosti/`
- Popis: Ktoré poslucháče sa spustia, v akom poradí a aké hodnoty nesie objekt udalosti
- Tagy: dom, event, capture, bubble, delegovanie
- Pojmy (glosar.md): bublanie, delegovanie udalostí, poslucháč udalosti

### Zhrnutie

- `removeEventListener` porovná typ udalosti, identitu poslucháča a hodnotu `capture`.
- Jeden `AbortSignal` môže zrušiť viac registrácií.
- `eventPhase` označuje fázu počas volania poslucháča. `composedPath()` vtedy vráti cestu udalosti.
- Pri delegovaní poslucháč predka využije bublanie udalosti aj z nových detí.

### Scény a kroky

#### Poslucháči a objekt udalosti

1. Pridaj poslucháča `/dom/udalosti/#krok-a-1`
2. Prečítaj objekt udalosti `/dom/udalosti/#krok-a-2`
3. Odstránenie inej funkcie `/dom/udalosti/#krok-a-3`
4. Odstráň registrovanú funkciu `/dom/udalosti/#krok-a-4`
5. Pridaj spoločný signál `/dom/udalosti/#krok-a-5`
6. Zruš poslucháčov naraz `/dom/udalosti/#krok-a-6`
7. Vyšli vlastnú udalosť `/dom/udalosti/#krok-a-7`

#### Cesta a delegovanie udalosti

1. Zachytávanie na predkovi `/dom/udalosti/#krok-b-1`
2. Poslucháč v cieli `/dom/udalosti/#krok-b-2`
3. Bublanie k predkom `/dom/udalosti/#krok-b-3`
4. Zastav šírenie v cieli `/dom/udalosti/#krok-b-4`
5. Deleguj kliknutia na ul `/dom/udalosti/#krok-b-5`
6. Pridaj novú položku `/dom/udalosti/#krok-b-6`

## Memory leaks

- Cesta: `/dom/memory-leaks/`
- Popis: Prečo objekt s cestou odkazov od koreňa ostáva v pamäti a ako takú cestu nechajú štyri časté chyby
- Tagy: dom, javascript, pamat, garbage-collection, devtools
- Pojmy (glosar.md): closure, garbage collection, memory leak

### Zhrnutie

- GC smie uvoľniť iba objekt nedosiahnuteľný od koreňov. Cyklus bez cesty od koreňa uvoľniť smie.
- Poslucháč na `window` zruš, napríklad cez `AbortController`.
- Interval zruš cez `clearInterval`.
- Odstránené prvky nedrž v poliach a premenných; údaje k nim ulož do `WeakMap`.
- Premenné deklaruj cez `let` a `const`; prísny režim a moduly zápis bez deklarácie odmietnu.

### Scény a kroky

#### Dosiahnuteľnosť od koreňa

1. Objekty vo window `/dom/memory-leaks/#krok-a-1`
2. Dve premenné `/dom/memory-leaks/#krok-a-2`
3. Vzájomné odkazy `/dom/memory-leaks/#krok-a-3`
4. Zruš odkaz na user `/dom/memory-leaks/#krok-a-4`
5. Zruš a aj b `/dom/memory-leaks/#krok-a-5`
6. Mark: označ dosiahnuteľné `/dom/memory-leaks/#krok-a-6`
7. Sweep: uvoľni ostatné `/dom/memory-leaks/#krok-a-7`
