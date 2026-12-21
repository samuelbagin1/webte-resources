# 0001 · Formát lekcie: MDX a `.steps.ts`

Dátum: 2026-12-21 · Stav: prijaté

## Kontext

Lekcia je krátky text, kód a postupnosť krokov, ktoré ukazujú, ako kód mení stránku. Autor má pridať súbor a lekcia sa má objaviť. Texty chceme písať prirodzene, scenáre krokov chceme mať typované a validované.

## Zvážené možnosti

- **A. MDX a vedľa neho `*.steps.ts`.** Text sa píše prirodzene, scenáre sú typované s autocomplete a validáciou. Lekcia môže importovať vlastnú vizualizáciu. Nevýhoda: pri zložitých lekciách sú dva súbory.
- **B. Čistý JSON alebo TS a generické šablóny.** Jednotné a ľahko sa validuje, ale každá výnimka láme šablónu.
- **C. Ručne písaná React stránka pre každú lekciu.** Maximálna voľnosť, ale žiadna konzistencia a obsah by ťažko písal niekto iný.

## Rozhodnutie

Variant A. Jednoduché lekcie majú všetko v jednom `.mdx` (krátke scenáre inline), zložité majú vedľa neho `.steps.ts`. Frontmatter sa validuje schémou v `zod` (`lib/content/schema.ts`), build zlyhá so zrozumiteľnou chybou.

## Dôsledky

- `@next/mdx` s frontmatter pluginmi musí byť v `next.config.ts` zapísaný ako reťazce, inak ho Turbopack nespracuje. Spike to potvrdil.
- Autor sa učí dva formáty (MDX a TypeScript pre scenáre). Pravidlá popíše `docs/obsah.md` (pripravuje sa).
- ESLint nekontroluje `.mdx`, preto pravidlá pre `content/` platia iba pre `.ts` a `.tsx`.

## Súvisiace

- [PLAN.md, §3.1 Formát lekcie](../../PLAN.md)
- [0004 · Objavovanie obsahu](0004-objavovanie-obsahu.md)
