# 0007 · Konflikty Tailwind tried rieši twMerge z balíka cn

Dátum: 2026-12-21 · Stav: prijaté

## Kontext

Kroky CSS scény pridávajú Tailwind triedy. Novšia trieda má nahradiť staršiu iba vtedy, keď nastavuje tie isté CSS vlastnosti. Pôvodné pravidlo porovnávalo predponu triedy, preto `border-4` nahradilo `border-[#ccc]` a `text-[24px]` nahradilo `text-right`.

## Zvážené možnosti

| Možnosť | Výhoda | Nevýhoda |
|---|---|---|
| Vlastná tabuľka skupín | bez závislosti | treba udržiavať stovky tried, variantov a ľubovoľných hodnôt |
| Balík `tailwind-merge` | overené skupiny | nová závislosť a druhá kópia rovnakej logiky v klientskom balíku |
| `twMerge` z balíka `cn` | overené skupiny, balík už je v projekte (`lib/utils`) | správanie sa mení s verziou balíka |

## Rozhodnutie

`lib/scenario/tailwind-merge.ts` sa pýta `twMerge` z `cn`, či novšia trieda ruší staršiu. Jediná výnimka: veľkosť textu nenahrádza `leading-*`, lebo v Tailwinde 4 má `leading-*` prednosť.

## Dôsledky

- `lib/` ostáva bez Reactu; do klientskeho balíka nepribudla závislosť.
- Správanie pri aktualizácii `cn` strážia testy `tests/tailwind-merge.test.ts`.

## Súvisiace

- [Pravidlá pre autorov lekcií](../obsah.md)
- [Architektúra](../architektura.md)
