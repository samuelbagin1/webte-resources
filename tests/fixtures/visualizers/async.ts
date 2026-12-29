import type { CallState, CallStatus } from "@/lib/scenario/trace-callbacks"
import type { ChainState } from "@/lib/scenario/trace-chain"
import { laneState } from "@/lib/scenario/trace-lanes"

const task = { id: "cb-b", label: "callback B", line: 2 }
const micro = { id: "cb-c", label: "callback C", line: 5 }

/** Pred vyprázdnením Microtask Queue. */
export const lanesBefore = laneState("idle", { micro: [micro], task: [task] })

/** Microtask sa presunul na Call Stack. */
export const lanesAfter = laneState("micro", { stack: [micro], task: [task] })

/** Výpisy k stavu `lanesAfter`. */
export const lanesLog = [{ line: 1, text: "A" }, { line: 6, text: "C" }]

/** Reťaz s chybou, preskočeným článkom a zotavením. */
export const chainFixture: ChainState = {
  links: [
    { id: "a", label: ".then(a * 10)", status: "done", input: "2", output: "20" },
    { id: "b", label: ".then(throw)", status: "failed", input: "20", output: 'Error("chyba 20")' },
    { id: "c", label: ".then(c)", status: "skipped" },
    { id: "d", label: ".catch(e.message)", status: "waiting" },
  ],
}

/** FPS s dvoma zablokovanými oknami. */
export const frameSamples = [60, 60, 59, 0, 0, 60]

const calls = (first: CallStatus, second: CallStatus): CallState => ({
  levels: [
    { fn: "nacitaj", source: '"Anna"', arg: '"Anna"', params: ["e1", "meno"], values: ["null", '"Anna"'], status: first },
    { fn: "nacitaj", source: 'meno + " #7"', arg: '"Anna #7"', params: ["e2", "obj"], values: ["null", '"Anna #7"'], status: second },
  ],
  body: "setTimeout(() => hotovo(null, h))",
  last: { code: "console.log(obj)", done: false },
})

/** Prvé volanie čaká na callback. */
export const callsBefore = calls("waiting", "planned")

/** Prvý callback prebehol a zavolal druhé načítanie. */
export const callsAfter = calls("done", "waiting")
