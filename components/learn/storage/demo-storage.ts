/** Jediné miesto, kde vizualizéry siahajú na úložisko prehliadača: iba predpona ukážok. */

import { emptySnapshot, expireCookie, readCookies, readDemo, removeDemoKeys, type DemoSnapshot } from "@/lib/storage/demo"

/** Udalosť na `window`: scéna práve prepísala úložiská ukážok. */
export const DEMO_CHANGED = "webte-demo:zmena"

/** Snímka úložísk ukážok a dôvod, prečo sa úložisko nedalo prečítať. */
export type DemoRead = { snapshot: DemoSnapshot; error?: string }

/** Prečíta záznamy ukážok; zakázané úložisko vráti ako `error`. */
export function readStorage(): DemoRead {
  try {
    return { snapshot: readDemo(window.localStorage, window.sessionStorage, document.cookie) }
  } catch (error) {
    return { snapshot: emptySnapshot(), error: String(error) }
  }
}

/** Ktoré záznamy zmazať; bez zoznamu všetky s predponou ukážok. */
export type CleanupScope = { local?: string[]; session?: string[]; cookies?: string[] }

/** Zmaže kľúče a cookies ukážok. Iných záznamov sa nedotkne; `clear()` nevolá. */
export function cleanStorage(paths: readonly string[], only: CleanupScope = {}): void {
  try {
    const names = only.cookies ?? readCookies(document.cookie).map((c) => c.key)
    for (const name of names) {
      for (const write of expireCookie(name, paths)) document.cookie = write
    }
    removeDemoKeys(window.localStorage, only.local)
    removeDemoKeys(window.sessionStorage, only.session)
  } catch {
    // Zakázané úložisko nemá čo mazať; dôvod ukáže `readStorage`.
  }
}
