# 0042 · SVG a canvas s kódmi vedľa seba

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Scéna „Jeden kruh, dva spôsoby“ mala jeden program so 42 riadkami, v ktorom sa striedali príkazy pre SVG a canvas. Nebolo vidieť, ktoré riadky robia to isté. Plochy mali 200 × 120, pri zväčšení bola plocha takmer celá čierna a vysvetlenie malo dve vety.

## Zvážené prístupy

- **Dva kódy vedľa seba (vybrané).** Krok zvýrazní riadky v oboch naraz.
- **Záložky SVG a Canvas.** Jednoduchšie, ale oba kódy nevidno súčasne.
- **Dve samostatné scény.** Každá by sa krokovala zvlášť.

## Rozhodnutie

- `compareScenario({ svg, canvas, steps })` dostane dve strany. Každá je HTML so značkou a `<script>`, ktoré sa dá skopírovať a spustiť samostatne.
- Modelová scéna má voliteľné `panes`; `CodePair` ich ukáže vedľa seba, v úzkom priestore pod sebou.
- Plochy majú 400 × 240. V užšom priestore sa zmenšia cez `transform`, takže zobrazený kód platí bez zmeny.
- Krok s poslucháčmi kliknutia je preč: na canvase bol najdlhší a s kreslením nesúvisel. Rozdiel pri udalostiach hovorí tabuľka a veta pod ňou.
- Vysvetlenie kroku má časti SVG, Canvas, Prečo je to tak a Kedy čo použiť.
- Krok sa prehráva podľa dlhšieho z dvoch kódov, lebo bežia naraz. Dopĺňa tým ADR 0036.

## Dôsledky

- Vysvetlenie je dlhšie než 1–2 vety, platí to iba pre porovnanie. Na 1280 × 800 sa musí zmestiť bez posúvania, stráži to E2E test.
- `code` scény je spojenie oboch strán, preto testy, dokumentácia aj nástroje pre asistentov vidia celý kód.

## Súvisiace

- [ADR 0018](0018-canvas-engine.md)
- [ADR 0036](0036-sekunda-na-riadok.md)
- [Engine](../engine.md)
