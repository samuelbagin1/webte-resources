# 0019 · WebMCP: vlastné úzke nástroje namiesto nástrojov UI SDK

Dátum: 2026-12-22 · Stav: prijaté; `data-predict-open` zrušil [ADR 0028](0028-rozlozenie-ukazky.md)

## Kontext

PLAN.md, §8.5 navrhuje `registerTools(agent, { allow: () => true })` s predpokladom, že akcie sú iba navigačné. Predpoklad neplatí. Bridge UI SDK vidí všetky komponenty na stránke: tlačidlá ukážok (aj tých, čo blokujú vlákno alebo zapisujú do úložiska), polia vrátane mini konzoly, prepínače a kvízy. `allow` rozhoduje iba o akciách. `snapshot`, `query` a výsledok `act` vracajú stav komponentov, teda aj text, ktorý napísal používateľ. Odkazy webu nie sú komponenty UI SDK, takže lekciu nimi agent neotvorí.

## Zvážené možnosti

- **A. `registerTools` s `allow: () => true`.** Agent by vedel písať, spúšťať ukážky a čítať napísaný text.
- **B. `registerTools` s úzkym `allow` a `data-agent-hidden` na častiach stránky.** Čítanie by ostalo závislé od toho, či nikto nezabudne na značku; dialógy sa vykresľujú mimo obalu stránky.
- **C. Vlastné nástroje zaregistrované cez `document.modelContext`, posun krokov cez bridge s úzkym `allow`.**

## Rozhodnutie

C. `lib/agent.ts` registruje sedem nástrojov (zoznam v [ai.md](../ai.md)). `lib/agent-steps.ts` vytvorí `createAgent` s `allow`, ktorý povolí iba `next`, `prev` a `goTo` na prehrávači krokov; bridge sa nikam nezverejní. Stav kroku číta `components/shell/agent/read-scenes.ts` z atribútov, ktoré vykresľuje web.

Ďalšie odchýlky od PLAN.md, §8:

- `llms.txt` a `llms-full.txt` nie sú v gite. Odkazy závisia od `basePath` a adresy webu, preto vznikajú pred `dev` a `build`.
- Súbory kapitol nemajú časť „časté chyby“. Lekcie taký údaj v obsahu nemajú a generátor ho nevymýšľa.
- Popis skillu neuvádza názov fakulty.

## Dôsledky

- Nový nástroj alebo nová akcia bridge je vedomá zmena s testom v `tests/agent.test.ts`.
- Všeobecné ovládanie komponentov (napríklad kvízu) agent nemá.
- Čítanie závisí od atribútov `data-step-*`, `data-change`, `data-code`, `data-predict-open` a `data-user-input`; stráži ich E2E.
