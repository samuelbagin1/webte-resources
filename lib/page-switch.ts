/**
 * Voľby vzhľadu stránky, ktoré si prehliadač pamätá: testovanie, vysvetlenie a
 * bočný panel. Každá má jeden kľúč v `localStorage` a jeden atribút na `<html>`.
 * Ukladá sa iba hodnota `off`; bez záznamu je voľba zapnutá. Vzhľad riadi CSS
 * podľa atribútu, takže skryté komponenty ostávajú pripojené.
 */

/** Kľúč v `localStorage` a atribút na `<html>` (pri vypnutí má hodnotu `off`). */
export interface PageSwitchNames {
  key: string
  attribute: string
}

/** Časť `Storage`, ktorú voľba potrebuje. */
export type SwitchStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">

/**
 * Voľba nad úložiskom. `storage` je funkcia, lebo pri zakázanom úložisku vyhodí
 * chybu už prístup k `window.localStorage`; voľba potom platí do zatvorenia
 * stránky. `apply` prenesie stav na stránku.
 */
export function createSwitchStore(key: string, storage: () => SwitchStorage, apply: (on: boolean) => void) {
  /** Voľba, ktorú sa nepodarilo uložiť. */
  let memory: boolean | undefined
  const listeners = new Set<() => void>()
  const enabled = (): boolean => {
    if (memory !== undefined) return memory
    try {
      return storage().getItem(key) !== "off"
    } catch {
      return true
    }
  }
  /** Prenesie aktuálny stav na stránku a ohlási ho (aj po zmene v inej karte). */
  const sync = () => {
    apply(enabled())
    listeners.forEach((listener) => listener())
  }
  return {
    key,
    enabled,
    sync,
    set(on: boolean) {
      try {
        if (on) storage().removeItem(key)
        else storage().setItem(key, "off")
        memory = undefined
      } catch {
        memory = on
      }
      sync()
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

/** Voľba nad jedným kľúčom. */
export type PageSwitch = ReturnType<typeof createSwitchStore>

/** Voľba v tomto prehliadači, ktorej stav nesie atribút na `<html>`. */
function createPageSwitch({ key, attribute }: PageSwitchNames): PageSwitch {
  return createSwitchStore(
    key,
    () => window.localStorage,
    (on) => {
      if (on) document.documentElement.removeAttribute(attribute)
      else document.documentElement.setAttribute(attribute, "off")
    }
  )
}

const TESTING = { key: "webte:testing", attribute: "data-testing" }
const EXPLANATIONS = { key: "webte:explanations", attribute: "data-explanations" }
const SIDEBAR = { key: "webte:sidebar", attribute: "data-sidebar-open" }

/** Kvíz „Over sa“ na konci lekcie. */
export const testingSwitch = createPageSwitch(TESTING)

/** Text lekcie, zhrnutie, ťahák a vysvetlenia v ukážkach. */
export const explanationsSwitch = createPageSwitch(EXPLANATIONS)

/** Rozbalený bočný panel na širokej obrazovke. */
export const sidebarSwitch = createPageSwitch(SIDEBAR)

/** Skript do `<head>`: atribúty nastaví pred prvým vykreslením, aby nič nebliklo. */
export const PAGE_SWITCH_SCRIPT = `try{${JSON.stringify(
  [TESTING, EXPLANATIONS, SIDEBAR].map(({ key, attribute }) => [key, attribute])
)}.forEach(function(s){if(localStorage.getItem(s[0])==="off")document.documentElement.setAttribute(s[1],"off")})}catch(e){}`
