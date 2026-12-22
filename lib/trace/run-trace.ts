/** Spustí kód trace scenára v Node `vm` (iba testy a kontrola obsahu). */

import { runInNewContext } from "node:vm"

import type { RunValue, TraceData, TraceOutput, TraceRun, TraceScenario, TraceSnapshot } from "@/lib/scenario/trace"

const FILE = "lekcia.js"

/**
 * Za posledný riadok kroku doplní sondu. Píše sa na začiatok ďalšieho riadku,
 * takže čísla riadkov sa nemenia a komentár ju nevypne.
 */
function instrument({ code, declarations, steps }: TraceData): string {
  const getters = Object.keys(declarations).map((n) => `${n}:()=>${n}`).join()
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

/** Vykoná zobrazený kód; `setTimeout` sa spustí po skripte v poradí podľa času. */
export function runTrace(scenario: TraceData, probes: boolean): TraceRun {
  const output: TraceOutput[] = []
  const snapshots: TraceSnapshot[] = []
  const timers: { delay: number; task: () => void }[] = []
  const log = (...args: unknown[]) => {
    const line = new RegExp(`${FILE}:(\\d+)`).exec(new Error().stack ?? "")
    output.push({ line: Number(line?.[1]), text: args.map(text).join(" ") })
  }
  const source = probes ? instrument(scenario) : scenario.source
  runInNewContext(
    source,
    {
      console: { log },
      structuredClone,
      setTimeout: (task: () => void, delay = 0) => timers.push({ delay, task }),
      __probe: recorder(snapshots),
    },
    { filename: FILE, timeout: 1000 }
  )
  for (const { task } of timers.sort((a, b) => a.delay - b.delay)) task()
  return { console: output, snapshots }
}

/** Spustí `verify` scenára nad skutočným behom; vráti zoznam rozdielov. */
export function verifyTrace<S>(scenario: TraceScenario<S>): string[] {
  const { verify, ...data } = scenario
  if (!verify) return ["trace nemá verify"]
  try {
    const plain = runTrace(data, false)
    const probed = verify.snapshots ? runTrace(data, true) : plain
    return verify(data, { console: plain.console, snapshots: probed.snapshots })
  } catch (error) {
    return [`kód sa nevykonal: ${(error as Error).message}`]
  }
}
