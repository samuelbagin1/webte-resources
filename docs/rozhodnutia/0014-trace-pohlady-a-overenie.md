# 0014 · Trace: pohľady, dva diagramy a overenie

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Lekcie 4.1 a 4.2 potrebujú krokovať stav, ktorý sa nedá odčítať z prehliadača. Ďalšie lekcie pridajú pruhy event loopu, stav Promise a úložiská, takže engine nesmie závisieť od jedného tvaru stavu. PLAN.md, §6.10 predpokladal pre scope a closures ten istý `MemoryDiagram`.

## Rozhodnutie

- Engine berie stav ako nepriehľadný. Pohľad (`kind`, `empty`, `diff`) dodá riadky panelu zmien pri zostavení scenára; komponent sa vyberie v registri podľa `kind`.
- Scope a closures majú vlastný `ScopeDiagram` s vnorenými rámami. Lexikálne vnorenie sa v ňom vyjadruje polohou, ktorú graf so šípkami neukáže.
- `verify` je funkcia scenára. Serverová obálka ju odstráni pred odovzdaním dát do prehliadača.
- Pri diagrame pamäte sa za posledný riadok kroku vloží sonda, ktorá zapíše premenné a identitu objektov. Kód, z ktorého sa porovnávajú výpisy, ostáva nezmenený.

## Dôsledky

- Stavy scope sa strojovo neoverujú, iba výpisy a chyby. Treba ich skontrolovať pri review.
- Krok diagramu pamäte musí končiť na hranici príkazu na najvyššej úrovni.

## Súvisiace

- [0003 · Scenáre ako trace overený spustením kódu](0003-trace-s-overenim.md)
- [Trace scenáre a verify](../testovanie.md#trace-scenáre-a-verify)
