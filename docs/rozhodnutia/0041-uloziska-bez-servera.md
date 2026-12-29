# 0041 · Úložiská bez scény o serveri

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Scéna „Čo ide na server“ simulovala požiadavky s hlavičkou `Cookie` a telom z `localStorage`. Autor webu ju z lekcie vyradil.

## Rozhodnutie

Lekcia má jedinú scénu, zápis a čítanie v troch úložiskách. Mení tým ADR 0039, podľa ktorého mala scény A a B.

## Dôsledky

- Že sa cookies posielajú na server samy a `localStorage` nie, hovorí porovnávacia tabuľka, karta úložiska, kvíz a zhrnutie. Vplyv `Path` je v tabuľke atribútov.
- `ServerEcho` a pohľad `echo` ostávajú, komponent je v katalógu.
