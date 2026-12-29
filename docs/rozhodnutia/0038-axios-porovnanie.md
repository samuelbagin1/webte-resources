# 0038 · XHR, jQuery a Axios: rovnaká úloha ako pri fetch, bez interceptorov

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Záložka Axios začínala interceptormi, miešala úspech a 404 v jednom behu a ukazovala, že chybu pri 404 vyhodil interceptor. Promise však zamietne už Axios podľa `validateStatus`. Záložka XHR iba vypisovala `readyState` a počet položiek. Zápisy sa nedali porovnať medzi sebou ani so scénou A.

## Rozhodnutie

Scéna B má tri záložky, `XMLHttpRequest`, `jQuery $.ajax` a `Axios`. Všetky načítajú `data.json` a vypíšu zoznam funkciou `zobraz` zo scény A, majú rovnaké názvy krokov a rovnaký model (`FetchState.client`). XHR používa `onload`. Skutočnú požiadavku cez XHR autor webu z lekcie vyradil. Samostatné záložky pre 404 a interceptor autor webu zamietol ako zbytočne zložité.

## Dôsledky

- Rozdiel pri 404 je vo vysvetlení kroku, v tabuľke a v kvíze. Interceptory spomína iba tabuľka.
- `fetchVerify` spustí zobrazený kód s náhradným `axios`, `$.ajax` a `XMLHttpRequest`, ktoré napodobňujú iba použité správanie. Skutočné knižnice testy nespúšťajú; skopírovaný kód XHR spustí E2E v prehliadači.
- `ChainPipeline` a `RealRequest` už žiadna lekcia nepoužíva, ostávajú v katalógu. Kód, ktorý číta `readyState` 1 až 4, lekcia neukazuje.
- `newRun` v `modelScenario` zanikol, používala ho iba táto scéna.
