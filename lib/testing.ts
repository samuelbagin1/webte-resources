/**
 * Prepínač „Testovanie“: či sa na konci lekcie ukazuje kvíz „Over sa“. Voľba sa
 * ukladá iba v `localStorage` pod jedným kľúčom; bez záznamu je testovanie zapnuté.
 * Kvíz skrýva CSS podľa atribútu na `<html>`, takže komponent ostáva pripojený.
 */

/** Jediný kľúč voľby. Ukladá sa iba hodnota `off`. */
export const TESTING_KEY = "webte:testing"

/** Atribút na `<html>` pri vypnutom testovaní (hodnota `off`). */
export const TESTING_ATTRIBUTE = "data-testing"

/** Skript do `<head>`: atribút nastaví pred prvým vykreslením, aby kvíz neblikol. */
export const TESTING_SCRIPT = `try{if(localStorage.getItem("${TESTING_KEY}")==="off")document.documentElement.setAttribute("${TESTING_ATTRIBUTE}","off")}catch(e){}`

/** Časť `Storage`, ktorú voľba potrebuje. */
export type TestingStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">

/**
 * Voľba testovania nad úložiskom. `storage` je funkcia, lebo pri zakázanom
 * úložisku vyhodí chybu už prístup k `window.localStorage`; voľba potom platí
 * do zatvorenia stránky. `apply` prenesie stav na stránku.
 */
export function createTestingStore(storage: () => TestingStorage, apply: (on: boolean) => void) {
  /** Voľba, ktorú sa nepodarilo uložiť. */
  let memory: boolean | undefined
  const listeners = new Set<() => void>()
  const enabled = (): boolean => {
    if (memory !== undefined) return memory
    try {
      return storage().getItem(TESTING_KEY) !== "off"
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
    enabled,
    sync,
    set(on: boolean) {
      try {
        if (on) storage().removeItem(TESTING_KEY)
        else storage().setItem(TESTING_KEY, "off")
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

/** Voľba v tomto prehliadači. */
export const testingStore = createTestingStore(
  () => window.localStorage,
  (on) => {
    if (on) document.documentElement.removeAttribute(TESTING_ATTRIBUTE)
    else document.documentElement.setAttribute(TESTING_ATTRIBUTE, "off")
  }
)
