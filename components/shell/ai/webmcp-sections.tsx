import { Inline, List, Section } from "./section"

const TOOLS = [
  ["list_lessons", "vráti zoznam lekcií"],
  ["open_lesson", "otvorí lekciu zo zoznamu"],
  ["read_step", "prečíta scény otvorenej lekcie: krok, kód, zmeny a vysvetlenie"],
  ["next_step", "posunie scénu na ďalší krok"],
  ["previous_step", "vráti scénu na predchádzajúci krok"],
  ["go_to_step", "skočí na krok s daným číslom"],
  ["set_code_language", "prepne kód medzi CSS a Tailwind"],
]

/** Čo smie agent v prehliadači a čo web s údajmi nerobí. */
export function WebMcpSections() {
  return (
    <>
      <Section title="Ovládanie webu cez WebMCP">
        <p>
          Prehliadač, ktorý poskytuje <Inline>document.modelContext</Inline>, ponúkne svojmu agentovi tieto nástroje.
          V inom prehliadači sa nič nezaregistruje ani nestiahne.
        </p>
        <List>
          {TOOLS.map(([name, text]) => (
            <li key={name}>
              <Inline>{name}</Inline>: {text}.
            </li>
          ))}
        </List>
        <p>
          Agent nevie písať do polí, stláčať iné tlačidlá, spúšťať ukážky, zapisovať do úložísk ani odpovedať na
          predpovede a kvízy. Kým krok čaká na tvoju predpoveď, nedostane jeho zmeny ani vysvetlenie.
        </p>
      </Section>
      <Section title="Súkromie">
        <p>Web nemá server, používateľské účty ani analytiku a sám nikam neodosiela údaje, ktoré do neho zadáš.</p>
        <List>
          <li>Zvolená téma, záložka kódu a šírka panelov ostávajú v úložisku prehliadača.</li>
          <li>
            Lekcia o úložiskách vytvára ukážkové cookies. Tie prehliadač posiela s požiadavkami na server, kde web
            beží.
          </li>
          <li>
            Text, ktorý agent cez WebMCP prečíta, spracuje služba, ktorú používaš. Platia pre ňu jej vlastné
            pravidlá.
          </li>
        </List>
      </Section>
    </>
  )
}
