# 0033 · Vnorené callbacky: hodnoty premenných a diagram volaní

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Scéna A lekcie 4.4 používala pohľad reťaze Promise. Úroveň mala iba text `dostal "Anna"`, takže nebolo vidno, ktorá premenná má akú hodnotu, a riadky „hĺbka vnorenia“ v bočnom paneli mátli.

## Rozhodnutie

Vnorené callbacky majú vlastný pohľad `callbacksView`. Model ukazuje parametre s hodnotami, panel zmien hovorí, čo callback dostal a čo sa zavolá. Na spodku bočného panela je diagram volaní, čo je rozšírenie [ADR 0028](0028-rozlozenie-ukazky.md): pohľad si ho zapne v `DIAGRAMS`.

## Dôsledky

- `ChainPipeline` už nepozná hĺbku vnorenia, používa ho iba reťaz.
- V nízkom okne sa bočný panel tejto scény posúva; zmeny a vysvetlenie ostávajú nad diagramom.
