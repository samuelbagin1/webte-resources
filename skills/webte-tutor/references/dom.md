<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# Prehliadač a DOM

## Od HTML k pixelom

- Cesta: `/dom/od-html-k-pixelom/`
- Popis: Ako prehliadač vykreslí HTML a CSS a čo sa stane, keď prvok skryješ
- Tagy: dom, cssom, layout, paint, aria, pristupnost
- Pojmy (glosar.md): ARIA, CSSOM, layout, paint, render tree

### Zhrnutie

- DOM obsahuje uzly dokumentu. CSSOM sprístupňuje spracované CSS pravidlá.
- Layout určuje polohu a rozmery boxov, paint ich kreslí. Zmena farby zopakuje iba paint, zmena šírky aj layout.
- `display: none` a bežný atribút `hidden` v tejto ukážke vyradia prvok z layoutu. `visibility: hidden` mu miesto ponechá.
- `opacity: 0` prvok iba spriehľadní, klikať naň sa dá ďalej. `aria-hidden="true"` ho skryje iba pred čítačkou.

### Scény a kroky

#### Od zdroja k vykresleniu

1. HTML → DOM `/dom/od-html-k-pixelom/#krok-a-1`
2. CSS → CSSOM `/dom/od-html-k-pixelom/#krok-a-2`
3. Render tree `/dom/od-html-k-pixelom/#krok-a-3`
4. Layout `/dom/od-html-k-pixelom/#krok-a-4`
5. Paint `/dom/od-html-k-pixelom/#krok-a-5`

## Čo je DOM

- Cesta: `/dom/co-je-dom/`
- Popis: Ako zo zdroja HTML vznikne strom uzlov a čo v ňom je uzlom
- Tagy: dom, html, parser
- Pojmy (glosar.md): DOM, parser, textový uzol, uzol

### Zhrnutie

- HTML je zdrojový text a DOM je strom objektov vytvorený jeho spracovaním.
- Uzlom je každý prvok, text aj komentár. Strom dokumentu začína v `document`.
- Aktuálne rozhrania opisuje WHATWG DOM Standard.

## Hľadanie prvkov

- Cesta: `/dom/hladanie/`
- Popis: Ako vybrať prvok podľa identifikátora, triedy, značky alebo CSS selektora a čo vráti každá metóda
- Tagy: dom, selektory, kolekcie, nodelist
- Pojmy (glosar.md): živá kolekcia

### Zhrnutie

- `querySelector` a `querySelectorAll` berú CSS selektor, `getElementById` a `getElementsBy…` iba holý názov bez bodky a `#`.
- `getElementsByClassName` a `getElementsByTagName` vracajú živú `HTMLCollection`, `querySelectorAll` statický `NodeList`.
- Keď sa nič nenájde, jeden prvok je `null` a kolekcia má dĺžku 0.
- Čítanie vlastnosti z `null` skončí chybou `TypeError`, zápis `?.` jej predíde.

### Scény a kroky

#### Metódy hľadania prvkov

1. getElementById `/dom/hladanie/#krok-a-1`
2. getElementsByClassName `/dom/hladanie/#krok-a-2`
3. getElementsByTagName `/dom/hladanie/#krok-a-3`
4. querySelector `/dom/hladanie/#krok-a-4`
5. querySelectorAll `/dom/hladanie/#krok-a-5`
6. Živá a statická kolekcia `/dom/hladanie/#krok-a-6`

## Tvorba, vkladanie, odstraňovanie

- Cesta: `/dom/tvorba/`
- Popis: Ako JavaScript vytvorí prvok, vloží ho na stránku, presunie ho a odstráni
- Tagy: dom, createelement, append, remove
- Pojmy (glosar.md): textContent

### Zhrnutie

- `createElement` vytvorí prvok mimo stránky, `append` alebo `prepend` ho na ňu vloží.
- Vloženie prvku, ktorý už na stránke je, ho presunie. Kópiu vytvorí až `cloneNode(true)`.
- `remove` prvok odstráni zo stránky, premenná ho drží ďalej.

### Scény a kroky

#### Zoznam úloh

1. Vytvor úlohu `/dom/tvorba/#krok-a-1`
2. Vlož ju na koniec `/dom/tvorba/#krok-a-2`
3. Presuň ju na začiatok `/dom/tvorba/#krok-a-3`
4. Vlož ju pred inú úlohu `/dom/tvorba/#krok-a-4`
5. Vytvor kópiu `/dom/tvorba/#krok-a-5`
6. Preškrtni pôvodnú úlohu `/dom/tvorba/#krok-a-6`
7. Odstráň pôvodnú úlohu `/dom/tvorba/#krok-a-7`
8. Pridávaj vlastné úlohy `/dom/tvorba/#krok-a-8`
9. Preškrtávaj a maž `/dom/tvorba/#krok-a-9`

## Udalosti

- Cesta: `/dom/udalosti/`
- Popis: Ako stránka reaguje na klikanie a písanie, kadiaľ udalosť prechádza a prečo stačí jeden poslucháč na celý zoznam
- Tagy: dom, event, preventdefault, bubble, delegovanie
- Pojmy (glosar.md): bublanie, delegovanie udalostí, poslucháč udalosti

### Zhrnutie

- `addEventListener` dostane názov udalosti a funkciu bez zátvoriek.
- `target` je prvok, na ktorom udalosť vznikla, `currentTarget` prvok, ktorého poslucháč beží.
- `preventDefault` zruší bežné správanie prehliadača, `stopPropagation` zastaví cestu udalosti.
- Udalosť po cieli bublá hore k rodičom. Vďaka tomu stačí na zoznam jeden poslucháč.

### Scény a kroky

#### Stránka, ktorá reaguje

1. Reaguj na kliknutie `/dom/udalosti/#krok-a-1`
2. Prečítaj, čo sa stalo `/dom/udalosti/#krok-a-2`
3. Reaguj na písanie `/dom/udalosti/#krok-a-3`
4. Zisti stlačenú klávesu `/dom/udalosti/#krok-a-4`
5. Zabráň bežnému správaniu `/dom/udalosti/#krok-a-5`
6. Odober poslucháča `/dom/udalosti/#krok-a-6`

#### Cesta udalosti

1. Poslucháč na tlačidle `/dom/udalosti/#krok-b-1`
2. Bublanie hore `/dom/udalosti/#krok-b-2`
3. target a currentTarget `/dom/udalosti/#krok-b-3`
4. Zachytávanie dole `/dom/udalosti/#krok-b-4`
5. Zastav udalosť `/dom/udalosti/#krok-b-5`

#### Delegovanie

1. Poslucháč na každej úlohe `/dom/udalosti/#krok-c-1`
2. Nová úloha nereaguje `/dom/udalosti/#krok-c-2`
3. Jeden poslucháč na zozname `/dom/udalosti/#krok-c-3`
