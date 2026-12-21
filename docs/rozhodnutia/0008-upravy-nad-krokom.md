# 0008 · Úpravy používateľa nad krokom

Dátum: 2026-12-21 · Stav: prijaté

## Kontext

PLAN §6.7 počíta s posuvnými číslami cez `NumberInput` z UI SDK a lekcie 2.4–2.6 a 2.9 s ovládačmi a políčkami. Všetky tri druhy úprav menia ten istý stav kroku a panel „Čo sa zmenilo“ musí ostať pravdivý. Dotyk na čísle v kóde nesmie zablokovať posúvanie stránky.

## Zvážené možnosti

- **A. `NumberInput` s `NumberInputScrubArea`.** Hotová prístupnosť a agent. Ťahacia oblasť má `touch-action: none`, takže dotyk začatý na čísle neposunie stránku.
- **B. Vlastný `spinbutton` v riadku kódu** s `touch-action: pan-y`. Treba vlastné klávesy a ťahanie.

## Rozhodnutie

1. Jeden model: nemenný stav kroku a nad ním `Edits` (`lib/edit/`). Úpravy platia pre jeden krok a jednu záložku; po zmene sa zahodia.
2. Panel pri úpravách ukazuje rozdiel oproti stavu kroku, nie oproti predchádzajúcemu kroku.
3. Posuvné číslo je možnosť B.
4. Políčka a posuvné čísla fungujú iba v záložke CSS. Ovládače fungujú aj v záložke Tailwind, ak majú zápis triedy `tw`.

## Dôsledky

- Deklarácia CSS nemá jednoznačnú Tailwind triedu, preto sa v záložke Tailwind nevypína.
- Agent UI SDK na posuvné čísla nedosiahne tak ako cez `NumberInput`.
