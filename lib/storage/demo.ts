/**
 * Úložisko ukážok: číta a maže výhradne kľúče a cookies s predponou
 * `webte-demo:`. Ostatné záznamy webu (téma, postup) nikdy neotvorí.
 */

/** Predpona všetkých kľúčov a cookies ukážok. */
export const DEMO_PREFIX = "webte-demo:"

/** Jeden záznam. */
export interface DemoEntry {
  key: string
  value: string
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

function readStore(store: KeyValueStore): DemoEntry[] {
  return demoKeys(store).map((key) => ({ key, value: store.getItem(key) ?? "" }))
}

/** Cookies ukážok z reťazca `document.cookie`. */
export function readCookies(cookie: string): DemoEntry[] {
  return cookie
    .split("; ")
    .filter((pair) => pair.startsWith(DEMO_PREFIX))
    .map((pair) => {
      const at = pair.indexOf("=")
      return { key: pair.slice(0, at), value: pair.slice(at + 1) }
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

/** Odstráni kľúče ukážok. */
export function removeDemoKeys(store: KeyValueStore): void {
  for (const key of demoKeys(store)) store.removeItem(key)
}

/** Kľúč bez predpony ukážok, aby bol panel zmien čitateľný. */
export const shortKey = (key: string) => (key.startsWith(DEMO_PREFIX) ? key.slice(DEMO_PREFIX.length) : key)

function areaRows(area: DemoArea, before: DemoEntry[], after: DemoEntry[]): string[] {
  const old = new Map(before.map((e) => [e.key, e.value]))
  const now = new Set(after.map((e) => e.key))
  const name = AREA_NAMES[area]
  // Kľúč je mužského rodu, cookie ženského.
  const end = area === "cookies" ? "á" : "ý"
  const changed = after.flatMap(({ key, value }) => {
    if (!old.has(key)) return [`${name}: pridan${end} ${shortKey(key)} = "${value}"`]
    return old.get(key) === value ? [] : [`${name}: zmenen${end} ${shortKey(key)}: "${old.get(key)}" → "${value}"`]
  })
  const removed = before.filter((e) => !now.has(e.key)).map((e) => `${name}: odstránen${end} ${shortKey(e.key)}`)
  return [...changed, ...removed]
}

/** Riadky panelu zmien medzi dvoma snímkami. */
export function demoDiff(before: DemoSnapshot, after: DemoSnapshot): string[] {
  return AREAS.flatMap((area) => areaRows(area, before[area], after[area]))
}
