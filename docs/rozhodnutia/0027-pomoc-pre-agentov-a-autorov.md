# 0027 · `llms.txt` s návodom a skill `webte-author`

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Vlastník projektu chce, aby s webom vedeli pracovať jazykové modely a agenti a aby sa dali pridávať nové témy bez straty funkčnosti a konzistencie. `llms.txt` obsahoval iba zoznam lekcií. Postup autora bol rozložený vo viacerých dokumentoch v `docs/`.

## Zvážené možnosti

- **A. Písať `llms.txt` ručne.** Zoznam lekcií a nástrojov by sa rozišiel s kódom.
- **B. Rozšíriť generátor.** Mená a popisy nástrojov, lekcie a príklad odkazu na krok sa berú z kódu a obsahu.
- **C. Autorský skill s kópiou pravidiel.** Dal by sa používať bez repozitára, ale kópia by zastarala alebo by potrebovala ďalší generátor.
- **D. Autorský skill, ktorý určuje postup a odkazuje do `docs/`.** Pravidlo je na jednom mieste.

## Rozhodnutie

B a D. Text pre agenta je v `lib/ai/llms-guide.ts`, adresy sa skladajú zo `SITE_URL`. Stránky ohlasujú súbor cez `<link rel="alternate" type="text/plain">`; špecializovaný typ odkazu pre `llms.txt` štandard nemá. Skill `skills/webte-author/SKILL.md` má rozhodovacie tabuľky, poradie kontrol a časté chyby. Chýbajúce pravidlá (nová kapitola, zdroje a autorské práva, testy s pevným počtom) pribudli do `docs/`.

Testy, ktoré mali počet lekcií zapísaný číslom, ho teraz porovnávajú so súbormi v `content/`, aby pridanie lekcie nevyžadovalo úpravu testu. Skill overila skúška v kópii repozitára, v ktorej podľa neho vznikla jedna lekcia a kapitola.

## Dôsledky

- `tests/author-skill.test.ts` zlyhá, keď sa premenuje súbor, príkaz, komponent alebo builder, ktorý skill uvádza. Nestráži, či je opísané správanie stále pravdivé.
- Nový nástroj WebMCP sa v `llms.txt` objaví sám; zoznam na stránke `/pre-ai-asistentov/` a v [ai.md](../ai.md) sa dopĺňa ručne.
- Skill potrebuje naklonovaný repozitár.
