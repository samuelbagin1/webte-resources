# 0023 · Nasadenie na GitHub Pages nadväzuje na CI

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Commit, pri ktorom CI zlyhá, sa nesmie publikovať. E2E testy trvajú približne 13 minút a nemajú bežať dvakrát. CI zostavuje web bez podadresára, Pages ho potrebujú (`/webte-resources`).

## Zvážené možnosti

- **A. Job `deploy` v `ci.yml` s `needs: test`.** Jednoduché, ale CI aj nasadenie sú v jednom súbore a ručné publikovanie spustí celé CI.
- **B. `deploy.yml` na `push`, ktorý volá `ci.yml` (`workflow_call`).** Treba vypnúť `push` pre `main` v CI, inak testy bežia dvakrát.
- **C. `deploy.yml` na `workflow_run` po CI.** CI ostáva bez zmeny. Web sa zostaví znova s podadresárom. Workflow beží zo súboru vo vetve `main`.

## Rozhodnutie

C. Automaticky iba po úspešnom behu CI pre push do `main`. Ručný beh overí, že commit je v `main` a má úspešný beh CI. Odkazy buildu s podadresárom, ktorý CI netestuje, overí `npm run export:check`.

## Dôsledky

- Publikovaný build nie je ten istý, ktorý testovali E2E: líši sa podadresárom.
- Starší commit sa automaticky nepublikuje, keď je v `main` novší, ani keď novší neprejde CI.
- Premenovanie workflow `CI` vyžaduje úpravu `deploy.yml`.

## Súvisiace

- [Nasadenie](../nasadenie.md)
