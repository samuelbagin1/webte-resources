# 0025 · Vizuálny smer: pokojná plocha, spoločný rám scény a karty lekcií

Dátum: 2026-12-22 · Stav: prijaté; šírku lekcie a rozloženie scény nahradil [ADR 0028](0028-rozlozenie-ukazky.md)

## Kontext

Vlastník projektu dodal snímky webu aiforui.dev v tmavom a svetlom režime ako vzor vzhľadu rozhrania. Preberá sa štýl, nie logo, ilustrácie, texty ani kód. Paleta z [ADR 0024](0024-paleta-modra-a-tepla-siva.md) ostáva. Pôvodný vzhľad mal deliace čiary medzi lištou, panelom a obsahom, scénu z viacerých samostatných boxov a stránky kapitol ako stĺpec kariet.

## Zvážené možnosti

- **A. Upraviť iba tokeny (farby, zaoblenie).** Rozloženie a počet boxov by ostali, podobnosť so vzorom by nevznikla.
- **B. Upraviť komponenty shadcn.** `components/ui` generuje CLI a ručné úpravy by prepísala ďalšia aktualizácia.
- **C. Upraviť rám stránky a lekcie, komponenty shadcn štýlovať zvonka.** Jedno miesto pre rám scény a hlavičku stránky.

## Rozhodnutie

C. Pravidlá sú v [dizajn.md](../dizajn.md#vzhľad-a-rozloženie).

Zámerné odchýlky od vzoru:

- Bočný panel má ikony kapitol a odsadené lekcie so zvislou čiarou. Tak rozhodol vlastník: kurz má štruktúru priečinkov a súborov.
- Lekcia má stĺpec 64 rem namiesto úzkeho, lebo vedľa seba stojí kód a výsledok.
- Chýba pravý stĺpec so súvisiacimi stránkami; web na to nemá údaje.
- Zvýraznenie kroku ostáva ako doteraz. Ostatné riadky sa nestlmujú nad rámec značiek v paneli kódu, lebo text musí mať kontrast 4,5 : 1.
- Domovská stránka nemá pohyblivý text na pozadí.

## Dôsledky

- Horná lišta je pevná. Ciele posunu majú `scroll-padding-top` z tokenu `--header-height`; E2E test odkazu na krok čaká scénu pod lištou, nie na hornom okraji okna.
- Vybrané pravidlá komponentov shadcn (tlačidlá, záložky) prepisuje `app/surfaces.css` cez `data-slot` a triedy. Po aktualizácii komponentov ich treba skontrolovať.
- Nová lekcia má na karte ikonu kapitoly, vlastná kresba je nepovinná ([obsah.md](../obsah.md#kresba-na-karte-lekcie)).
