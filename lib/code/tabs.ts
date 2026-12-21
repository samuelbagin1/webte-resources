/** Záložky CodePanelu a výber záložky zapamätaný medzi scénami. */

/** Povolené záložky, v poradí zobrazenia. */
export const CODE_TAB_IDS = ["html", "css", "tailwind", "js", "http"] as const

/** Id záložky kódu. */
export type CodeTabId = (typeof CODE_TAB_IDS)[number]

/** Kľúč v `localStorage`, kde je uložená zvolená záložka. */
export const CODE_TAB_KEY = "webte:code-tab"

/** Zistí, či je hodnota známa záložka. */
export function isCodeTabId(value: unknown): value is CodeTabId {
  return CODE_TAB_IDS.includes(value as CodeTabId)
}

/**
 * Vyberie záložku: uloženú, ak je k dispozícii, inak prvú dostupnú.
 * Vráti `undefined`, keď nie je žiadna záložka.
 */
export function resolveTab<T extends string>(
  stored: string | null,
  available: readonly T[]
): T | undefined {
  return available.find((id) => id === stored) ?? available[0]
}
