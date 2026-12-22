/**
 * Úložisko ukážok: číta a maže výhradne kľúče a cookies s predponou
 * `webte-demo:`. Ostatné záznamy webu (téma, postup) nikdy neotvorí.
 */

/** Predpona všetkých kľúčov a cookies ukážok. */
export const DEMO_PREFIX = "webte-demo:"

/** Jeden záznam; `size` sú jednotky UTF-16 (storage) alebo bajty (cookie). */
export interface DemoEntry {
  key: string
  value: string
  size: number
}

/** Druhy úložísk v poradí zobrazenia. */
export const AREAS = ["local", "session", "cookies"] as const

/** Identifikátor úložiska. */
export type DemoArea = (typeof AREAS)[number]

/** Názvy úložísk v tabuľkách a paneli zmien. */
export const AREA_NAMES: Record<DemoArea, string> = {
  local: "localStorage",
  session: "sessionStorage",
  cookies: "cookies",
}

/** Záznamy ukážok vo všetkých troch úložiskách. */
export type DemoSnapshot = Record<DemoArea, DemoEntry[]>

/** Prázdna snímka. */
export const emptySnapshot = (): DemoSnapshot => ({ local: [], session: [], cookies: [] })

type KeyValueStore = Pick<Storage, "length" | "key" | "getItem" | "removeItem">

function demoKeys(store: KeyValueStore): string[] {
  const keys: string[] = []
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i)
    if (key?.startsWith(DEMO_PREFIX)) keys.push(key)
  }
  return keys.sort()
}

/** Veľkosť záznamu Web Storage: jednotky UTF-16 kľúča a hodnoty. */
export const storageSize = (key: string, value: string) => key.length + value.length

/** Veľkosť cookie: bajty UTF-8 názvu a hodnoty. */
export const cookieSize = (name: string, value: string) =>
  new TextEncoder().encode(name + value).length

function readStore(store: KeyValueStore): DemoEntry[] {
  return demoKeys(store).map((key) => {
    const value = store.getItem(key) ?? ""
    return { key, value, size: storageSize(key, value) }
  })
}

/** Cookies ukážok z reťazca `document.cookie`. */
export function readCookies(cookie: string): DemoEntry[] {
  return cookie
    .split("; ")
    .filter((pair) => pair.startsWith(DEMO_PREFIX))
    .map((pair) => {
      const at = pair.indexOf("=")
      const [key, value] = [pair.slice(0, at), pair.slice(at + 1)]
      return { key, value, size: cookieSize(key, value) }
    })
    .sort((a, b) => a.key.localeCompare(b.key))
}

/** Aktuálne záznamy ukážok. */
export function readDemo(local: KeyValueStore, session: KeyValueStore, cookie: string): DemoSnapshot {
  return { local: readStore(local), session: readStore(session), cookies: readCookies(cookie) }
}

/** Zápisy do `document.cookie`, ktoré zrušia cookie na každej z ciest. */
export function expireCookie(name: string, paths: readonly string[]): string[] {
  return ["", ...paths.map((path) => `; path=${path}`)].map((path) => `${name}=; max-age=0${path}`)
}

/** Odstráni kľúče ukážok; s `only` iba tie vymenované. */
export function removeDemoKeys(store: KeyValueStore, only?: readonly string[]): void {
  for (const key of demoKeys(store)) {
    if (!only || only.includes(key)) store.removeItem(key)
  }
}

function areaRows(area: DemoArea, before: DemoEntry[], after: DemoEntry[]): string[] {
  const old = new Map(before.map((e) => [e.key, e.value]))
  const now = new Set(after.map((e) => e.key))
  const name = AREA_NAMES[area]
  const changed = after.flatMap(({ key, value }) => {
    if (!old.has(key)) return [`${name}: + ${key} = "${value}"`]
    return old.get(key) === value ? [] : [`${name}: ~ ${key}: "${old.get(key)}" → "${value}"`]
  })
  const removed = before.filter((e) => !now.has(e.key)).map((e) => `${name}: − ${e.key}`)
  return [...changed, ...removed]
}

/** Riadky panelu zmien medzi dvoma snímkami. */
export function demoDiff(before: DemoSnapshot, after: DemoSnapshot): string[] {
  return AREAS.flatMap((area) => areaRows(area, before[area], after[area]))
}
