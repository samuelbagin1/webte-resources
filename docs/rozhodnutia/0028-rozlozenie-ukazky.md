# 0028 · Ukážka: kód nad výsledkom, panel vysvetlenia a koniec otázok v krokoch

Dátum: 2026-12-28 · Stav: prijaté

## Kontext

Scéna mala výšku 576 px, kód vľavo a všetko ostatné vpravo. Náhľad stránky mal 240 px a delil sa o miesto s ovládačmi, zmenami, vysvetlením a otázkou. Vlastník projektu chce väčší blok, v ktorom je dobre vidieť kód aj vykreslenú stránku, a otázky z ukážok úplne odstrániť.

## Zvážené možnosti

- **A. Zväčšiť iba výšku.** Kód a náhľad by ostali v úzkych stĺpcoch a vysvetlenie by stále odsúval vizualizér.
- **B. Kód hore, výsledok dole, zmeny a vysvetlenie v úzkom paneli vpravo na celú výšku.**

## Rozhodnutie

B, pre všetky scény. Miery sú v [engine.md](../engine.md#scene). Lekcia má stĺpec 80 rem namiesto 64 rem; text ostáva na 42 rem.

DOM scéna má dva zdroje a veľa nástrojov. HTML a JavaScript sú preto vedľa seba, dole ostáva iba stránka a strom DOM, navigátor, konzoly aj objekt udalosti sú v širšom paneli vpravo nad zmenami.

Kroky scén nemajú otázky: pole `predict` a poradie `order` v úryvkoch neexistujú a krok ukáže výsledok hneď. PLAN.md s predpoveďami v krokoch počítal, toto je odchýlka. Ostáva kvíz „Over sa“, `OrderQuiz` v Udalostiach a `PredictCard` v Atlase HTML tagov, lebo nie sú súčasťou ukážky.

## Dôsledky

- Kód má na výšku menej miesta, preto sa pri zmene kroku sám posunie na zmenený riadok.
- Pri oknách nízkych okolo 800 px sa vyšší vizualizér pod náhľadom posúva vo výsledku. Zmeny a vysvetlenie sú vidieť vždy.
- Uložený pomer starého deliča sa nepoužije (nový kľúč `scene-rows`), lebo platil pre šírku.
- Agent cez `read_step` dostane zmeny a vysvetlenie každého kroku; atribút `data-predict-open` zanikol ([ADR 0019](0019-uzke-nastroje-webmcp.md)).
