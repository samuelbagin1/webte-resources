# 0043 · Meranie bodov jedným tlačidlom

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Časť „Veľa bodov“ v lekcii 5.1 nehovorila, čo má čitateľ zistiť. Počet bodov sa vyberal ručne, plocha sa objavila iba počas merania, SVG a canvas nebolo vidieť vedľa seba a graf FPS odvádzal pozornosť od výsledku.

## Rozhodnutie

- Nadpis je „Kedy je lepší canvas“ a pred meraním je vysvetlené, prečo počet prvkov spomaľuje a čo je FPS.
- Plochy SVG a canvasu sú vedľa seba a vidno ich stále, v pokoji s nehybnými bodmi.
- Jedno tlačidlo spustí 1 000, 5 000 a 10 000 bodov. Pri každom počte beží 2,5 s SVG a potom 2,5 s canvas, spolu 15 s. Naraz by zdieľali jedno vlákno a obe strany by ukázali rovnaké FPS.
- Výsledok je tabuľka a veta. Rozdiel menší než 5 FPS sa považuje za kolísanie.

## Dôsledky

- Na rýchlom zariadení nemusí byť rozdiel ani pri 10 000 bodoch; veta to povie.
- `FpsMeter` už žiadna lekcia nepoužíva, ostáva v katalógu. Mení tým ADR 0032.

## Súvisiace

- [ADR 0032](0032-porovnanie-zamrznutia.md)
- [Engine](../engine.md)
