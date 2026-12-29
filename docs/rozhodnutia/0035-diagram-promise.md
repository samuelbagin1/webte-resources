# 0035 · Promise: funkcia s výsledkom a diagram cesty

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Karta v lekcii 4.4 mala tlačidlá `resolve` a `reject`. Kód ich preto vyťahoval z Promise do vonkajších premenných, čo sa v praxi nerobí a zakrývalo to, na čo Promise slúži.

## Rozhodnutie

Kód používa funkciu `nacitaj` ako scéna A, tentoraz s Promise. Prepínač zvolí úspech alebo chybu a zdroje sa líšia iba jedným riadkom. Cesta sa dá prehrať aj krokovať, preto sú kroky napísané vopred; ich výpisy a riadky test porovná s behom zdroja. Diagram ukazuje celú cestu a pod kódom je konzola.

## Dôsledky

- Farbu dostane celá cesta naraz po `.finally`. Priebežné zafarbenie `fulfilled` vyzeralo ako koniec.
- Pokus s druhým volaním `resolve` v ukážke nie je; pravidlo je v popise a v kvíze.
- Karta nemá panel „Čo sa zmenilo“, jeho úlohu má diagram a konzola.
- `RunConsole` je spoločná pre `PromiseCard` a `FreezeDemo`.
