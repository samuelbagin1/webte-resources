import { INSTALL_COMMAND, REPOSITORY_URL } from "@/lib/ai/install"
import { asset } from "@/lib/asset"
import { SKILL_NAME } from "@/lib/site"

import { Command } from "./command"
import { Inline, List, Section, TextLink } from "./section"

/** Čo skill asistentovi dá. */
export function SkillSection() {
  return (
    <Section title="Čo robí skill webte-tutor">
      <p>
        Skill je priečinok s pokynmi pre AI asistenta. Asistent podľa nich vysvetľuje látku a odkazuje na konkrétnu
        lekciu a krok.
      </p>
      <List>
        <li>Obsahuje mapu lekcií, zhrnutia, kroky scén s odkazmi a glosár.</li>
        <li>Hodnotené zadania za študenta nerieši. Vedie ho otázkami a vysvetľuje pojmy.</li>
        <li>Ak si nie je istý, má to povedať a overiť na MDN.</li>
      </List>
    </Section>
  )
}

/** Inštalácia cez nástroj skills a ručne. */
export function InstallSection() {
  return (
    <>
      <Section title="Inštalácia príkazom">
        <p>
          Potrebuješ Node.js. Nástroj <TextLink href="https://github.com/vercel-labs/skills">skills</TextLink> stiahne
          skill z repozitára, preto musí byť <TextLink href={REPOSITORY_URL}>repozitár</TextLink> verejný.
        </p>
        <Command text={INSTALL_COMMAND} />
        <p>
          Predvolene sa skill nainštaluje do aktuálneho projektu. S prepínačom <Inline>-g</Inline> sa nainštaluje pre
          celý používateľský účet. Nástroj <Inline>skills</Inline> posiela anonymné štatistiky. Vypneš ich premennou{" "}
          <Inline>DISABLE_TELEMETRY=1</Inline>.
        </p>
      </Section>
      <Section title="Ručná inštalácia">
        <List>
          <li>
            Stiahni <TextLink href={`${REPOSITORY_URL}/archive/refs/heads/main.zip`}>repozitár ako ZIP</TextLink> a
            rozbaľ ho.
          </li>
          <li>
            Claude Code: skopíruj priečinok <Inline>{`skills/${SKILL_NAME}`}</Inline> do{" "}
            <Inline>~/.claude/skills/</Inline>.
          </li>
          <li>
            Claude.ai: zabaľ priečinok <Inline>{SKILL_NAME}</Inline> do ZIP a nahraj ho v nastaveniach skillov.
          </li>
          <li>
            Iný asistent: vlož mu obsah súboru <Inline>SKILL.md</Inline> alebo odkaz na{" "}
            <TextLink href={asset("/llms-full.txt")}>llms-full.txt</TextLink>.
          </li>
        </List>
      </Section>
      <Section title="Súbory llms.txt">
        <p>Textové súbory pre asistentov, ktoré vznikajú z rovnakého obsahu ako lekcie.</p>
        <List>
          <li>
            <TextLink href={asset("/llms.txt")}>llms.txt</TextLink>: čo web je, ako sa skladá odkaz na krok, nástroje WebMCP
            a zoznam lekcií.
          </li>
          <li>
            <TextLink href={asset("/llms-full.txt")}>llms-full.txt</TextLink>: zhrnutia, kroky scén a glosár.
          </li>
        </List>
      </Section>
      <Section title="Pre autorov obsahu">
        <p>
          Skill <TextLink href={`${REPOSITORY_URL}/blob/main/skills/webte-author/SKILL.md`}>webte-author</TextLink> vedie
          AI asistenta pri pridávaní tém, lekcií a vizualizérov. Potrebuje naklonovaný repozitár.
        </p>
      </Section>
    </>
  )
}
