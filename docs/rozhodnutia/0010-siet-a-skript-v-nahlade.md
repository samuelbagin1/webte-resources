# 0010 · Sieťová simulácia a skript v izolovanom náhľade

Tu nájdeš rozhodnutia o zobrazení prenosu HTTP a vykonaní ukážkového JavaScriptu v lekcii 0.1.

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Sieťové kroky majú pevné dáta. Tri vrstvy potrebujú predvolené štýly prehliadača a skutočnú reakciu na kliknutie. F5 bude potrebovať aj samostatný príchod hlavičiek, priebeh tela, stav 404 a chybu bez odpovede.

## Rozhodnutie

- Časy a závislosti sa overia v čistom modeli a časová os používa `Waterfall` z UI SDK. Prenos správ má textové pakety, šípky a jednorazový posun s nábehom priehľadnosti (300 ms). Pri obmedzenom pohybe sú pakety statické. HTML a CSS stačia na tento pohyb, preto sa pre `NetworkWire` nepridáva plánovaný `motion`.
- Na časovej osi má každý riadok spoločnú mierku a presné časy v texte. Čakanie a sťahovanie sa odlišujú šrafovaním a výplňou. Riadky zobrazujú závislosti ako text, aby súbežné prenosy ostali čitateľné aj v úzkom paneli. [Referenčné zobrazenie Chrome DevTools](https://developer.chrome.com/docs/devtools/network/reference/#waterfall).
- `render` prijíma voliteľné `js` so zdrojom z repozitára. Runtime po vložení HTML a CSS pridá inline skript cez `textContent` iba do iframe s `sandbox="allow-scripts"` a nepriehľadným pôvodom. Vstupný runtime a Tailwind sa ďalej načítajú z externých súborov podľa ADR 0002. Pri prepnutí vrstvy sa vytvorí nový iframe, takže obsluhy udalostí a stav skriptu zaniknú spolu so starým dokumentom.
- Scéna „Tri vrstvy“ ponúka tri nezávislé prepínače nad rovnakým náhľadom. CSS a JS sa pridávajú podľa prepínačov. Existujúci `query` po udalosti `click` zmeria počet položiek v DOM.

## Súvisiace

- [0002 · Iframe sandbox a správy cez postMessage](0002-iframe-sandbox.md)
- [Vizualizéry](../vizualizery.md)
- [Engine](../engine.md)
