/** Spustí kód trace scenára v Node `vm` (iba testy a kontrola obsahu). */

import type {
  RunEvent,
  RunValue,
  TraceData,
  TraceOutput,
  TraceRun,
  TraceScenario,
  TraceSnapshot,
} from "@/lib/scenario/trace"

import { eventLoop } from "./event-loop"
import { PRELUDE_FILE, prelude } from "./run-context"

const FILE = "lekcia.js"

/**
 * Za posledný riadok kroku doplní sondu. Píše sa na začiatok ďalšieho riadku,
 * takže čísla riadkov sa nemenia a komentár ju nevypne.
 */
function instrument({ code, declarations, steps }: TraceData, roots: readonly string[]): string {
  const getters = [...roots, ...Object.keys(declarations)].map((n) => `${n}:()=>${n}`).join()
  const lines = [...code.lines, ""]
  steps.forEach((step, i) => {
    const at = Math.max(...step.lines)
    lines[at] = `;__probe(${i},{${getters}});${lines[at]}`
  })
  return lines.join("\n")
}

/** Zapisovač snímok; ten istý objekt má v celom behu to isté číslo. */
function recorder(snapshots: TraceSnapshot[]) {
  const serials = new WeakMap<object, number>()
  let count = 0
  let last = -1
  const read = (value: unknown, objects: TraceSnapshot["objects"]): RunValue => {
    if (typeof value === "function") return { fn: true }
    if (typeof value !== "object" || value === null) return value as RunValue
    const serial = serials.get(value) ?? ++count
    serials.set(value, serial)
    if (!objects[serial]) {
      const entry: TraceSnapshot["objects"][number] = { array: Array.isArray(value), fields: {} }
      objects[serial] = entry
      for (const [key, field] of Object.entries(value)) entry.fields[key] = read(field, objects)
    }
    return { ref: serial }
  }
  return (step: number, getters: Record<string, () => unknown>) => {
    if (step !== ++last) throw new Error(`Kroky sa nevykonávajú v poradí (krok ${step + 1}).`)
    const snapshot: TraceSnapshot = { vars: {}, objects: {} }
    for (const [name, get] of Object.entries(getters)) {
      let value: unknown
      try {
        value = get()
      } catch {
        continue // Premenná ešte nie je deklarovaná alebo je v TDZ.
      }
      snapshot.vars[name] = read(value, snapshot.objects)
    }
    snapshots.push(snapshot)
  }
}

const text = (value: unknown) =>
  typeof value === "string" ? value : (JSON.stringify(value) ?? String(value))

/** Hodnota callbacku ako v paneli: `20`, `"Anna"`, `Error("x")`, `undefined`. */
function shown(value: unknown): string {
  if (typeof value === "object" && value && "message" in value && "name" in value) {
    return `${String(value.name)}(${JSON.stringify(value.message)})`
  }
  if (typeof value === "function") return "ƒ"
  return JSON.stringify(value) ?? String(value)
}

const lineInStack = () =>
  Number(new RegExp(`${FILE}:(\\d+)`).exec(new Error().stack ?? "")?.[1] ?? 0)

/** Funkcie hostiteľa, cez ktoré prostredie zapisuje výpisy a udalosti. */
function hostFor(output: TraceOutput[], events: RunEvent[], errors: unknown[]) {
  return {
    log: (...args: unknown[]) => {
      const out = { line: lineInStack(), text: args.map(text).join(" ") }
      output.push(out)
      events.push({ type: "log", ...out })
    },
    queue: (queue: "micro" | "timer") => {
      const line = lineInStack()
      if (line) events.push({ type: "queue", queue, line })
      return line
    },
    start: (queue: "micro" | "timer", line: number) => events.push({ type: "start", queue, line }),
    end: (line: number, input: unknown, output: unknown, threw: boolean) =>
      events.push({ type: "end", line, input: shown(input), output: shown(output), threw }),
    fail: (error: unknown) => errors.push(error),
  }
}

/** Vykoná zobrazený kód v poradí ako prehliadač (pozri `event-loop.ts`). */
export function runTrace(
  scenario: TraceData,
  probes: boolean,
  record = false,
  roots: readonly string[] = []
): TraceRun {
  const output: TraceOutput[] = []
  const events: RunEvent[] = []
  const snapshots: TraceSnapshot[] = []
  const errors: unknown[] = []
  const host = hostFor(output, events, errors)
  const globals: Record<string, unknown> = { structuredClone, __probe: recorder(snapshots) }
  for (const name of roots) globals[name] = {}
  const loop = eventLoop(globals)
  globals.__host = { ...host, timer: loop.timer }
  loop.run(prelude(record), PRELUDE_FILE)
  loop.run(probes ? instrument(scenario, roots) : scenario.source, FILE)
  loop.drain()
  if (errors.length) throw errors[0]
  return { console: output, snapshots, events }
}

/** Spustí `verify` scenára nad skutočným behom; vráti zoznam rozdielov. */
export function verifyTrace<S>(scenario: TraceScenario<S>): string[] {
  const { verify, ...data } = scenario
  if (!verify) return ["trace nemá verify"]
  try {
    const plain = runTrace(data, false, verify.events, verify.roots)
    const probed = verify.snapshots ? runTrace(data, true, false, verify.roots) : plain
    return verify(data, { ...plain, snapshots: probed.snapshots })
  } catch (error) {
    return [`kód sa nevykonal: ${(error as Error).message}`]
  }
}
