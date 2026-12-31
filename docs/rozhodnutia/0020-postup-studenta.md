# 0020 · Postup študenta: čo je navštívená a dokončená lekcia

Dátum: 2026-12-22 · Stav: prijaté; dokončenie lekcie pozastavil [ADR 0051](0051-kvizy-sa-nezobrazuju.md)

## Kontext

Domovská stránka má ponúknuť „Pokračuj“ a ukázať stav lekcií. Web je statický, bez účtov a servera. Označenie musí zodpovedať tomu, čo študent naozaj urobil. Lekcia o úložiskách zapisuje do toho istého `localStorage` s predponou `webte-demo:`.

## Zvážené možnosti

- **A. Dokončená po poslednom kroku každej scény.** Lekcia s viacerými variantmi v záložkách má veľa scén, `atlas-tagov` nemá žiadnu a posledný krok sa dá dosiahnuť jedným klikom na bodku.
- **B. Dokončená po skontrolovaní všetkých otázok kvízu.** Kvíz je na konci každej lekcie a vyžaduje vedomú akciu. Pravidlo sa dá povedať jednou vetou.
- **C. Tlačidlo „Označiť ako hotovú“.** Presné, ale vyžaduje prácu navyše.

## Rozhodnutie

Možnosť B. Navštívená je lekcia, ktorej stránka bola otvorená. Správnosť odpovedí sa nehodnotí.

Údaje sú pod jedným kľúčom `webte:progress`:

```json
{ "version": 1, "last": { "lesson": "css/tabulka", "step": "#krok-a-3" }, "visited": ["css/tabulka"], "finished": [] }
```

- Pri čítaní sa overuje tvar; poškodený obsah alebo iná verzia je prázdny postup.
- Zakázané úložisko chyby nevyhodí, postup sa iba neuloží.
- „Pokračuj“ ignoruje lekciu, ktorá už neexistuje; neplatný hash kroku prehrávač ignoruje.
- Na serveri a pri hydratácii je postup prázdny, preto nevzniká nesúlad. Miesto pre stav je vyhradené vopred.
- Posledný krok je krok, ktorý používateľ na stránke lekcie menil naposledy, bez ohľadu na to, v ktorej scéne.

## Dôsledky

- Postup sa neprenáša medzi prehliadačmi a zmaže ho vymazanie údajov stránky.
- Premenovaním priečinka lekcie sa jej stav stratí.
- Lekcia bez kvízu sa nedá dokončiť.

## Súvisiace

- [Architektúra](../architektura.md)
- [`lib/progress.ts`](../../lib/progress.ts)
