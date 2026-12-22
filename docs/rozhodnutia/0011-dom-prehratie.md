# 0011 · Prehratie DOM scény a zobrazenie stromu

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

DOM kroky potrebujú čistý dokument aj pri návrate, skoku či opakovaní kroku. Kód môže pripojiť obsluhu udalosti alebo uchovať odpojený uzol v premennej. V ukážkach navigácie musí byť dostupný natívny `document` bez technických uzlov.

## Rozhodnutie

- Každé prehratie vytvorí nový dokument v izolovanom iframe. Jedna správa `dom-render` nahradí štartovaciu kostru výsledkom `DOMParser`, prehrá v jednom lexikálnom rozsahu bloky 1 až N a vráti snímky krokov N−1 a N. Tým zaniknú aj poslucháče a časovače predošlého prehratia.
- Zdroj lekcie sa vykoná klasickým skriptom podľa ADR 0010. Skript sa odstráni na začiatku vykonania a štýly sa pripoja cez `adoptedStyleSheets`. Počty a navigačné operácie tak vidia uzly lekcie.
- Parserová scéna spracuje predpony HTML pri hraniciach, ktoré zapísal autor. Strom na každej hranici je výsledok parsera vrátane spracovania konca vstupu. Otvorené prvky tesne pred koncom vstupu a značky doplnené parserom sú autorské anotácie.
- Strom a graf používajú vnorené zoznamy a natívne tlačidlá. Graf rozkladá vetvy do strán s hranami v CSS. Takéto rozloženie sa zalamuje podľa dostupnej šírky a zdieľa poradie a popisky so stromom.

## Dôsledky

- Identita pôvodných uzlov vychádza z pozície v počiatočnom dokumente. Nové uzly dostanú identitu pri prvom zachytení a zachovajú si ju pri presune alebo odpojení. Rovnaké deterministické prehratie dá rovnaké identity.
- `mutation` posiela snímku po zmene dokumentu alebo sledovaného odpojeného podstromu so zoskupením zmien po 50 ms a s identifikátorom prehratia. Ďalšie rozhrania môžu tento odber použiť pre vlastné zobrazenia.
- Zvýraznenie náhľadu vyžaduje podporu konštruovaných štýlov. Súčasné prehliadače používané v projekte ich podporujú.
