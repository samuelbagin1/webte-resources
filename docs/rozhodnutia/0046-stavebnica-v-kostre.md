# 0046 · Stavebnica v lekcii Kostra dokumentu

Dátum: 2026-12-30 · Stav: prijaté

## Kontext

Po [ADR 0045](0045-display-v-box-modeli.md) ukazuje lekcia 1.1 tie isté prvky ako lekcia 1.2 Sémantické tagy a stavebnica. Autor webu rozhodol lekcie zlúčiť.

## Rozhodnutie

- Lekcia 1.2 je zrušená. Stavebnica je v 1.1 pod scénou „Prvky v dokumente“.
- Scéna „Z div na sémantiku“ je vyradená.
- Lekcia 1.1 sa volá „Kostra dokumentu“, adresa `/html/kostra/` ostáva.

## Dôsledky

- Adresa `/html/semantika/` prestala platiť. Pojmy „sémantický prvok“ a „orientačný bod“ v glosári vedú do 1.1.
- `HtmlScene` už žiadna lekcia nepoužíva, ostáva v katalógu. Scenár je v `tests/fixtures/scenarios/semantika.ts`, aby `htmlScenario` ostal otestovaný.

## Súvisiace

- [Vizualizéry](../vizualizery.md)
- [PLAN.md, 1.2](../../PLAN.md)
