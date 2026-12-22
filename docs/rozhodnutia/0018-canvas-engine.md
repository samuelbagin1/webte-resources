# 0018 · Canvas: záznam volaní, prekrytie a porovnanie so SVG

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Lekcie 5.1 a 5.2 majú ukázať, čo urobí každé volanie 2D kontextu: kam sa posunie pero, čo je iba v ceste a čo je v pixeloch. Canvas tento stav neumožňuje prečítať. Zobrazený kód má byť kód, ktorý beží, a `lib/` nesmie závisieť od Reactu.

## Zvážené možnosti

- **A. Ručne napísané stavy (trace).** Stav cesty by sa mohol rozísť s kódom a ovládače by ho nevedeli meniť.
- **B. Proxy nad skutočným kontextom.** Riadky panelu by vznikali iba v prehliadači a build by kroky neoveril.
- **C. Záznamový kontext s vlastným modelom, ktorý volanie voliteľne pošle skutočnému kontextu.**

## Rozhodnutie

- `lib/canvas/` implementuje podmnožinu 2D kontextu (C). Model drží pero, cestu, transformáciu, štýly, gradienty a slovný záznam kreslenia. Ten istý kód beží pri builde bez cieľa a v prehliadači nad skutočným kontextom.
- Krok N je kód od začiatku po posledný riadok kroku, vykonaný na prázdnom plátne. Riadky panelu sú rozdiel dvoch behov, preto sa nepíšu ručne.
- Pred prekreslením sa nastaví `width` a `height` (vynuluje stav) a mierka `devicePixelRatio`.
- Prekrytie (mriežka, pero, čiarkovaná cesta, uhlomer) je SVG nad plátnom, úchyty sú HTML prvky s `role="slider"`. Pixely tak obsahujú iba to, čo nakreslil kód.
- Plátno má bielu plochu v oboch témach, ako stránka.
- Čísla, ktoré mení používateľ, sú zástupky `{{meno}}` v kóde. Úprava platí pre celú scénu do obnovenia.
- Lekcia 5.1 je modelová scéna (nie trace podľa PLAN.md, §7.0): kód sa vykoná nad HTML scény, `verify` ho spustí nad náhradným dokumentom. Meranie 10 000 bodov je mimo krokov a spúšťa ho používateľ.

## Dôsledky

- Kód scény smie volať iba metódy a vlastnosti, ktoré model pozná; iné volanie zlyhá pri builde. `setTransform`, `rect`, krivky a `strokeRect` model nepozná.
- Nastavenie `canvas.width` v kóde scény model nezaznamená; správanie opisuje text lekcie a overuje ho E2E v prehliadači.
- Model neoveruje pixely. Zhodu s prehliadačom kontrolujú E2E na vybraných bodoch.
- Stránka s `Content-Security-Policy` bez `unsafe-eval` by scény nespustila (rovnako ako ADR 0015).

## Súvisiace

- [0016 · Modelová scéna a scéna nad skutočným úložiskom](0016-modelova-scena-a-skutocne-ulozisko.md)
- [Canvas scéna](../engine.md#canvas-scéna)
