# 0032 · Zamrznutie stránky: porovnávacia tabuľka namiesto FPS

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Scéna B lekcie 4.3 mala podľa [PLAN.md](../../PLAN.md) tri tlačidlá a `FpsMeter`. Nebolo z nej jasné, čo má čitateľ sledovať: tlačidlá vyzerali ako tri nesúvisiace akcie, graf FPS sa po zamrznutí rýchlo vrátil na bežnú hodnotu a ďalší beh prepísal predošlý výsledok.

## Zvážené možnosti

- **A. Scénu zmazať.** Lekcia by stratila jediné miesto, kde si čitateľ zamrznutie vyskúša.
- **B. Iba doplniť text.** Výsledky by sa stále nedali porovnať.
- **C. Prepínač spôsobu, jedno tlačidlo a tabuľka výsledkov.**

## Rozhodnutie

C. Tabuľka drží posledný výsledok každého spôsobu: najdlhší čas bez novej snímky, najdlhšie čakanie kliku a trvanie výpočtu. Konzola pod tlačidlami ukazuje poradie výpisov `klik` a `hotovo` posledného behu. Rátajú sa iba kliky a snímky, ktoré zasahujú do výpočtu.

## Dôsledky

- `FreezeDemo` nemá panel „Čo sa zmenilo“, jeho úlohu má tabuľka.
- `FpsMeter` ostáva pre meranie bodov v lekcii 5.1.
