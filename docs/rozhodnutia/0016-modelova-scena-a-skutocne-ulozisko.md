# 0016 · Modelová scéna a scéna nad skutočným úložiskom

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Lekcie 4.5 a 4.6 ukazujú požiadavky na server, knižnice jQuery a Axios a úložiská prehliadača. Trace scéna overuje kód vo `vm`, kde `fetch`, XHR ani úložiská nie sú. Web je statický a nesmie pridať závislosti ani meniť vlastné kľúče (téma, postup).

## Zvážené možnosti

- **A. Všetko ako model.** Úložisko by neukazovalo skutočné správanie (`[object Object]`, zahodená cookie).
- **B. Všetko naozaj.** Krok s požiadavkou by závisel od siete a jQuery s Axiosom by bolo treba načítať.
- **C. Model pre sieť, skutočné vykonanie pre úložisko.**

## Rozhodnutie

- Sieť, časové osi, server a knižnice sú modelová scéna s ručne napísanými stavmi. Štítky „simulácia“ a „model“ to uvádzajú. Skutočné požiadavky majú vlastné komponenty mimo krokovania.
- Kroky úložiska sa naozaj vykonávajú: pred krokom sa zmažú kľúče scény a kód sa prehrá od začiatku.
- Ukážky smú čítať, zobraziť a mazať iba záznamy s predponou `webte-demo:`.
- Zobrazený kód vetiev scény A sa overuje spustením s náhradným `fetch` a `document`.

## Dôsledky

- Stavy a riadky panelu modelovej scény (okrem scény A) píše autor a test ich s behom neporovná.
- Zobrazený kód jQuery a Axios sa nevykonáva; správanie je overené iba proti dokumentácii knižníc.
- Prehratie kroku úložiska zmaže hodnoty, ktoré používateľ medzitým zmenil v kľúčoch scény.

## Súvisiace

- [0003 · Scenáre ako trace overený spustením kódu](0003-trace-s-overenim.md)
- [Modelová scéna](../engine.md#modelová-scéna)
