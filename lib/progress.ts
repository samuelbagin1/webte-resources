/**
 * Postup študenta: ktoré lekcie otvoril, ktoré dokončil a kde skončil.
 * Ukladá sa iba v `localStorage` tohto prehliadača pod jedným kľúčom.
 *
 * - **navštívená** lekcia: jej stránka bola otvorená,
 * - **dokončená** lekcia: všetky otázky jej kvízu boli skontrolované
 *   (správnosť odpovedí sa nehodnotí).
 */

/** Jediný kľúč postupu. Predpona `webte-demo:` patrí ukážkam úložísk a sem nesmie. */
export const PROGRESS_KEY = "webte:progress"

/** Udalosť na `window`: používateľ zmenil krok a hash v URL je zapísaný. */
export const STEP_EVENT = "webte:step"

/** Udalosť na `window`: všetky otázky kvízu na stránke sú skontrolované. */
export const QUIZ_DONE_EVENT = "webte:quiz-done"

const VERSION = 1
const STEP_HASH = /^#krok-[a-z0-9-]+-\d+$/

/** Posledné miesto: kľúč lekcie `kapitola/lekcia` a voliteľne hash kroku. */
export interface LastPlace {
  lesson: string
  step?: string
}

/** Uložený postup. */
export interface Progress {
  version: typeof VERSION
  last?: LastPlace
  visited: string[]
  finished: string[]
}

/** Postup bez jediného záznamu. */
export const emptyProgress = (): Progress => ({ version: VERSION, visited: [], finished: [] })

/** Vráti hash, iba ak má tvar odkazu na krok. */
export function stepHash(hash: unknown): string | undefined {
  return typeof hash === "string" && STEP_HASH.test(hash) ? hash : undefined
}

const keys = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === "string"))] : []

function lastPlace(value: unknown): LastPlace | undefined {
  const { lesson, step } = (value ?? {}) as Partial<LastPlace>
  if (typeof lesson !== "string") return undefined
  return { lesson, ...(stepHash(step) && { step }) }
}

/** Prečíta uložený text. Poškodený obsah alebo iná verzia dá prázdny postup. */
export function parseProgress(raw: string | null): Progress {
  try {
    const data = JSON.parse(raw ?? "null") as Partial<Progress> | null
    if (data?.version !== VERSION) return emptyProgress()
    const last = lastPlace(data.last)
    return { version: VERSION, ...(last && { last }), visited: keys(data.visited), finished: keys(data.finished) }
  } catch {
    return emptyProgress()
  }
}

const add = (list: string[], item: string) => (list.includes(item) ? list : [...list, item])

/** Otvorenie lekcie alebo zmena kroku. Bez `step` ostane krok tej istej lekcie. */
export function visit(progress: Progress, lesson: string, step?: string): Progress {
  const kept = step ?? (progress.last?.lesson === lesson ? progress.last.step : undefined)
  return { ...progress, visited: add(progress.visited, lesson), last: { lesson, ...(kept && { step: kept }) } }
}

/** Dokončenie lekcie. */
export function finish(progress: Progress, lesson: string): Progress {
  return { ...progress, visited: add(progress.visited, lesson), finished: add(progress.finished, lesson) }
}

/** Stav jednej lekcie. */
export type LessonState = "finished" | "visited" | "new"

/** Stav lekcie `kapitola/lekcia`. */
export function lessonState(progress: Progress, lesson: string): LessonState {
  if (progress.finished.includes(lesson)) return "finished"
  return progress.visited.includes(lesson) ? "visited" : "new"
}

/** Posledné miesto, iba ak lekcia medzi `lessons` ešte existuje. */
export function resume(progress: Progress, lessons: readonly string[]): LastPlace | undefined {
  return progress.last && lessons.includes(progress.last.lesson) ? progress.last : undefined
}

/** Časť `Storage`, ktorú postup potrebuje. */
export type ProgressStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">

/**
 * Adaptér nad úložiskom. `storage` je funkcia, lebo pri zakázanom úložisku
 * vyhodí chybu už prístup k `window.localStorage`; chyby sa zahodia a web
 * funguje bez postupu.
 */
export function createProgressStore(storage: () => ProgressStorage) {
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())
  const read = (): string | null => {
    try {
      return storage().getItem(PROGRESS_KEY)
    } catch {
      return null
    }
  }
  const attempt = (write: () => void) => {
    try {
      write()
      notify()
    } catch {
      // Zakázané alebo plné úložisko: postup sa neuloží.
    }
  }
  return {
    /** Uložený text (stabilný medzi zmenami, vhodný pre `useSyncExternalStore`). */
    read,
    update(change: (progress: Progress) => Progress) {
      const raw = read()
      // Druhé čítanie zjednotí poradie polí, aby sa rovnaký postup nezapísal znova.
      const next = JSON.stringify(parseProgress(JSON.stringify(change(parseProgress(raw)))))
      if (next !== raw) attempt(() => storage().setItem(PROGRESS_KEY, next))
    },
    clear() {
      attempt(() => storage().removeItem(PROGRESS_KEY))
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

/** Postup v `localStorage` prehliadača. */
export const progressStore = createProgressStore(() => window.localStorage)
