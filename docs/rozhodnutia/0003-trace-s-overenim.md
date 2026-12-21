# 0003 · Scenáre ako trace overený spustením kódu

Dátum: 2026-12-21 · Stav: prijaté

## Kontext

Lekcie o asynchrónnom kóde (event loop, Promise, fetch) a o kópiách a referenciách potrebujú krokovať stav, ktorý sa nedá pozastaviť v reálnom behu. Vizualizácia nesmie klamať.

## Zvážené možnosti

- **A. Vopred napísané stavy (trace) overené testom.** Každý krok popisuje stav vizualizácie. Test kód naozaj spustí (Node `vm`) a porovná poradie výpisov s posledným krokom. Deterministické, krokuje sa aj dozadu.
- **B. Inštrumentácia skutočného behu.** Event loop sa nedá po krokoch pozastaviť, riešenie by bolo krehké a zložité.
- **C. Vložiť jsv9000.app.** Bez kontroly nad vzhľadom a krokmi. Môže byť iba odkaz „pozri aj“.

## Rozhodnutie

Variant A. Scenár je dátový opis krokov. Ku každému trace patrí funkcia `verify`, ktorú spustí test: vykoná kód lekcie a skontroluje, že trace zodpovedá skutočnému výsledku. Ak sa kód a trace rozídu, test zlyhá.

## Dôsledky

- Autor trace píše ručne, ale chyba sa odhalí v CI.
- Treba písať `verify` pre každý takýto scenár (postup príde do `docs/testovanie.md`, pripravuje sa).
- Overuje sa poradie a stav, nie časovanie, takže testy sú stabilné.

## Súvisiace

- [PLAN.md, §3.4](../../PLAN.md)
- [0001 · MDX a steps](0001-mdx-a-steps.md)
