# 0047 · CSS ukážka v dvoch stĺpcoch

Dátum: 2026-12-30 · Stav: prijaté

## Kontext

CSS scéna ukazovala kód v záložkách CSS, Tailwind a HTML. Čitateľ videl vždy iba jeden zápis a nevidel, kde je CSS v dokumente. Autor webu určil ako pravidlo pre CSS ukážky dva stĺpce kódu.

## Rozhodnutie

- `Scene` má prop `columns`: vľavo HTML s CSS, vpravo HTML s Tailwindom.
- Ľavý stĺpec má prepínač. „Interný“ ukáže CSS v značke `<style>`, „Externý“ dva oddelené bloky: hore `styly.css`, pod ním `index.html`.
- Prvá ho používa scéna „Pravidlo po deklaráciách“ v lekcii 2.1, po nej scény lekcií 2.2, 2.4, 2.5, 2.6 a 2.7.

## Dôsledky

- Kód je vyšší, preto je vizualizér prekrytia vedľa náhľadu, nie pod ním.
- Scenár bez tried `tw` (špecificita v 2.4) má iba ľavý stĺpec, Tailwind tam rozdiel neukáže.
- Ostatné CSS scény majú zatiaľ záložky.
- Ihrisko má stĺpce tiež, ak menia hodnoty iba ovládače a každá má triedu Tailwindu. Prvé sú ihriská lekcie 2.5.
- Ťahateľné čísla, políčka a prepínače obsahu stĺpce nepodporujú. Scéna „Vrstvy boxu“ preto o ťahateľné čísla prišla, hodnoty sa menia v ihrisku. Scéna „Písmo a odseky“ prišla o políčka na vypínanie pravidiel.

## Súvisiace

- [Engine lekcie](../engine.md#dva-stĺpce-kódu)
- [ADR 0042](0042-svg-a-canvas-vedla-seba.md)
