# 0029 · Prepínač vysvetlení a pamäť bočného panela

Dátum: 2026-12-28 · Stav: prijaté; prepínač Testovanie zrušil [ADR 0051](0051-kvizy-sa-nezobrazuju.md)

## Kontext

Vlastník projektu chce lekciu zobraziť aj bez vysvetlení, iba s popisom látky a ukážkami. Bočný panel sa pri prechode na iný typ stránky sám zbalil alebo rozbalil a voľbu používateľa zahodil.

## Zvážené možnosti

Čo je vysvetlenie:

- **A. Autor text obalí značkou.** Treba upraviť všetky lekcie a na značku sa dá zabudnúť.
- **B. MDX `wrapper` prejde potomkov v Reacte.** Prvky zo serverových komponentov tam môžu prísť ako lenivé odkazy a typ komponentu sa nedá spoľahlivo zistiť.
- **C. Rehype plugin pri builde.** Vidí názvy komponentov aj poradie nadpisov a do prehliadača nepridá kód.

Uloženie volieb: rozšíriť riešenie z [ADR 0026](0026-prepinac-testovania.md), alebo mať pre každú voľbu vlastný kód.

## Rozhodnutie

C: `lib/content/mark-explanations.mjs` pridá `data-explanation`, pravidlá sú v [obsah.md](../obsah.md#čo-skryje-prepínač-vysvetlenie). CSS označené časti a vysvetlenie kroku pri vypnutí skryje cez `display: none`. „Čo sa zmenilo“ ostáva, lebo je to výstup ukážky.

`lib/page-switch.ts` má jeden tvar pre tri voľby. Ukladá sa iba `off`, bez záznamu je voľba zapnutá:

| Voľba | Kľúč | Atribút na `<html>` |
|---|---|---|
| Testovanie | `webte:testing` | `data-testing` |
| Vysvetlenie | `webte:explanations` | `data-explanations` |
| Bočný panel | `webte:sidebar` | `data-sidebar-open` |

Jeden skript v `<head>` nastaví atribúty pred prvým vykreslením, takže nič neblikne. Bočný panel je pri prvej návšteve rozbalený na všetkých stránkach a mení ho iba používateľ. Mobilný vysúvací panel sa nemení.

V lište sú dva prepínače, preto majú popis až od 1280 px a vyhľadávanie je pod 1024 px iba ikona.

**Doplnené 2026-12-29:** pri vypnutí ostáva aj popis sekcie, teda odseky a zoznamy medzi nadpisom a prvou ukážkou. Bez neho nebolo jasné, čo má čitateľ v ukážke robiť. Text za ukážkou sa skryje.

## Dôsledky

- Nový komponent v lekcii je predvolene ukážka a ostane viditeľný. Ak je to iba text alebo cvičenie, treba ho doplniť do zoznamov v plugine.
- Vysvetlenia ostávajú v HTML, takže vyhľadávače, `llms.txt` aj `read_step` ich majú vždy.
- Kvízy riadi iba prepínač Testovanie; pravidlo dokončenej lekcie ([ADR 0020](0020-postup-studenta.md)) sa nemení.
