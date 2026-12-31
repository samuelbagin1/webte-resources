# 0012 · Obmedzená DOM konzola a inertný vstup

Dátum: 2026-12-22 · Stav: prijaté, lekcia 3.6 ho už nepoužíva ([0050](0050-vyradenie-innerhtml.md))

## Kontext

Lekcia tvorby uzlov potrebuje vykonať študentský zápis v skutočnom DOM. Iframe s `sandbox="allow-scripts"` má nepriehľadný origin, ale môže zdieľať vlákno s rodičom. Nekonečný cyklus môže zablokovať aj rodičovský časovač určený na obnovu iframe.

## Zvážené možnosti

- Ľubovoľný JavaScript v iframe by sprístupnil všetky DOM API. Časovač v rodičovi nedokáže garantovať prerušenie a sandbox sám neblokuje všetky sieťové prístupy.
- Worker by sa dal ukončiť samostatne. Priamy prístup k DOM dokumentu nemá, preto by aj tak potreboval ohraničené rozhranie na vykonanie operácií v iframe.
- Interpretácia malej množiny príkazov sprístupní natívne DOM operácie s predvídateľným množstvom práce.

## Rozhodnutie

Mini konzola interpretuje jeden príkaz na odoslanie. Správa `dom-command` je obmedzená na 2 048 znakov a aktívne prehratie s `lab: "console"`. Iframe vykoná iba `createElement` pre krátky zoznam pasívnych prvkov, priradenie `textContent`, pripojenie do `body` a odpojenie vlastného uzla. Má nanajvýš 24 premenných. Pre reťazce použije `JSON.parse` a zmenu uzlov odčíta rovnaký mechanizmus ako pri ostatných DOM scénach.

Scéna XSS ukazuje nebezpečné priradenie ako komentár v paneli kódu. Vykonateľná náhrada parsuje najviac 512 znakov do obsahu odpojeného `template`. Žiadny uzol z neho neadoptuje, neklonuje ani nepridáva do živého stromu. Prehliadač tak nevykoná skripty, obsluhy ani navigáciu a nenačíta zdroje z obsahu. Panel ukazuje konkrétny atribút `onerror` a vysvetľuje podmienené správanie skutočnej stránky. Režim `textContent` vloží pôvodné znaky doslova. [Bezpečnostné poznámky k `innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML#security_considerations). [Správanie obsahu `template`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/template).

## Dôsledky

- Kód scenára je dôveryhodný zdroj lekcie. Študentský vstup ide do inej cesty vykonania a nemôže dodať výraz, cyklus, funkciu, URL ani volanie sieťového API.
- Pri zmene alebo obnovení kroku zanikne stav konzoly aj uzly, ktoré drží.
- Ukážka výslovne odčítava počet zápisov do pripojeného rodiča. Meranie nevykonáva pozorovanie layoutu.
- Vrstva udalostí sleduje registrácie cez `addEventListener` a `removeEventListener` v iframe scény. Záznam volania vzniká počas distribúcie udalosti, keď je dostupné `currentTarget` a celá cesta. Atribúty `onclick` do počtu registrácií nepatria.

## Súvisiace

- [0011 · Prehratie DOM scény a zobrazenie stromu](0011-dom-prehratie.md)
- [DOM scény](../obsah.md#dom-scény)
