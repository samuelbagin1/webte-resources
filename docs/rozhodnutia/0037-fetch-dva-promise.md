# 0037 · Fetch: dva Promise v modeli, bez latencie

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Scéna A lekcie 4.5 ukazovala iba Promise z `fetch`, hoci vysvetľuje dva `await`. Časová os s latenciou hlásila dokončenú požiadavku už v prvom kroku a posuvník kroky neovplyvnil.

## Rozhodnutie

Model má kartu pre `fetch(url)` aj `res.json()`, každú so stavom Promise a hodnotou. Okno „Stránka“ ukazuje iba obsah stránky, chyba je pri volaní, ktoré ju vyhodilo, a v konzole. Časová os a latencia sú zo scény odstránené.

Na žiadosť autora webu je z lekcie odstránená aj časť „Skutočná požiadavka“ cez `fetch`. Skutočnú požiadavku ukazuje iba `XMLHttpRequest` v časti B; variant s `fetch` je v katalógu.

## Dôsledky

- `FetchTiming` ostáva iba v katalógu.
- Pohľad `MODEL_VIEWS` už nemá doplnok `Extra`, iný ho nepoužíval.
- Latenciu táto lekcia nevysvetľuje; skutočný čas vidno v DevTools.
