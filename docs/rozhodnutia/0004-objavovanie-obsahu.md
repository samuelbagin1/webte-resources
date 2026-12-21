# 0004 · Objavovanie obsahu zo súborového systému

Dátum: 2026-12-21 · Stav: prijaté

## Kontext

Autor má pridať súbor alebo priečinok do `content/` a lekcia sa má objaviť v navigácii aj na vlastnej URL, v dev režime bez reštartu. Aplikácia je statický export, takže strom obsahu sa zostavuje pri builde.

## Zvážené možnosti

- **A. Čítanie `fs` v Server Components a `generateStaticParams`.** Najjednoduchšie, oficiálny vzor Next.js pre MDX.
- **B. Generovaný index (`.content-index.ts`) a watcher.** Záloha pre prípad, že Turbopack nové súbory nezachytí.
- **C. Vite a `import.meta.glob`.** Okamžitý HMR, ale opúšťa šablónu Next zo zadania.

## Rozhodnutie

Variant A. `lib/content` je rozdelený podľa jednej zodpovednosti:

1. `scan.ts` prejde disk a vráti zoznam súborov,
2. `load.ts` prečíta frontmatter (`gray-matter`),
3. `schema.ts` ho zvaliduje (`zod`),
4. `tree.ts` zostaví strom kapitol a lekcií (poradie, koncepty `draft`).

`index.ts` ich spojí a ponúka `getContentTree`, `listLessons`, `getChapter`, `getLesson`. Disk sa číta pri každom volaní, takže dev server zachytí zmeny.

**Výsledok spiku:** nový súbor aj nový priečinok v `content/` sa v dev režime objaví v navigácii aj na novej URL po obnovení stránky, bez reštartu. Záloha B nebola potrebná.

## Dôsledky

- V produkcii sa strom číta raz pri builde. Koncepty (`draft`) sa v produkcii vynechávajú.
- Každá časť (`scan`, `load`, `schema`, `tree`) sa testuje samostatne (`tests/`).
- Ak sa v budúcnosti zmení správanie Turbopacku, záloha B je popísaná v [PLAN.md, §3.2](../../PLAN.md).

## Súvisiace

- [0001 · MDX a steps](0001-mdx-a-steps.md)
- [PLAN.md, §3.2 a §6.3](../../PLAN.md)
