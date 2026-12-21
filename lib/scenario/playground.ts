/**
 * Ihrisko pre časti „Vyskúšaj“: HTML, CSS a ovládače bez krokov. Výsledok je
 * obyčajný CSS scenár s jedným krokom, takže ho kreslí ten istý engine.
 */

import { cssScenario } from "./css"
import type {
  CssScenario,
  InteractionOptions,
  CssScenarioOptions,
  Watch,
} from "./types"

/** Vstup `cssPlayground`. */
export type CssPlaygroundOptions = InteractionOptions &
  Pick<CssScenarioOptions, "html" | "base" | "overlay"> & {
    /** Pravidlá, ktoré sa ukážu v kóde a dajú sa upravovať. */
    css: string
    /** Tailwind triedy toho istého stavu. */
    tw?: Record<string, string>
    /** Čo ukáže panel po úprave; upravené vlastnosti sa sledujú vždy. */
    watch?: Watch
    /** Krátka veta pod panelom zmien. */
    explain?: string
  }

/** Zostaví ihrisko; chyby hlási rovnako ako `cssScenario`. */
export function cssPlayground(options: CssPlaygroundOptions): CssScenario {
  const { css, tw, explain, ...rest } = options
  return cssScenario({
    ...rest,
    steps: [
      {
        id: "hra",
        title: "Ihrisko",
        explain: explain ?? "Zmeň hodnoty a sleduj náhľad.",
        css,
        tw,
      },
    ],
  })
}
