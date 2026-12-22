# 0013 · Meranie vykresľovania a ukážka ARIA

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Lekcia 3.1 potrebuje päť pohľadov na jednu ukážku vykresľovania. Všeobecný prehrávač trace patrí do F5. Webové API sprístupňuje uzly, CSSOM a rozmery, kým interné stromy a operácie vykresľovania potrebuje lekcia vysvetliť modelom.

## Rozhodnutie

- Scéna A použije päť krokov v existujúcom StepPlayeri. Kód ostáva rovnaký a mení sa zvýraznenie aj výstup stanice. Takto ukážka vyjadruje závislosti a nevytvára domnelý záznam poradia práce pre celý dokument.
- Scény A, B a C používajú existujúce `render` a nové čítanie `inspect-rendering`. Meranie číta lokálny štýl lekcie, podstrom a metriky prvku. Odvodenie členstva a oznámenia čítačky zodpovedá konkrétnym ukážkam.
- Pri nastavení `aria-hidden="true"` v scéne B ukážka zároveň deaktivuje tlačidlo. Kombinácie prepínačov sa prejavia v zdroji aj meraní.
- Scéna C pridáva atribúty po jednom. Posledný krok prejde na natívne tlačidlo a umožní porovnať klávesovú aktiváciu. Názov „Menu“ ostáva rovnaký v oboch stavoch, ktoré oznamuje `aria-expanded`.
- Prečítanie odhadu spustí kliknutie v rodičovskej stránke. Použije dostupný slovenský hlas, pri zmene kroku alebo odchode zo scény ukončí vlastné prehrávanie.

## Súvisiace

- [Scény vykresľovania](../obsah.md#vykresľovanie-a-aria)
- [Klient sandboxu](../engine.md#klient-sandboxu)
