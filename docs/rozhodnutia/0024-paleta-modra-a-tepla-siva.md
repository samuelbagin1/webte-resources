# 0024 · Modrá a teplá sivá paleta namiesto loblolly

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Vlastník projektu zadal novú paletu rozhrania: 13 rolí so svetlou a tmavou hodnotou, s modrou `#0071DD` ako farbou značky. Nahrádza loblolly z [ADR 0005](0005-paleta-loblolly.md). Text musí mať kontrast aspoň 4,5 : 1 a okraje polí 3 : 1.

## Zvážené možnosti

- **A. Preniesť roly na tokeny podľa názvu.** „Muted text“ by bol `--muted-foreground`. Má iba 3,2 až 3,8 : 1 vo svetlom a 3,4 až 4,5 : 1 v tmavom režime, takže drobný text by nevyhovel.
- **B. Preniesť roly podľa použitia a kontrastu.** Hodnoty palety ostávajú presné, mení sa iba to, ktorý token ich dostane.

## Rozhodnutie

B. `--muted-foreground` je „Secondary text“ a „Muted text“ je okraj polí. Odkazy majú „Accent blue“, výplne „Brand blue“. Celé mapovanie je v [dizajn.md](../dizajn.md#paleta-a-tokeny).

## Dôsledky

- Mení sa iba `app/globals.css` a pevné farby nad bielymi náhľadmi; `components/ui` ostáva bez zmeny.
- Focus ring `#349DFE` má vo svetlom režime voči pozadiu 2,8 : 1, tesne pod 3 : 1. Hodnotu zadal vlastník, preto ostáva.
