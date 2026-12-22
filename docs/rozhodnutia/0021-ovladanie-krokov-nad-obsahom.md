# 0021 · Ovládanie krokov je na úzkom displeji nad obsahom

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Na úzkom displeji bola ovládacia lišta pod výsledkom scény. Výška výsledku sa medzi krokmi mení (panel zmien, predpoveď, vizualizér), takže lišta sa posúvala a ťuknutie mohlo dopadnúť inde. PLAN.md, §6.5 predpokladal fixný panel dole.

## Zvážené možnosti

- **A. Fixný alebo prilepený panel dole.** Zakrýva časť výsledku a vysvetlenia a pri krátkej scéne sa stále hýbe.
- **B. Vyhradená výška výsledku.** Najvyšší krok nie je známy vopred, rezerva by nechala prázdne miesto.
- **C. Posun stránky o rozdiel výšok po ťuknutí.** Náhľad by odišiel z obrazovky a meranie beží asynchrónne.
- **D. Lišta nad obsahom scény.** Nad ňou sa pri zmene kroku nič nemení.

## Rozhodnutie

Možnosť D do 767 px. Na širšom displeji ostáva lišta dole. Poradie mení CSS (`order`), nie React: pri podmienenom vykreslení by sa lišta po hydratácii pripojila znova a preskočila. Poradie klávesnice zladí `reading-flow: flex-visual`. Obsah scény má `overflow-anchor: none`, aby ho prehliadač nepoužil ako kotvu posúvania.

## Dôsledky

- Ovládanie nič nezakrýva a netreba merať výšky.
- `reading-flow` pozná iba časť prehliadačov (Chromium). Inde ide klávesnica na úzkom displeji najprv cez obsah scény a potom na lištu.
- Keď študent číta koniec dlhého výsledku, lišta je mimo obrazovky a treba sa vrátiť hore.

## Súvisiace

- [Engine](../engine.md#stepplayer)
