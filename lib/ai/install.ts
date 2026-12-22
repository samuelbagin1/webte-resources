/** Príkazy a adresy inštalácie skillu. */

import { REPOSITORY, SKILL_NAME } from "../site"

/** Inštalácia cez nástroj `skills` (skills.sh); vyžaduje verejný repozitár. */
export const INSTALL_COMMAND = `npx skills add ${REPOSITORY} --skill ${SKILL_NAME}`

/** Repozitár na GitHube. */
export const REPOSITORY_URL = `https://github.com/${REPOSITORY}`
