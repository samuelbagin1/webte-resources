# 0026 · Prepínač testovania skrýva kvízy „Over sa“

Dátum: 2026-12-22 · Stav: nahradené [ADR 0051](0051-kvizy-sa-nezobrazuju.md); `lib/testing.ts` zovšeobecnil a šírku lišty zmenil [ADR 0029](0029-prepinac-vysvetleni.md)

## Kontext

Vlastník projektu chce, aby sa dalo testovanie vypnúť. Na konci každej lekcie je kvíz „Over sa“ (predtým „Over si sa“). Predpovede v krokoch scén sú súčasťou krokovania.

## Zvážené možnosti

- **A. Kvíz pri vypnutí nevykresliť v Reacte.** Server voľbu nepozná, takže by kvíz po hydratácii zmizol a posunul obsah.
- **B. Atribút na `<html>` nastavený skriptom pred prvým vykreslením a skrytie cez CSS.** Nič neblikne, bez JavaScriptu ostane kvíz viditeľný.

## Rozhodnutie

B. Voľba je v `localStorage` pod kľúčom `webte:testing` (iba hodnota `off`; bez záznamu je testovanie zapnuté), logika v `lib/testing.ts`. Atribút `data-testing="off"` skryje `[data-slot="quiz"]` cez `display: none`, takže kvíz nie je ani v strome prístupnosti. Komponent ostáva pripojený: po opätovnom zapnutí sú odpovede z tejto návštevy lekcie zachované. Zmena sa prenáša medzi kartami udalosťou `storage`. Pri zakázanom úložisku voľba platí do zatvorenia stránky.

Prepínač je v hornej lište iba na stránkach lekcií, lebo inde nič nemení. Pridáva sa vľavo od tlačidiel témy a vyhľadávania, takže sa medzi stránkami neposúvajú. Pod 640 px je z neho iba ikona s prístupným názvom.

## Dôsledky

- Pravidlo postupu sa nemení ([ADR 0020](0020-postup-studenta.md)): lekcia je dokončená po skontrolovaní všetkých otázok. Pri vypnutom testovaní sa nedá dokončiť, ostane navštívená; už dokončené lekcie ostanú dokončené.
- Kvíz o poradí (`OrderQuiz`) v lekcii o udalostiach je cvičenie v texte lekcie a ostáva viditeľný.
- Nástroje WebMCP kvíz nečítajú ani neotvárajú a `llms.txt` naň neodkazuje, preto sa nemenia.
